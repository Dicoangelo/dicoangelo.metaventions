import { afterEach, describe, expect, it, vi } from "vitest";
import { PUBLIC_KNOWLEDGE_ENTRIES } from "@/content/knowledge/public-knowledge";
import { getPublicKnowledgeContext, getPublicKnowledgeEntries, isEligiblePublicKnowledge, rankPublicKnowledge } from "../dossier";
import { resetFirestoreForTests } from "../firestore-server";
import { isPageIndexAvailable, retrieveFromPageIndex } from "../pageindex";

function toFirestoreValue(value: unknown): Record<string, unknown> {
  if (value === null || value === undefined) return { nullValue: null };
  if (typeof value === "boolean") return { booleanValue: value };
  if (typeof value === "number") return Number.isInteger(value) ? { integerValue: String(value) } : { doubleValue: value };
  if (typeof value === "string") return { stringValue: value };
  if (Array.isArray(value)) return { arrayValue: { values: value.map(toFirestoreValue) } };
  if (typeof value === "object") {
    const fields: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      if (v !== undefined) fields[k] = toFirestoreValue(v);
    }
    return { mapValue: { fields } };
  }
  return { stringValue: String(value) };
}

function toFirestoreDoc(row: Record<string, unknown>) {
  const fields: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(row)) {
    if (v !== undefined) fields[k] = toFirestoreValue(v);
  }
  return {
    name: `projects/test-portfolio-db/databases/(default)/documents/portfolio_knowledge/${String(row.slug)}`,
    fields,
  };
}

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  resetFirestoreForTests();
});

async function local() {
  vi.stubEnv("PORTFOLIO_FIRESTORE_PROJECT", "");
  return getPublicKnowledgeEntries();
}

describe("reviewed public knowledge (Google Firestore)", () => {
  it("covers the reviewed pack without stale legacy retrieval", async () => {
    const entries = await local();
    expect(entries).toHaveLength(PUBLIC_KNOWLEDGE_ENTRIES.length);
    expect(entries.every((entry) => isEligiblePublicKnowledge(entry))).toBe(true);
    expect(entries.every((entry) => entry.id === entry.slug)).toBe(true);
    expect(rankPublicKnowledge("current role EZRA", entries)[0].slug).toBe("current-role-ezra");
    expect(rankPublicKnowledge("NeurIPS LP4FM burstiness accepted poster", entries)[0].slug).toBe("research-burstiness-lp4fm-2026");
    expect(rankPublicKnowledge("Toronto events hackathons Luma conferences", entries)[0].slug).toBe("community-events-network");
  });

  it("rejects private, unreviewed, expired, altered and independently rewritten metadata", async () => {
    const [entry] = await local();
    for (const change of [{ visibility: "private" }, { status: "pending" }, { review_after: "2026-09-01" }, { reviewed_at: "2999-01-01" }, { content: "Fabricated result" }, { title: "Fabricated title" }, { summary: "Fabricated metric" }, { source_refs: [] }, { content_hash: "wrong" }]) {
      expect(isEligiblePublicKnowledge({ ...entry, ...change })).toBe(false);
    }
    expect(isEligiblePublicKnowledge(entry, Date.parse("2027-03-01"))).toBe(false);
  });

  it("binds Firestore documents, dates, content and metadata to the current local review manifest", async () => {
    const entries = await local();
    vi.stubEnv("PORTFOLIO_FIRESTORE_PROJECT", "test-portfolio-db\n");
    vi.stubEnv("PORTFOLIO_FIRESTORE_TEST_TOKEN", "test-access-token");
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        documents: [
          toFirestoreDoc({ ...entries[0], reviewed_at: "2026-11-21T00:00:00+00:00", review_after: "2027-02-28T00:00:00+00:00" }),
          toFirestoreDoc({ ...entries[1], summary: "Unreviewed summary" }),
        ],
      }),
    });
    vi.stubGlobal("fetch", fetchMock);
    const loaded = await getPublicKnowledgeEntries();
    expect(loaded.map((entry) => entry.slug)).toEqual([entries[0].slug]);
    expect(loaded[0].origin).toBe("database");
    expect(String(fetchMock.mock.calls[0][0])).toMatch(
      /^https:\/\/firestore\.googleapis\.com\/v1\/projects\/test-portfolio-db\/databases\/\(default\)\/documents\/portfolio_knowledge/
    );
  });

  it("keeps database quarantines effective and uses reviewed fallback only on unavailable service", async () => {
    vi.stubEnv("PORTFOLIO_FIRESTORE_PROJECT", "test-portfolio-db");
    vi.stubEnv("PORTFOLIO_FIRESTORE_TEST_TOKEN", "test-access-token");
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: true, json: async () => ({}) }));
    expect(await getPublicKnowledgeEntries()).toEqual([]);
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("offline")));
    const fallback = await getPublicKnowledgeEntries();
    expect(fallback.length).toBeGreaterThan(0);
    expect(fallback.every((entry) => entry.origin === "reviewed_pack")).toBe(true);
  });

  it("returns public citations and explicit no-match for unsupported topics", async () => {
    await local();
    const result = await getPublicKnowledgeContext("LP4FM accepted paper");
    expect(result.context).toContain("Sentence-Length Dispersion Gap");
    expect(result.sources[0].url).toBe("https://openreview.net/forum?id=1E20ig92Zi");
    expect(await getPublicKnowledgeContext("zygomorphic quasar propulsion")).toEqual({ context: "", sources: [], status: "no_match" });
  });

  it("cannot reactivate the unreviewed remote dossier by adding credentials", async () => {
    vi.stubEnv("PAGEINDEX_API_KEY", "configured");
    expect(isPageIndexAvailable()).toBe(false);
    expect(await retrieveFromPageIndex("private salary")).toBeNull();
  });
});
