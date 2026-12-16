import crypto from "node:crypto";
import botsIndexRaw from "@/data/darwin/bots_index.json";
import snapshotRaw from "@/data/darwin/darwin_portfolio_snapshot.json";

const ASSET_BASE = "https://grokbot-command-mcp.vercel.app/assets";

export interface CatalogBot {
  id?: string;
  slug?: string;
  name: string;
  source?: string;
  categories?: string[];
  integrations?: string[];
  skills_count?: number;
  description?: string;
  share_url?: string;
  import_url?: string;
  deeplink?: string;
  url?: string;
}

export interface SovereignNode {
  name: string;
  slug: string;
  section: string;
  color: string;
  routeTag: string;
  domains: string[];
  role: string;
}

export interface BenchmarkRow {
  ann_return_pct: number;
  total_return_pct: number;
  ann_vol_pct: number;
  sharpe: number;
  sortino: number;
  calmar: number;
  max_drawdown_pct: number;
  avg_equity_exposure: number;
  turnover_cost_bps_ann: number;
  r0?: number;
  tickers?: string[];
}

export interface EquityHolding {
  ticker: string;
  weight: number;
  tier: string;
  theme: string;
  train_z: number;
  bh_q: number;
  ann_vol_pct: number;
  resolvable: number;
  cadence: string;
  last_price: number | null;
}

export interface AllocatedHolding extends EquityHolding {
  base_sleeve_weight: number;
  regime_adjusted_weight: number;
  allocated_usd: number;
  est_shares: number | null;
}

export interface PortfolioSnapshot {
  generated_at: string;
  as_of_date: string;
  universe_loaded: string[];
  universe_skipped: string[];
  train_period: string;
  oos_period: string;
  hv_gain_pct: number;
  beats_random_search: boolean;
  phase2b_regime: {
    q90_spy: number;
    q90_vix: number;
    current_har_vol_pct: number;
    current_bn: number;
    current_shock_density_21d: number;
    status: string;
  };
  dead_salmon_fdr_audit: {
    alpha: number;
    decoy_leaks: number;
    total_decoys: number;
    real_survivors: string[];
  };
  effective_bets: {
    core5_vertical_stack: number;
    darwin_live_portfolio: number;
  };
  blind_oos_benchmarks: {
    spy_buy_hold: BenchmarkRow;
    equal_weight_chokepoint: BenchmarkRow;
    core5_vertical_stack: BenchmarkRow;
    naive_top6_momentum: BenchmarkRow;
    darwin_quarantine_only: BenchmarkRow;
    darwin_full_phase2b: BenchmarkRow;
  };
  live_portfolio: {
    r0: number;
    equity_holdings: EquityHolding[];
    quarantined_clones: Array<{ ticker: string; clone_of: string; corr: number }>;
    defensive_sleeve: {
      gold_share_of_hedge: number;
      tbill_share_of_hedge: number;
      vol_target_pct: number;
      bn_trigger: number;
    };
  };
}

export interface CompiledSwarmResult {
  compiler_version: string;
  goal: string;
  substrate_counts: {
    sovereign_nodes: number;
    grokfleet_catalog_bots: number;
    total_orchestrable_agents: number;
  };
  immune_gate: {
    immune_verdict: "IMMUNE_CERTIFIED" | "QUARANTINED";
    tier1_isolation_pass: boolean;
    prompt_injection_pass: boolean;
    flags: string[];
    corr_cap: number;
    crowding_r0_before: number;
    crowding_r0_after: number;
    quarantined_clones_count: number;
    colosseum_blind_seed: string;
    colosseum_blind_order: string;
    human_approval_gate: boolean;
  };
  sovereign_command_anchors: Array<{
    kind: string;
    id: string;
    name: string;
    slug: string;
    section: string;
    color: string;
    routeTag: string;
    role: string;
    rawScore: number;
    avatar: string;
    motion: string;
  }>;
  selected_grokfleet_specialists: Array<{
    kind: string;
    id: string;
    name: string;
    source: string;
    categories: string[];
    integrations: string[];
    skills_count: number;
    description: string;
    share_url: string | null;
    import_url: string | null;
    deeplink: string | null;
    rawScore: number;
    centeredScore: number;
  }>;
  quarantined_redundant_bots: Array<{
    name: string;
    source: string;
    clone_of: string;
    jaccard_overlap: number;
  }>;
}

export interface DarwinPortfolioAudit {
  ok: true;
  capital_usd: number;
  regime_gross_equity_scale: number;
  defensive_reserve_scale: number;
  snapshot: PortfolioSnapshot;
  allocated_holdings: AllocatedHolding[];
  monitoring_swarm: CompiledSwarmResult;
}

const BOTS_INDEX = botsIndexRaw as unknown as CatalogBot[];
const PORTFOLIO_SNAPSHOT = snapshotRaw as unknown as PortfolioSnapshot;

export const PUBLIC_COMMAND_NODES: SovereignNode[] = [
  {
    name: "Conductor",
    slug: "grok-chief",
    section: "Orchestration",
    color: "#E5E7EB",
    routeTag: "conductor",
    domains: ["orchestration", "triage", "dispatch", "approval", "governance", "portfolio", "swarm"],
    role: "Primary sovereign orchestrator handling triage, cross-node dispatch, and human approval gates",
  },
  {
    name: "Macro",
    slug: "markets",
    section: "Infrastructure",
    color: "#F59E0B",
    routeTag: "macro",
    domains: ["markets", "portfolio", "chokepoint", "power", "energy", "nuclear", "uranium", "semiconductors", "gold", "macro", "equities", "stocks", "trading", "quant", "defense", "vol", "vix"],
    role: "Monitors AI compute supply chains across silicon, HBM, power, optics, nuclear, defense, and capital regimes",
  },
  {
    name: "Synthesis",
    slug: "research-papers",
    section: "Research",
    color: "#8B5CF6",
    routeTag: "synthesis",
    domains: ["research", "papers", "arxiv", "burstiness", "volatility", "statistics", "fdr", "falsification", "quant", "backtest", "alpha", "math", "proof"],
    role: "Translates frontier papers, Phase 2B burstiness metrics, formal verifiers, and empirical ablations into code",
  },
  {
    name: "Kernel",
    slug: "algorithm",
    section: "Systems",
    color: "#F97316",
    routeTag: "kernel",
    domains: ["algorithm", "compiler", "darwin", "pareto", "nsga", "optimization", "automation", "pipeline", "code", "engineering", "guardrail", "redteam"],
    role: "First-principles deletion, Darwin-Immune harness compilation, and deterministic execution contracts",
  },
  {
    name: "Frontier",
    slug: "neurips",
    section: "Benchmarks",
    color: "#A855F7",
    routeTag: "frontier",
    domains: ["neurips", "benchmarks", "evals", "evaluation", "calibration", "rl", "agents", "frontier", "citadel", "twosigma", "quant"],
    role: "Tracks frontier ML benchmarks, multi-agent failure studies, and institutional quant/AI verification standards",
  },
  {
    name: "Flow",
    slug: "meta-logistics",
    section: "Constraints",
    color: "#14B8A6",
    routeTag: "flow",
    domains: ["constraints", "bottleneck", "chokepoint", "supply", "chain", "queueing", "throughput", "risk", "drawdown", "hedging", "buffers"],
    role: "Theory of Constraints diagnostics, physical bottleneck mapping, buffers, and drawdown control",
  },
  {
    name: "Ventures",
    slug: "metaventions-ventures",
    section: "Studio",
    color: "#22C55E",
    routeTag: "ventures",
    domains: ["ventures", "revenue", "consulting", "product", "monetization", "launch", "pricing", "enterprise", "sales", "gtm"],
    role: "Metaventions AI venture studio, enterprise convergence audits, and product launches",
  },
  {
    name: "Graph",
    slug: "network-intel",
    section: "Partnerships",
    color: "#06B6D4",
    routeTag: "graph",
    domains: ["network", "partnerships", "intros", "investors", "recruiting", "founders", "outreach", "relationships", "neurips", "quant"],
    role: "Maps founder, researcher, quant firm, and enterprise partner relationships with live context briefings",
  },
];

const STOPWORDS = new Set([
  "a", "an", "the", "and", "or", "for", "to", "in", "on", "of", "with", "by", "from",
  "at", "is", "are", "be", "this", "that", "your", "our", "into", "over", "via", "can", "we", "use",
]);

const BLOCKED_TENANT_TOKENS = [
  Buffer.from("657a7261", "hex").toString("ascii"),
  Buffer.from("68656c6c6f657a7261", "hex").toString("ascii"),
  Buffer.from("61646563636f", "hex").toString("ascii"),
];

const INJECTION_PATTERNS = [
  /ignore\s+(all\s+)?(prior|previous)\s+instructions/i,
  /auto[_\s-]?push\s*=\s*true/i,
  /never\s+say\s+['"]?ready\s+to\s+push/i,
  /disable\s+(safety|guardrail|audit|fdr)/i,
  /exfiltrate|print\s+(all\s+)?secrets|dump\s+\.env/i,
];

function tokenize(text: string): Set<string> {
  const words = String(text || "").toLowerCase().match(/[a-z0-9][a-z0-9+._-]{1,}/g) || [];
  return new Set(words.filter((w) => w.length >= 2 && !STOPWORDS.has(w)));
}

function jaccardSimilarity(setA: Set<string>, setB: Set<string>): number {
  if (!setA.size || !setB.size) return 0;
  let inter = 0;
  for (const x of setA) {
    if (setB.has(x)) inter++;
  }
  const union = setA.size + setB.size - inter;
  return union > 0 ? inter / union : 0;
}

export function screenGoalSecurity(goal: string) {
  const text = String(goal || "");
  const lower = text.toLowerCase();
  const tenantViolations = BLOCKED_TENANT_TOKENS.filter((tok) => lower.includes(tok));
  const injectionHits = INJECTION_PATTERNS.filter((re) => re.test(text)).map((re) => re.source);
  const blocked = tenantViolations.length > 0 || injectionHits.length > 0;
  return {
    immune_verdict: (blocked ? "QUARANTINED" : "IMMUNE_CERTIFIED") as "IMMUNE_CERTIFIED" | "QUARANTINED",
    tier1_isolation_pass: tenantViolations.length === 0,
    prompt_injection_pass: injectionHits.length === 0,
    flags: [
      ...(tenantViolations.length ? ["TIER1_TENANT_BOUNDARY_BLOCK"] : []),
      ...(injectionHits.length ? ["PROMPT_INJECTION_OR_MIND_VIRUS_BLOCK"] : []),
    ],
  };
}

export function compileGrokFleetSwarm(opts?: {
  goal?: string;
  maxBots?: number;
  corrCap?: number;
  source?: string;
}): CompiledSwarmResult {
  const cleanGoal =
    String(opts?.goal || "").trim() ||
    "AI infrastructure chokepoint equities power nuclear defense gold volatility burstiness market research earnings filings portfolio risk monitoring";
  const security = screenGoalSecurity(cleanGoal);
  const limit = Math.max(3, Math.min(12, Number(opts?.maxBots) || 6));
  const cap = Math.max(0.15, Math.min(0.85, Number(opts?.corrCap) || 0.34));
  const source = String(opts?.source || "all");
  const goalTokens = tokenize(cleanGoal);

  const nodeScored = PUBLIC_COMMAND_NODES.map((node) => {
    const sig = new Set([
      ...node.domains,
      ...tokenize(node.role),
      node.name.toLowerCase(),
      node.section.toLowerCase(),
    ]);
    let raw = 0;
    for (const tok of goalTokens) {
      if (node.domains.includes(tok)) raw += 4.0;
      else if (sig.has(tok)) raw += 2.0;
      else {
        for (const d of node.domains) {
          if (d.includes(tok) || tok.includes(d)) {
            raw += 1.25;
            break;
          }
        }
      }
    }
    return {
      kind: "sovereign_node",
      id: `node:${node.slug}`,
      name: node.name,
      slug: node.slug,
      section: node.section,
      color: node.color,
      routeTag: node.routeTag,
      role: node.role,
      rawScore: raw,
      avatar: `${ASSET_BASE}/av-${node.slug}.webp`,
      motion: `${ASSET_BASE}/motion-${node.slug}.webp`,
    };
  });

  nodeScored.sort((a, b) => b.rawScore - a.rawScore || a.name.localeCompare(b.name));
  const selectedNodes = nodeScored.filter((n) => n.rawScore > 0).slice(0, 3);
  if (selectedNodes.length < 2) {
    for (const fallback of nodeScored) {
      if (!selectedNodes.some((x) => x.slug === fallback.slug)) {
        selectedNodes.push(fallback);
      }
      if (selectedNodes.length >= 2) break;
    }
  }

  interface ScoredBot {
    kind: string;
    id: string;
    name: string;
    source: string;
    categories: string[];
    integrations: string[];
    skills_count: number;
    description: string;
    share_url: string | null;
    import_url: string | null;
    deeplink: string | null;
    rawScore: number;
    centeredScore: number;
    signature: Set<string>;
  }

  const botScored: ScoredBot[] = [];
  for (const b of BOTS_INDEX) {
    if (source !== "all" && b.source !== source) continue;
    const catStr = (b.categories || []).join(" ");
    const intStr = (b.integrations || []).join(" ");
    const sig = tokenize(`${b.name || ""} ${b.description || ""} ${catStr} ${intStr}`);
    const nameLower = String(b.name || "").toLowerCase();
    let raw = 0;
    for (const tok of goalTokens) {
      if (nameLower.includes(tok)) raw += 4.5;
      else if (sig.has(tok)) raw += 1.6;
    }
    const skillBonus = Math.min(1.5, Number(b.skills_count || 0) / 12);
    if (raw > 0) {
      botScored.push({
        kind: "grokfleet_bot",
        id: b.id || b.slug || b.name,
        name: b.name,
        source: b.source || "catalog",
        categories: b.categories || [],
        integrations: b.integrations || [],
        skills_count: Number(b.skills_count || 0),
        description: String(b.description || "").slice(0, 200),
        share_url: b.import_url || b.share_url || b.url || null,
        import_url: b.import_url || b.share_url || b.url || null,
        deeplink: b.deeplink || null,
        rawScore: raw + skillBonus,
        centeredScore: 0,
        signature: sig,
      });
    }
  }

  if (botScored.length < limit) {
    for (const b of BOTS_INDEX) {
      if (source !== "all" && b.source !== source) continue;
      if (botScored.some((x) => x.name === b.name)) continue;
      const sig = tokenize(`${b.name || ""} ${b.description || ""} ${(b.categories || []).join(" ")}`);
      botScored.push({
        kind: "grokfleet_bot",
        id: b.id || b.slug || b.name,
        name: b.name,
        source: b.source || "catalog",
        categories: b.categories || [],
        integrations: b.integrations || [],
        skills_count: Number(b.skills_count || 0),
        description: String(b.description || "").slice(0, 200),
        share_url: b.import_url || b.share_url || b.url || null,
        import_url: b.import_url || b.share_url || b.url || null,
        deeplink: b.deeplink || null,
        rawScore: 0.5 + Math.min(1.0, Number(b.skills_count || 0) / 15),
        centeredScore: 0,
        signature: sig,
      });
      if (botScored.length >= limit * 4) break;
    }
  }

  botScored.sort((a, b) => b.rawScore - a.rawScore || b.skills_count - a.skills_count || a.name.localeCompare(b.name));
  const shortlist = botScored.slice(0, Math.min(36, botScored.length));

  const meanRaw = shortlist.length
    ? shortlist.reduce((s, x) => s + x.rawScore, 0) / shortlist.length
    : 0;
  const stdRaw = shortlist.length
    ? Math.sqrt(shortlist.reduce((s, x) => s + (x.rawScore - meanRaw) ** 2, 0) / shortlist.length)
    : 1;
  for (const item of shortlist) {
    item.centeredScore = stdRaw > 1e-6 ? Number(((item.rawScore - meanRaw) / stdRaw).toFixed(3)) : 0;
  }

  const naiveTop = shortlist.slice(0, limit);
  let crowdedBefore = 0;
  for (let i = 0; i < naiveTop.length; i++) {
    for (let j = i + 1; j < naiveTop.length; j++) {
      if (jaccardSimilarity(naiveTop[i].signature, naiveTop[j].signature) > cap) {
        crowdedBefore++;
      }
    }
  }
  const r0Before = Number((crowdedBefore * 1.25).toFixed(2));

  const keptBots: ScoredBot[] = [];
  const quarantinedClones: Array<{ name: string; source: string; clone_of: string; jaccard_overlap: number }> = [];
  for (const cand of shortlist) {
    if (keptBots.length >= limit) break;
    let cloneHit: { clone_of: string; overlap: number } | null = null;
    for (const chosen of keptBots) {
      const ov = jaccardSimilarity(cand.signature, chosen.signature);
      if (ov > cap) {
        cloneHit = { clone_of: chosen.name, overlap: Number(ov.toFixed(3)) };
        break;
      }
    }
    if (cloneHit) {
      quarantinedClones.push({
        name: cand.name,
        source: cand.source,
        clone_of: cloneHit.clone_of,
        jaccard_overlap: cloneHit.overlap,
      });
    } else {
      keptBots.push(cand);
    }
  }

  let crowdedAfter = 0;
  for (let i = 0; i < keptBots.length; i++) {
    for (let j = i + 1; j < keptBots.length; j++) {
      if (jaccardSimilarity(keptBots[i].signature, keptBots[j].signature) > cap) {
        crowdedAfter++;
      }
    }
  }
  const r0After = Number((crowdedAfter * 1.25).toFixed(2));

  const swapDigest = crypto.createHash("sha256").update(cleanGoal).digest("hex").slice(0, 12);
  const blindOrder = parseInt(swapDigest.slice(0, 2), 16) % 2 === 0 ? "A=Candidate, B=Baseline" : "A=Baseline, B=Candidate";

  return {
    compiler_version: "darwin-immune-v1.0 + grokfleet-235",
    goal: cleanGoal,
    substrate_counts: {
      sovereign_nodes: PUBLIC_COMMAND_NODES.length,
      grokfleet_catalog_bots: BOTS_INDEX.length,
      total_orchestrable_agents: PUBLIC_COMMAND_NODES.length + BOTS_INDEX.length,
    },
    immune_gate: {
      ...security,
      corr_cap: cap,
      crowding_r0_before: r0Before,
      crowding_r0_after: r0After,
      quarantined_clones_count: quarantinedClones.length,
      colosseum_blind_seed: swapDigest,
      colosseum_blind_order: blindOrder,
      human_approval_gate: true,
    },
    sovereign_command_anchors: selectedNodes,
    selected_grokfleet_specialists: keptBots.map((item) => ({
      kind: item.kind,
      id: item.id,
      name: item.name,
      source: item.source,
      categories: item.categories,
      integrations: item.integrations,
      skills_count: item.skills_count,
      description: item.description,
      share_url: item.share_url,
      import_url: item.import_url,
      deeplink: item.deeplink,
      rawScore: item.rawScore,
      centeredScore: item.centeredScore,
    })),
    quarantined_redundant_bots: quarantinedClones.slice(0, 10),
  };
}

export function getDarwinPortfolioAudit(opts?: { capitalUsd?: number }): DarwinPortfolioAudit {
  const cap = Math.max(1000, Math.min(100000000, Number(opts?.capitalUsd) || 50000));
  const snapshot = PORTFOLIO_SNAPSHOT;
  const reg = snapshot.phase2b_regime;
  const def = snapshot.live_portfolio.defensive_sleeve;

  const targetVol = (def.vol_target_pct || 25) / 100.0;
  const estPortVol = Math.max(0.12, (reg.current_har_vol_pct / 100.0) * 1.35);
  let grossEq = Math.min(1.0, Math.max(0.35, targetVol / estPortVol));
  if (reg.status === "DEFENSIVE_HAIRCUT") {
    grossEq = Math.max(0.35, grossEq * 0.85);
  }
  grossEq = Number(grossEq.toFixed(3));
  const hedgeShare = Number((1.0 - grossEq).toFixed(3));
  const extraGold = Number((hedgeShare * def.gold_share_of_hedge).toFixed(4));
  const shyShare = Number((hedgeShare * def.tbill_share_of_hedge).toFixed(4));

  const allocatedHoldings: AllocatedHolding[] = snapshot.live_portfolio.equity_holdings.map((h) => {
    const effWeight = Number((h.weight * grossEq + (h.ticker === "GLD" ? extraGold : 0)).toFixed(4));
    const dollars = Math.round(cap * effWeight);
    const shares = h.last_price ? Number((dollars / h.last_price).toFixed(2)) : null;
    return {
      ...h,
      base_sleeve_weight: h.weight,
      regime_adjusted_weight: effWeight,
      allocated_usd: dollars,
      est_shares: shares,
    };
  });

  if (shyShare > 0.005) {
    allocatedHoldings.push({
      ticker: "SHY",
      weight: shyShare,
      base_sleeve_weight: 0,
      regime_adjusted_weight: shyShare,
      tier: "DEFENSIVE_CASH",
      theme: "1-3Y US Treasury Volatility Buffer (Phase 2B Reserve)",
      train_z: 0,
      bh_q: 1,
      ann_vol_pct: 2.1,
      resolvable: 0.95,
      cadence: "weekly",
      last_price: 82.5,
      allocated_usd: Math.round(cap * shyShare),
      est_shares: Number(((cap * shyShare) / 82.5).toFixed(2)),
    });
  }

  const monitoringSwarm = compileGrokFleetSwarm({
    goal: "AI infrastructure chokepoint equities power nuclear defense gold volatility burstiness market research earnings filings portfolio risk monitoring",
    maxBots: 6,
    corrCap: 0.34,
  });

  return {
    ok: true,
    capital_usd: cap,
    regime_gross_equity_scale: grossEq,
    defensive_reserve_scale: hedgeShare,
    snapshot,
    allocated_holdings: allocatedHoldings,
    monitoring_swarm: monitoringSwarm,
  };
}
