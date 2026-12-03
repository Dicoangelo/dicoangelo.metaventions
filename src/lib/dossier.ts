/** Public retrieval is an explicit reviewed allowlist backed by Google Firestore. Historical dossier rows are admin-only. */
import { createHash } from "node:crypto";
import { PUBLIC_KNOWLEDGE_ENTRIES, type PublicKnowledgeEntry } from "@/content/knowledge/public-knowledge";
import { getFirestoreAccessToken, getFirestoreProjectId } from "@/lib/firestore-server";

export interface PublicKnowledgeEntryRecord extends PublicKnowledgeEntry {
  id: string;
  content_hash: string;
  revision: number;
  review_after: string;
  origin: "database" | "reviewed_pack";
}
export interface PublicKnowledgeSource {
  slug: string;
  title: string;
  url: string;
  reviewedAt: string;
  reviewAfter: string;
}
export interface PublicKnowledgeResult {
  context: string;
  sources: PublicKnowledgeSource[];
  status: "ready" | "no_match" | "unavailable";
}
const sha256 = (text: string) => createHash("sha256").update(text).digest("hex");
const canonical = new Map(PUBLIC_KNOWLEDGE_ENTRIES.map((entry) => [entry.slug, entry]));
const STOP_WORDS = new Set("a an and are as at be been by can could dico angelo did do does for from had has have he her his how i in is it its me my of on or our please she should tell that the their them these they this to us was we were what when where which who why will with would you your about more work experience background".split(" "));
const normalizeWord = (word: string) => ({ partners: "partner", partnerships: "partner", partnership: "partner", built: "build", building: "build", coaching: "coach", resumes: "resume" }[word] ?? word);
const tokens = (text: string) => [...new Set((text.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").match(/[a-z0-9]+/g) ?? []).map(normalizeWord).filter((word) => word.length > 1 && !STOP_WORDS.has(word)))];
const SEARCH_ALIASES: Record<string, string> = {
  "current-role-ezra": "current job employer title",
  "career-contentsquare": "partner alliance marketplace pipeline",
  "career-rocket-mortgage-canada": "edison mortgage rocket",
  "career-mentoring-community": "mentor mentoring mass fintech hub bentley catalyst volunteer",
  "community-events-network": "event events conference conferences meetup meetups hackathon hackathons luma eventbrite toronto miami detroit nyc sydney hamptons arena community network summit futurist catalyst hinton",
  "project-career-board": "career coach coaching careercoach resume job hiring build demo",
  "project-partnership-graph": "partner partnership graph demo build",
  "project-researchgravity": "research gravity researchgravity build",
  "project-universal-cognitive-wallet": "ucw cognitive wallet memory build",
  "project-sbc-inspector": "sbc inspector autoops configuration build",
};

interface FirestoreValue {
  stringValue?: string;
  integerValue?: string;
  doubleValue?: number;
  booleanValue?: boolean;
  nullValue?: null;
  timestampValue?: string;
  arrayValue?: { values?: FirestoreValue[] };
  mapValue?: { fields?: Record<string, FirestoreValue> };
}

function decodeFirestoreValue(value: FirestoreValue | undefined): unknown {
  if (!value || typeof value !== "object") return undefined;
  if ("stringValue" in value) return value.stringValue;
  if ("integerValue" in value) return Number(value.integerValue);
  if ("doubleValue" in value) return value.doubleValue;
  if ("booleanValue" in value) return value.booleanValue;
  if ("nullValue" in value) return null;
  if ("timestampValue" in value) return value.timestampValue;
  if ("arrayValue" in value) return (value.arrayValue?.values ?? []).map(decodeFirestoreValue);
  if ("mapValue" in value) {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value.mapValue?.fields ?? {})) {
      out[k] = decodeFirestoreValue(v);
    }
    return out;
  }
  return undefined;
}

function decodeFirestoreDocument(doc: unknown): Record<string, unknown> | null {
  if (!doc || typeof doc !== "object") return null;
  const fields = (doc as { fields?: Record<string, FirestoreValue> }).fields;
  if (!fields || typeof fields !== "object") return null;
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(fields)) {
    out[k] = decodeFirestoreValue(v);
  }
  return out;
}

/** Fail closed on stale/private rows or independently changed titles, summaries or provenance. */
export function isEligiblePublicKnowledge(value: unknown, now = Date.now()): value is PublicKnowledgeEntryRecord {
  if (!value || typeof value !== "object") return false;
  const row = value as PublicKnowledgeEntryRecord;
  const approved = canonical.get(row.slug);
  if (!approved || row.status !== "reviewed" || row.visibility !== "public" || typeof row.content !== "string") return false;
  const reviewed = Date.parse(row.reviewed_at), expires = Date.parse(row.review_after);
  if (!Number.isFinite(reviewed) || !Number.isFinite(expires) || reviewed > now || expires <= now || expires <= reviewed) return false;
  return row.content_hash === sha256(row.content) && row.content === approved.content && row.title === approved.title &&
    row.category === approved.category && (row.summary ?? null) === (approved.summary ?? null) &&
    JSON.stringify(row.source_refs) === JSON.stringify(approved.source_refs) &&
    reviewed === Date.parse(approved.reviewed_at) && expires === Date.parse(approved.review_after ?? "");
}

function localEntries(): PublicKnowledgeEntryRecord[] {
  return PUBLIC_KNOWLEDGE_ENTRIES.map((entry) => ({ ...entry, id: entry.slug,
    content_hash: sha256(entry.content), revision: 1, review_after: entry.review_after ?? "",
    origin: "reviewed_pack" as const,
  })).filter((entry) => isEligiblePublicKnowledge(entry));
}

/** A bounded Google Firestore read; outage fallback uses the same dated reviewed pack, never a legacy table. */
export async function getPublicKnowledgeEntries(): Promise<PublicKnowledgeEntryRecord[]> {
  const projectId = getFirestoreProjectId();
  if (!projectId) return localEntries();
  try {
    const token = await getFirestoreAccessToken();
    if (!token) return localEntries();
    const pageSize = Math.max(100, PUBLIC_KNOWLEDGE_ENTRIES.length);
    const endpoint = `https://firestore.googleapis.com/v1/projects/${projectId}/databases/(default)/documents/portfolio_knowledge?pageSize=${pageSize}`;
    const response = await fetch(endpoint, {
      headers: { Authorization: `Bearer ${token}` },
      cache: "no-store",
      signal: AbortSignal.timeout(1500),
    });
    if (!response.ok) return localEntries();
    const payload: unknown = await response.json();
    if (!payload || typeof payload !== "object") return localEntries();
    const docs = (payload as { documents?: unknown[] }).documents ?? [];
    if (!Array.isArray(docs)) return localEntries();
    // An available database can intentionally quarantine a record. Do not replace missing rows with fallback.
    const decoded: unknown[] = docs.map(decodeFirestoreDocument);
    return decoded
      .filter((row): row is PublicKnowledgeEntryRecord => isEligiblePublicKnowledge(row))
      .sort((a, b) => a.slug.localeCompare(b.slug))
      .map((row) => ({ ...row, id: row.slug, origin: "database" as const }));
  } catch {
    return localEntries();
  }
}

export function rankPublicKnowledge(query: string, entries: PublicKnowledgeEntryRecord[], limit = 5): PublicKnowledgeEntryRecord[] {
  const words = tokens(query);
  if (!words.length) return entries.filter((entry) => ["current-role-ezra", "faq-professional-focus"].includes(entry.slug));
  return entries.map((entry) => {
    const title = new Set(tokens(`${entry.title} ${entry.slug} ${SEARCH_ALIASES[entry.slug] ?? ""}`));
    const body = new Set(tokens(entry.content));
    const score = words.reduce((sum, word) => sum + (title.has(word) ? 5 : body.has(word) ? 1 : 0), 0);
    return { entry, score };
  }).filter(({ score }) => score > 0).sort((a, b) => b.score - a.score || a.entry.slug.localeCompare(b.entry.slug))
    .slice(0, limit).map(({ entry }) => entry);
}

function publicUrl(entry: PublicKnowledgeEntryRecord): string {
  return entry.source_refs.find((ref) => /^https:\/\/openreview\.net\//.test(ref)) ??
    entry.source_refs.find((ref) => /^https:\/\//.test(ref)) ?? "https://dicoangelo.metaventionsai.com";
}
export async function getPublicKnowledgeContext(query: string): Promise<PublicKnowledgeResult> {
  const entries = await getPublicKnowledgeEntries();
  if (!entries.length) return { context: "", sources: [], status: "unavailable" };
  const matched = rankPublicKnowledge(query, entries);
  const sources = matched.map((entry) => ({ slug: entry.slug, title: entry.title, url: publicUrl(entry),
    reviewedAt: entry.reviewed_at, reviewAfter: entry.review_after }));
  const context = matched.map((entry, i) => `## ${entry.title}\n[Source ${entry.slug}: ${sources[i].url}; reviewed ${entry.reviewed_at}; review due ${entry.review_after}]\n${entry.content}`).join("\n\n");
  return { context, sources, status: matched.length ? "ready" : "no_match" };
}

// Compatibility entry points intentionally cannot access historical or opaque remote sources.
export interface DossierChunk { id: string; content: string; heading: string | null; category: string; file_path: string; similarity: number; metadata: Record<string, string[]>; }
export async function searchDossier(query: string, options: { threshold?: number; limit?: number; category?: string } = {}): Promise<DossierChunk[]> {
  const entries = (await getPublicKnowledgeEntries()).filter((entry) => !options.category || entry.category === options.category);
  return rankPublicKnowledge(query, entries, options.limit ?? 5).map((entry) => ({ id: entry.slug, content: entry.content, heading: entry.title, category: entry.category, file_path: publicUrl(entry), similarity: 0, metadata: {} }));
}
export function formatDossierContext(chunks: DossierChunk[]): string { return chunks.map((chunk) => `## ${chunk.heading}\nSource: ${chunk.file_path}\n${chunk.content}`).join("\n\n"); }
export async function getDossierContext(query: string): Promise<string> { return (await getPublicKnowledgeContext(query)).context; }
export async function getDossierContextForJD(query: string) { const chunks = await searchDossier(query); return { context: formatDossierContext(chunks), chunks }; }
export async function getCombinedContext(query: string, _options: { rerank?: boolean } = {}): Promise<string> { void _options; return getDossierContext(query); }
export async function getCombinedContextForJD(query: string, _options: { rerank?: boolean } = {}) { void _options; const result = await getDossierContextForJD(query); return { context: result.context, artifactChunks: [], dossierChunks: result.chunks }; }
