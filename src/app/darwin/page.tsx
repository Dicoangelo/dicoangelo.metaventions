import type { Metadata } from "next";
import { getDarwinPortfolioAudit } from "@/lib/darwin-harness";
import DarwinPortfolioDeck from "@/components/darwin/DarwinPortfolioDeck";

export const metadata: Metadata = {
  title: "Darwin-Immune Chokepoint Portfolio & 235-Agent Swarm | Metaventions AI",
  description:
    "Live 5-year Yahoo Finance Chokepoint + Phase 2B Volatility-Burstiness Portfolio wired with 235-Bot GrokFleet Crowding Quarantine (R0 = 0).",
};

export default function DarwinPortfolioPage() {
  const initialAudit = getDarwinPortfolioAudit({ capitalUsd: 50000 });
  return <DarwinPortfolioDeck initialAudit={initialAudit} />;
}
