import type { Metadata } from "next";
import { getDarwinPortfolioAudit } from "@/lib/darwin-harness";
import DarwinPortfolioDeck from "@/components/darwin/DarwinPortfolioDeck";

export const metadata: Metadata = {
  title: "Darwin-Immune Chokepoint Portfolio & 235-Agent Swarm | Metaventions AI",
  description:
    "Black Amethyst interactive quant deck: live Phase 2B HAR-RV volatility-burstiness gauge, Dead-Salmon BH-FDR + Crowding R0 falsification lab, blind OOS proofs, dry-run paper blotter, and 235-bot GrokFleet Swarm Compiler.",
  openGraph: {
    title: "Darwin-Immune Chokepoint Portfolio & 235-Agent Swarm | Metaventions AI",
    description:
      "Live Phase 2B Volatility-Burstiness regime engine, Dead-Salmon BH-FDR + Crowding Quarantine (R0 = 0), and 235-Bot GrokFleet Swarm Compiler.",
    type: "website",
    url: "https://darwin.metaventionsai.com",
  },
};

export default function DarwinPortfolioPage() {
  const initialAudit = getDarwinPortfolioAudit({ capitalUsd: 50000 });
  return <DarwinPortfolioDeck initialAudit={initialAudit} />;
}
