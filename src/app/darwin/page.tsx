import type { Metadata } from "next";
import { getDarwinPortfolioAudit } from "@/lib/darwin-harness";
import botsIndexRaw from "@/data/darwin/bots_index.json";
import DarwinPortfolioDeck from "@/components/darwin/DarwinPortfolioDeck";
import {
  sanitizeDisplayText,
  type CatalogBotEntry,
} from "@/components/darwin/types";

export const metadata: Metadata = {
  title: "Metaventions BoundaryCore | Chokepoint Portfolio & 235-Agent Swarm",
  // Self-canonical. darwin.metaventionsai.com is the same Vercel deployment (host rewrite
  // of / to /darwin), not a separate deployment, so this URL stays canonical for itself.
  alternates: { canonical: "/darwin" },
  description:
    "Metaventions BoundaryCore (v0.4.0 + mlock-lease) Black Amethyst interactive quant deck: live Phase 2B HAR-RV volatility-burstiness gauge, Dead-Salmon BH-FDR + Crowding R0 falsification lab, blind OOS proofs, dry-run paper blotter, and 235-bot GrokFleet Swarm Compiler.",
  openGraph: {
    title: "Metaventions BoundaryCore | Chokepoint Portfolio & 235-Agent Swarm",
    description:
      "Metaventions BoundaryCore (v0.4.0 + mlock-lease): live Phase 2B Volatility-Burstiness regime engine, Dead-Salmon BH-FDR + Crowding Quarantine (R0 = 0), and 235-Bot GrokFleet Swarm Compiler.",
    type: "website",
    // Match the self-canonical above so og:url and canonical agree.
    url: "/darwin",
  },
  twitter: {
    card: "summary_large_image",
    title: "Metaventions BoundaryCore | Chokepoint Portfolio & 235-Agent Swarm",
    description:
      "Metaventions BoundaryCore: interactive portfolio with volatility research, a falsification lab, a dry-run paper blotter, and a multi-agent swarm compiler.",
  },
};

interface RawCatalogBot {
  id?: string;
  slug?: string;
  name?: string;
  source?: string;
  creator?: string;
  categories?: string[];
  integrations?: string[];
  skills_count?: number;
  routines_count?: number;
  description?: string;
  template_id?: string;
  import_url?: string;
  share_url?: string;
  url?: string;
  deeplink?: string;
}

function buildSanitizedCatalog(): CatalogBotEntry[] {
  const raw = botsIndexRaw as unknown as RawCatalogBot[];
  return raw.map((b, idx) => {
    const cleanName = sanitizeDisplayText(b.name || `Bot ${idx + 1}`);
    const slug = b.slug || b.id || `bot-${idx + 1}`;
    return {
      id: b.id || slug,
      slug,
      name: cleanName,
      source: b.source || "catalog",
      creator: sanitizeDisplayText(b.creator || "GrokFleet Community"),
      categories: (b.categories || []).map((c) => sanitizeDisplayText(c)),
      integrations: (b.integrations || []).map((i) => sanitizeDisplayText(i)),
      skills_count: Number(b.skills_count || 0),
      routines_count: Number(b.routines_count || 0),
      description: sanitizeDisplayText(b.description || "GrokFleet specialist template"),
      template_id: b.template_id || null,
      import_url: b.import_url || b.share_url || b.url || null,
      deeplink: b.deeplink || null,
    };
  });
}

export default function DarwinPortfolioPage() {
  const initialAudit = getDarwinPortfolioAudit({ capitalUsd: 50000 });
  const catalogBots = buildSanitizedCatalog();
  return (
    <DarwinPortfolioDeck
      initialAudit={initialAudit}
      catalogBots={catalogBots}
    />
  );
}
