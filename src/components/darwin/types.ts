export const ASSET_BASE = "https://grokbot-command-mcp.vercel.app/assets";
export const FRONTIER_ALPHA_BASE = "https://frontier-alpha.metaventionsai.com";

export type RegimeStatus =
  | "CALM_FULL"
  | "ELEVATED_WATCH"
  | "DEFENSIVE_HAIRCUT"
  | "CRASH_PROTECT";

export type BotSourceFilter =
  | "all"
  | "official"
  | "official-nov30"
  | "unlisted-community";

export type FalsificationScenarioId =
  | "dead-salmon-76"
  | "clone-quarantine"
  | "orthogonal-alpha";

export type FrontierLabTabId =
  | "plasticity"
  | "rsi-audit"
  | "premortem-cgdis"
  | "swingstate";

export interface CatalogBotEntry {
  id: string;
  slug: string;
  name: string;
  source: string;
  creator: string;
  categories: string[];
  integrations: string[];
  skills_count: number;
  routines_count: number;
  description: string;
  template_id: string | null;
  import_url: string | null;
  deeplink: string | null;
}

export interface InspectableBot extends CatalogBotEntry {
  centeredScore?: number;
  rawScore?: number;
  corrCapUsed?: number;
}

export interface LiveFrontierHolding {
  ticker: string;
  tier: string;
  theme?: string;
  cadence?: string;
  resolvable?: number;
  baseWeight?: number;
  regimeAdjustedWeight: number;
  allocatedUsd?: number;
  lastPrice: number | null;
  estShares?: number | null;
  annVolPct?: number | null;
}

export interface LiveFrontierPaperOrder {
  symbol: string;
  side: "buy" | "sell";
  notionalUsd: number;
  estShares: number | null;
  targetWeight: number;
  dryRun: true;
}

export interface LiveFrontierRegime {
  engine?: string;
  asOfDate: string;
  dataSource: string;
  capitalUsd?: number;
  regime: {
    q90SpyAbsReturn?: number;
    q90VixAbsReturn?: number;
    currentHarVolPct: number;
    currentBurstinessBn: number;
    shockDensity21d: number;
    recentShockCount126d?: number;
    status: string;
    grossEquityScale: number;
    defensiveReserveScale: number;
    defensiveGoldShare?: number;
    defensiveTbillShare?: number;
    observations?: number;
  };
  crowding: {
    threshold?: number;
    r0: number;
    crowdedPairs?: Array<{ a: string; b: string; correlation: number }>;
  };
  falsificationSummary: {
    verdict?: string;
    alpha?: number;
    decoyPassed: boolean;
    passedFactors?: string[];
    quarantinedCrowdedFactors?: CrowdedFactorQuarantine[];
    crowdingR0Before?: number;
    crowdingR0After?: number;
  };
  holdings: LiveFrontierHolding[];
  paperOrderPreview?: LiveFrontierPaperOrder[];
}

export interface CrowdedFactorQuarantine {
  factor: string;
  cloneOf: string;
  correlation: number;
}

export interface FactorFalsificationResult {
  factor: string;
  rawAdjustment: number;
  centeredAdjustment: number;
  zScore: number;
  pValue: number;
  qValue: number;
  passed: boolean;
  quarantinedAsCloneOf?: string;
}

export interface FalsificationGateReport {
  alpha: number;
  permutations: number;
  seed: number;
  baselineDriftRemoved: number;
  passedFactors: string[];
  rejectedFactors: string[];
  quarantinedCrowdedFactors: CrowdedFactorQuarantine[];
  crowdingR0Before: number;
  crowdingR0After: number;
  decoyPassed: boolean;
  verdict: "VERIFIED" | "DEAD_SALMON_BLOCKED";
  factorResults: FactorFalsificationResult[];
}

export interface Ed25519SealReceipt {
  receiptId: string;
  payloadHash: string;
  signature: string;
  publicKey: string;
  sealedAt: string;
  algorithm: "Ed25519";
  keyMode: "persistent" | "ephemeral";
  sealId?: string;
  subjectType?: string;
  issuedAt?: string;
  subjectHash?: string;
}

export interface LivePreMortemMatchedAntibody {
  antibodyId: string;
  epitopeKey: string;
  failureType: string;
  qValue: number;
  fdrConfidence: number;
  pAnti: number;
  logitPAnti: number;
  penalty: number;
  rationale: string;
}

export interface LivePreMortemData {
  engine: string;
  dryRun: true;
  actionId: string;
  epitopeKey: string;
  canonicalEpitope: string[];
  verdict: "COMMIT_ALLOWED" | "VETOED_PRE_EXECUTION" | "QUARANTINE_VERIFIER";
  formula: string;
  inputs: {
    pClean: number;
    pAnti: number;
    antibodyQ: number;
    lambda: number;
    vetoThreshold: number;
  };
  scores: {
    baseLogit: number;
    maxAntibodyPenalty: number;
    sImmune: number;
    pPostImmune: number;
  };
  sImmune: number;
  maxAntibodyPenalty: number;
  dKlUnseen: number;
  dKlFromFreehand: number;
  epitopeMatched: boolean;
  matchedAntibodies: LivePreMortemMatchedAntibody[];
  cepAudit: {
    status: "CERTIFIED" | "UNFAIR_TEST" | "REWARD_HACKABLE";
    witnessPass: boolean;
    perturbedPass: boolean;
    nullMutantPass: boolean;
    cepViolation: boolean;
    reason: string;
  };
  reason: string;
  evaluatedAt: string;
  seal: Ed25519SealReceipt;
}

export interface LivePolytopeVenueHealth {
  live: boolean;
  count: number;
  pricedCount: number;
  macroCount: number;
  latencyMs: number;
  error?: string;
}

export interface LivePolytopeNode {
  id: string;
  ticker: string;
  label: string;
  cluster: string;
  marketProb: number;
  calibratedProb: number;
  coherentProb: number;
  edgeProb: number;
  direction: number;
  factorTags: string[];
  quoteSource: string;
  matchedMarket: {
    venue: string;
    marketId: string;
    question: string;
    yesProb: number;
    volume24hUsd: number;
  } | null;
}

export interface LivePolytopeHedgeLeg {
  eventId: string;
  ticker: string;
  cluster: string;
  action: string;
  marketProb: number;
  calibratedProb: number;
  coherentProb: number;
  edgeProb: number;
  kellyRaw: number;
  deltaWeight: number;
  deltaUsd: number;
  quarantined: boolean;
  dryRun: true;
  reason: string;
}

export interface LivePolytopeData {
  engine: string;
  dryRun: true;
  source: "live_prediction_markets" | "verified_fallback_snapshot";
  asOfUtc: string;
  capitalUsd: number;
  venues: {
    polymarket: LivePolytopeVenueHealth;
    kalshi: LivePolytopeVenueHealth;
  };
  matchedLiveNodeCount: number;
  nodeCount: number;
  constraintCount: number;
  violationsBefore: number;
  violationsAfter: number;
  coherenceEdgeBps: number;
  expectedPortfolioEdgeBps: number;
  kellyFraction: number;
  maxSingleWeight: number;
  maxGrossExposure: number;
  crowdingR0Before: number;
  crowdingR0After: number;
  grossAllocatedWeight: number;
  totalHedgeNotionalUsd: number;
  verdict: "ARBITRAGE_OPPORTUNITY_DRY_RUN" | "COHERENT_DRY_RUN";
  probabilities: Record<string, number>;
  coherentProbabilities: Record<string, number>;
  nodes: LivePolytopeNode[];
  hedgeLegs: LivePolytopeHedgeLeg[];
  seal: Ed25519SealReceipt;
}

export type ToastTone = "success" | "info" | "warning";

export interface ToastItem {
  id: number;
  title: string;
  detail?: string;
  tone: ToastTone;
}

export const TIER_STYLES: Record<string, string> = {
  MACRO_HEDGE: "bg-amber-500/15 text-amber-300 border border-amber-400/30",
  CORE_STACK: "bg-purple-500/20 text-purple-200 border border-purple-400/35",
  TIER_1: "bg-sky-500/15 text-sky-300 border border-sky-400/30",
  TIER_4: "bg-orange-500/15 text-orange-300 border border-orange-400/30",
  DEFENSIVE_CASH: "bg-teal-400/15 text-teal-200 border border-teal-400/35",
};

export type DarwinSectionId =
  | "regime"
  | "frontier-v2"
  | "falsification"
  | "backtest"
  | "blotter"
  | "fleet";

export const SECTION_NAV_ITEMS: Array<{ id: DarwinSectionId; label: string }> = [
  { id: "regime", label: "Regime" },
  { id: "frontier-v2", label: "Frontier v2" },
  { id: "falsification", label: "Falsification Lab" },
  { id: "backtest", label: "Backtest Proofs" },
  { id: "blotter", label: "Paper Blotter" },
  { id: "fleet", label: "235-Agent Fleet" },
];

export function sanitizeDisplayText(input: string | null | undefined): string {
  if (!input) return "";
  return input
    .replace(/\s*\u2014\s*/g, " - ")
    .replace(/\u2013/g, "-")
    .trim();
}
