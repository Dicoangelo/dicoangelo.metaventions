import { Firestore } from "@google-cloud/firestore";
import { getVercelOidcToken } from "@vercel/oidc";
import { GoogleAuth, IdentityPoolClient, OAuth2Client } from "google-auth-library";
import { execFile } from "node:child_process";
import { homedir } from "node:os";
import { promisify } from "node:util";

const DATASTORE_SCOPE = "https://www.googleapis.com/auth/datastore";
const PROJECT_PATTERN = /^[a-z][a-z0-9-]{4,28}[a-z0-9]$/;
const POOL_OR_PROVIDER_PATTERN = /^[a-z0-9][a-z0-9-]{2,30}[a-z0-9]$/;
const NUMBER_PATTERN = /^[1-9][0-9]{0,19}$/;
const SERVICE_ACCOUNT_PATTERN =
  /^[a-z][a-z0-9-]{4,28}[a-z0-9]@[a-z][a-z0-9-]+\.iam\.gserviceaccount\.com$/;

const run = promisify(execFile);

let cachedDb: Firestore | null = null;
let cachedAuth: GoogleAuth | null = null;
let cachedProjectId: string | null = null;

function readSetting(
  env: NodeJS.ProcessEnv,
  name: string,
  pattern: RegExp
): string {
  const value = env[name]?.trim();
  if (!value || !pattern.test(value)) {
    throw new Error(`Missing or invalid ${name} for portfolio Firestore`);
  }
  return value;
}

async function mintMacImpersonatedToken(
  projectId: string,
  serviceAccount: string
): Promise<{ access_token: string; expiry_date: number }> {
  const account = process.env.PORTFOLIO_GOOGLE_MAC_ACCOUNT?.trim() || "dico.angelo97@gmail.com";
  const { stdout } = await run(
    "/opt/homebrew/bin/gcloud",
    [
      `--account=${account}`,
      `--project=${projectId}`,
      `--impersonate-service-account=${serviceAccount}`,
      "--quiet",
      "--verbosity=error",
      "auth",
      "print-access-token",
      "--lifetime=1800s",
    ],
    {
      env: {
        NODE_ENV: process.env.NODE_ENV,
        HOME: homedir(),
        PATH: "/opt/homebrew/bin:/usr/local/bin:/usr/bin:/bin",
        CLOUDSDK_CORE_DISABLE_FILE_LOGGING: "true",
      },
      timeout: 30_000,
      maxBuffer: 32_768,
    }
  );
  const token = stdout.trim();
  if (!token || /\s/.test(token)) {
    throw new Error("Unexpected access token from gcloud impersonation");
  }
  return { access_token: token, expiry_date: Date.now() + 25 * 60_000 };
}

function buildAuth(env: NodeJS.ProcessEnv): { projectId: string; auth: GoogleAuth } {
  const projectId = readSetting(env, "PORTFOLIO_FIRESTORE_PROJECT", PROJECT_PATTERN);
  const hosted = env.VERCEL === "1" || Boolean(env.VERCEL_ENV);

  if (env.PORTFOLIO_GOOGLE_MAC_IDENTITY) {
    if (
      env.PORTFOLIO_GOOGLE_MAC_IDENTITY !== "gcloud" ||
      hosted ||
      env.FIRESTORE_EMULATOR_HOST
    ) {
      throw new Error("Invalid local Mac identity environment for portfolio Firestore");
    }
    const email =
      env.GCP_SERVICE_ACCOUNT_EMAIL?.trim() ||
      `portfolio-runtime@${projectId}.iam.gserviceaccount.com`;
    const authClient = new OAuth2Client();
    let inflight: Promise<{ access_token: string; expiry_date: number }> | undefined;
    authClient.refreshHandler = () => {
      inflight ??= Promise.resolve()
        .then(() => mintMacImpersonatedToken(projectId, email))
        .finally(() => {
          inflight = undefined;
        });
      return inflight;
    };
    return { projectId, auth: new GoogleAuth({ projectId, authClient }) };
  }

  if (!hosted) {
    return { projectId, auth: new GoogleAuth({ projectId, scopes: [DATASTORE_SCOPE] }) };
  }

  if (env.FIRESTORE_EMULATOR_HOST) {
    throw new Error("FIRESTORE_EMULATOR_HOST is not allowed in hosted deployments");
  }

  const projectNumber = readSetting(env, "GCP_PROJECT_NUMBER", NUMBER_PATTERN);
  const pool = readSetting(env, "GCP_WORKLOAD_IDENTITY_POOL_ID", POOL_OR_PROVIDER_PATTERN);
  const provider = readSetting(
    env,
    "GCP_WORKLOAD_IDENTITY_POOL_PROVIDER_ID",
    POOL_OR_PROVIDER_PATTERN
  );
  const email = readSetting(env, "GCP_SERVICE_ACCOUNT_EMAIL", SERVICE_ACCOUNT_PATTERN);
  if (!email.endsWith(`@${projectId}.iam.gserviceaccount.com`)) {
    throw new Error("Portfolio Firestore service account must belong to PORTFOLIO_FIRESTORE_PROJECT");
  }

  const audience = `//iam.googleapis.com/projects/${projectNumber}/locations/global/workloadIdentityPools/${pool}/providers/${provider}`;
  const authClient = new IdentityPoolClient({
    type: "external_account",
    audience,
    subject_token_type: "urn:ietf:params:oauth:token-type:jwt",
    token_url: "https://sts.googleapis.com/v1/token",
    service_account_impersonation_url: `https://iamcredentials.googleapis.com/v1/projects/-/serviceAccounts/${email}:generateAccessToken`,
    scopes: [DATASTORE_SCOPE],
    subject_token_supplier: {
      getSubjectToken: () => getVercelOidcToken({ audience: `https:${audience}` }),
    },
  });

  return { projectId, auth: new GoogleAuth({ projectId, authClient }) };
}

export function isFirestoreConfigured(env: NodeJS.ProcessEnv = process.env): boolean {
  return Boolean(env.PORTFOLIO_FIRESTORE_PROJECT?.trim());
}

export function getFirestoreProjectId(env: NodeJS.ProcessEnv = process.env): string | null {
  const projectId = env.PORTFOLIO_FIRESTORE_PROJECT?.trim();
  return projectId && PROJECT_PATTERN.test(projectId) ? projectId : null;
}

export function getFirestore(): Firestore {
  const projectId = getFirestoreProjectId();
  if (!projectId) {
    throw new Error("Portfolio Firestore configuration is required (PORTFOLIO_FIRESTORE_PROJECT)");
  }
  if (cachedDb && cachedProjectId === projectId) {
    return cachedDb;
  }
  const built = buildAuth(process.env);
  cachedAuth = built.auth;
  cachedProjectId = built.projectId;
  cachedDb = new Firestore({
    projectId: built.projectId,
    auth: built.auth,
    preferRest: true,
  });
  return cachedDb;
}

export function getFirestoreIfConfigured(): Firestore | null {
  if (!isFirestoreConfigured()) return null;
  try {
    return getFirestore();
  } catch (err) {
    console.error("Failed to initialize portfolio Firestore:", err);
    return null;
  }
}

export async function getFirestoreAccessToken(): Promise<string | null> {
  const testToken = process.env.PORTFOLIO_FIRESTORE_TEST_TOKEN?.trim();
  if (testToken && process.env.NODE_ENV === "test") {
    return testToken;
  }
  const projectId = getFirestoreProjectId();
  if (!projectId) return null;
  if (!cachedAuth || cachedProjectId !== projectId) {
    const built = buildAuth(process.env);
    cachedAuth = built.auth;
    cachedProjectId = built.projectId;
  }
  const token = await cachedAuth.getAccessToken();
  return typeof token === "string" && token.length > 0 ? token : null;
}

export function resetFirestoreForTests(): void {
  cachedDb = null;
  cachedAuth = null;
  cachedProjectId = null;
}
