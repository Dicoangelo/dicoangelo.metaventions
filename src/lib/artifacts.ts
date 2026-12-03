import "server-only";
/** Historical artifact administration backed by Google Firestore. Public retrieval uses the reviewed knowledge allowlist. */
import { randomUUID } from "node:crypto";
import { getFirestore } from "./firestore-server";
import type { RerankableChunk } from "./reranker";
import { getPublicKnowledgeEntries, rankPublicKnowledge } from "./dossier";

export interface Artifact {
  id: string;
  title: string;
  slug: string;
  content: string;
  summary: string | null;
  category: "project" | "skill" | "experience" | "faq" | "deep-dive";
  tags: string[];
  related_artifacts: string[];
  external_links: Record<string, string>;
  metrics: Record<string, string>;
  status: "draft" | "published" | "archived";
  version: number;
  created_at: string;
  updated_at: string;
  published_at: string | null;
}

export interface ArtifactChunk extends RerankableChunk {
  artifact_id: string;
  heading: string | null;
  chunk_index: number;
  token_count: number | null;
  chunk_type: string | null;
  technologies: string[];
  companies: string[];
  papers: string[];
  skills: string[];
  similarity?: number;
  // From join
  artifact_title?: string;
  artifact_slug?: string;
}

export interface CreateArtifactInput {
  title: string;
  slug: string;
  content: string;
  summary?: string;
  category: Artifact["category"];
  tags?: string[];
  external_links?: Record<string, string>;
  metrics?: Record<string, string>;
}

export interface SearchArtifactsOptions {
  threshold?: number; // default: 0.15
  limit?: number; // default: 20
  category?: string;
  tags?: string[];
  rerank?: boolean; // default: false
  rerankTopK?: number; // default: 5
}

function getCollection() {
  return getFirestore().collection("artifacts");
}

function assertSafeDraft(input: Partial<CreateArtifactInput>): void {
  const text = `${input.title ?? ""}\n${input.content ?? ""}\n${input.summary ?? ""}`;
  if (/application[-_ ]profile|APPLICATION AUTOFILL PROFILE|"(?:eeo|legal_name|street_address)"/i.test(text)) {
    throw new Error("Private application profiles cannot be ingested into portfolio artifacts");
  }
  if ((input as Record<string, unknown>).status === "published") {
    throw new Error("Public content requires the reviewed knowledge workflow");
  }
}

function draftFields(input: Partial<CreateArtifactInput>) {
  return Object.fromEntries(
    Object.entries(input).filter(([key]) =>
      ["title", "slug", "content", "summary", "category", "tags", "external_links", "metrics"].includes(key)
    )
  );
}

export async function createArtifact(input: CreateArtifactInput): Promise<Artifact> {
  assertSafeDraft(input);
  const now = new Date().toISOString();
  const id = randomUUID();
  const record: Artifact = {
    id,
    title: input.title,
    slug: input.slug,
    content: input.content,
    summary: input.summary ?? null,
    category: input.category,
    tags: input.tags ?? [],
    related_artifacts: [],
    external_links: input.external_links ?? {},
    metrics: input.metrics ?? {},
    status: "draft",
    version: 1,
    created_at: now,
    updated_at: now,
    published_at: null,
  };
  await getCollection().doc(id).set(record);
  return record;
}

export async function updateArtifact(id: string, input: Partial<CreateArtifactInput>): Promise<Artifact> {
  assertSafeDraft(input);
  const current = await getArtifact(id);
  if (!current) throw new Error("Artifact not found");
  const updated: Artifact = {
    ...current,
    ...(draftFields(input) as Partial<Artifact>),
    status: current.status === "archived" ? "archived" : "draft",
    version: (current.version ?? 1) + 1,
    updated_at: new Date().toISOString(),
  };
  await getCollection().doc(id).set(updated, { merge: true });
  return updated;
}

export async function publishArtifact(_id: string): Promise<Artifact> {
  void _id;
  throw new Error("Legacy artifacts cannot be published. Use the reviewed public knowledge workflow.");
}

export async function rechunkArtifact(_id: string): Promise<number> {
  void _id;
  throw new Error("Historical chunks are preserved. Re-ingest reviewed entries through the knowledge workflow.");
}

/** Archive instead of destroying source material and provenance. */
export async function deleteArtifact(id: string): Promise<void> {
  await getCollection().doc(id).set(
    { status: "archived", updated_at: new Date().toISOString() },
    { merge: true }
  );
}

export async function getArtifact(id: string): Promise<Artifact | null> {
  const snap = await getCollection().doc(id).get();
  if (!snap.exists) return null;
  return { ...(snap.data() as Artifact), id: snap.id };
}

export async function getArtifactBySlug(slug: string): Promise<Artifact | null> {
  const snap = await getCollection().where("slug", "==", slug).limit(1).get();
  if (snap.empty) return null;
  const doc = snap.docs[0];
  return { ...(doc.data() as Artifact), id: doc.id };
}

export async function listArtifacts(options?: { status?: string; category?: string }): Promise<Artifact[]> {
  const snap = await getCollection().orderBy("created_at", "desc").get();
  let rows = snap.docs.map((doc) => ({ ...(doc.data() as Artifact), id: doc.id }));
  if (options?.status) rows = rows.filter((row) => row.status === options.status);
  if (options?.category) rows = rows.filter((row) => row.category === options.category);
  return rows;
}

export async function searchArtifacts(query: string, options: SearchArtifactsOptions = {}): Promise<ArtifactChunk[]> {
  const entries = (await getPublicKnowledgeEntries()).filter(
    (entry) => !options.category || entry.category === options.category
  );
  if (options.tags?.length) return [];
  return rankPublicKnowledge(query, entries, options.limit ?? 5).map((entry) => ({
    id: entry.slug,
    artifact_id: entry.slug,
    content: entry.content,
    heading: entry.title,
    artifact_title: entry.title,
    artifact_slug: entry.slug,
    chunk_index: 0,
    token_count: null,
    chunk_type: "reviewed-entry",
    technologies: [],
    companies: [],
    papers: [],
    skills: [],
  }));
}

export function formatArtifactContext(chunks: ArtifactChunk[]): string {
  return chunks
    .map((chunk) => `## ${chunk.artifact_title}\nReviewed source: ${chunk.artifact_slug}\n${chunk.content}`)
    .join("\n\n");
}
