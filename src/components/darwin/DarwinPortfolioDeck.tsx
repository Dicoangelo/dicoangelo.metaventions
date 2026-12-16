"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { DarwinPortfolioAudit } from "@/lib/darwin-harness";
import CommandBar from "./CommandBar";
import RegimeGaugeSvg from "./RegimeGaugeSvg";
import BacktestChartSvg, { type BacktestStrategyItem } from "./BacktestChartSvg";
import FalsificationLab from "./FalsificationLab";
import PaperBlotter from "./PaperBlotter";
import SwarmCompiler from "./SwarmCompiler";
import {
  FRONTIER_ALPHA_BASE,
  SECTION_NAV_ITEMS,
  type DarwinSectionId,
  type LiveFrontierHolding,
  type LiveFrontierRegime,
} from "./types";

export default function DarwinPortfolioDeck({
  initialAudit,
}: {
  initialAudit: DarwinPortfolioAudit;
}) {
  const [capital, setCapital] = useState<number>(initialAudit.capital_usd);
  const [liveFrontier, setLiveFrontier] = useState<LiveFrontierRegime | null>(null);
  const [syncingLive, setSyncingLive] = useState<boolean>(false);
  const [syncLatencyMs, setSyncLatencyMs] = useState<number | null>(null);
  const [activeSection, setActiveSection] = useState<DarwinSectionId>("regime");

  const unmountControllerRef = useRef<AbortController | null>(null);
  const syncSeqRef = useRef<number>(0);
  const capitalRef = useRef<number>(capital);
  capitalRef.current = capital;

  const syncFromFrontierAlpha = useCallback(
    async (forceRefresh = false, signal?: AbortSignal) => {
      const reqId = ++syncSeqRef.current;
      setSyncingLive(true);
      const startedAt = performance.now();
      try {
        const cap = capitalRef.current;
        const resp = await fetch(
          `${FRONTIER_ALPHA_BASE}/api/v1/darwin/regime?capital=${cap}${
            forceRefresh ? "&refresh=true" : ""
          }`,
          { signal }
        );
        if (!resp.ok) return;
        const json = (await resp.json()) as {
          success?: boolean;
          data?: LiveFrontierRegime;
        };
        if (reqId !== syncSeqRef.current) return;
        if (json.success && json.data) {
          setLiveFrontier(json.data);
          setSyncLatencyMs(Math.max(1, Math.round(performance.now() - startedAt)));
        }
      } catch (err) {
        if (err instanceof Error && err.name === "AbortError") {
          return;
        }
        // Gracefully keep SSR verified snapshot when upstream bridge is unreachable
      } finally {
        if (reqId === syncSeqRef.current) {
          setSyncingLive(false);
        }
      }
    },
    []
  );

  // StrictMode-safe initial Frontier Alpha sync with clean AbortController unmount cleanup
  useEffect(() => {
    const controller = new AbortController();
    unmountControllerRef.current = controller;
    const timer = window.setTimeout(() => {
      void syncFromFrontierAlpha(false, controller.signal);
    }, 0);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [syncFromFrontierAlpha]);

  // Track active section in the viewport for sticky CommandBar nav pills
  useEffect(() => {
    if (typeof window === "undefined" || !("IntersectionObserver" in window)) {
      return;
    }
    const elements = SECTION_NAV_ITEMS.map((item) =>
      document.getElementById(item.id)
    ).filter((el): el is HTMLElement => el !== null);
    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible.length > 0) {
          setActiveSection(visible[0].target.id as DarwinSectionId);
        }
      },
      { rootMargin: "-18% 0px -60% 0px", threshold: [0.1, 0.35, 0.6] }
    );

    for (const el of elements) {
      observer.observe(el);
    }
    return () => observer.disconnect();
  }, []);

  const handleJumpSection = useCallback((id: DarwinSectionId) => {
    setActiveSection(id);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, []);

  const handleManualSync = useCallback(() => {
    void syncFromFrontierAlpha(true, unmountControllerRef.current?.signal);
  }, [syncFromFrontierAlpha]);

  const snap = initialAudit.snapshot;
  const oosFull = snap.blind_oos_benchmarks.darwin_full_phase2b;
  const oosBarbell = snap.blind_oos_benchmarks.darwin_quarantine_only;
  const oosNaive = snap.blind_oos_benchmarks.naive_top6_momentum;
  const oosSpy = snap.blind_oos_benchmarks.spy_buy_hold;
  const reg = snap.phase2b_regime;

  const activeHarVol =
    liveFrontier?.regime.currentHarVolPct ?? reg.current_har_vol_pct;
  const activeBn =
    liveFrontier?.regime.currentBurstinessBn ?? reg.current_bn;
  const activeShockDensity =
    liveFrontier?.regime.shockDensity21d ?? reg.current_shock_density_21d;
  const activeRegimeStatus = liveFrontier?.regime.status ?? reg.status;
  const activeGrossScale =
    liveFrontier?.regime.grossEquityScale ?? initialAudit.regime_gross_equity_scale;
  const activeReserveScale =
    liveFrontier?.regime.defensiveReserveScale ?? initialAudit.defensive_reserve_scale;
  const activeQ90Spy = liveFrontier?.regime.q90SpyAbsReturn ?? reg.q90_spy;
  const activeQ90Vix = liveFrontier?.regime.q90VixAbsReturn ?? reg.q90_vix;
  const activeGoldShare =
    liveFrontier?.regime.defensiveGoldShare ??
    snap.live_portfolio.defensive_sleeve.gold_share_of_hedge;
  const activeTbillShare =
    liveFrontier?.regime.defensiveTbillShare ??
    snap.live_portfolio.defensive_sleeve.tbill_share_of_hedge;
  const activeR0 = liveFrontier?.crowding.r0 ?? snap.live_portfolio.r0;
  const activeAsOf = liveFrontier?.asOfDate ?? snap.as_of_date;
  const activeSource = liveFrontier?.dataSource ?? "ssr_snapshot";

  const liveHoldingMap = useMemo(() => {
    const map = new Map<string, LiveFrontierHolding>();
    for (const h of liveFrontier?.holdings ?? []) {
      map.set(h.ticker, h);
    }
    return map;
  }, [liveFrontier]);

  const ddReductionPct =
    Math.round((1 - oosFull.max_drawdown_pct / oosNaive.max_drawdown_pct) * 1000) /
    10;

  const backtestStrategies: BacktestStrategyItem[] = useMemo(
    () => [
      {
        id: "spy_buy_hold",
        label: "SPY Buy & Hold",
        shortLabel: "SPY",
        data: oosSpy,
        color: "#64748b",
      },
      {
        id: "equal_weight_chokepoint",
        label: "Equal-Weight (24)",
        shortLabel: "EW-24",
        data: snap.blind_oos_benchmarks.equal_weight_chokepoint,
        color: "#38bdf8",
      },
      {
        id: "naive_top6_momentum",
        label: "Naive Top-6 Chaser",
        shortLabel: "Naive-6",
        data: oosNaive,
        color: "#f59e0b",
      },
      {
        id: "core5_vertical_stack",
        label: "Core-5 Vertical Stack",
        shortLabel: "Core-5",
        data: snap.blind_oos_benchmarks.core5_vertical_stack,
        color: "#f43f5e",
      },
      {
        id: "darwin_quarantine_only",
        label: "Darwin R0=0 Barbell",
        shortLabel: "Darwin R0=0",
        data: oosBarbell,
        color: "#c084fc",
      },
      {
        id: "darwin_full_phase2b",
        label: "Darwin R0=0 + Phase 2B Bn",
        shortLabel: "Darwin Phase 2B",
        data: oosFull,
        color: "#00f5d4",
        spotlight: true,
      },
    ],
    [oosBarbell, oosFull, oosNaive, oosSpy, snap.blind_oos_benchmarks]
  );

  return (
    <div
      className="min-h-screen overflow-x-clip text-[#f3f4f6] antialiased"
      style={{
        background:
          "radial-gradient(circle at 18% 0%, rgba(168,85,247,0.18), transparent 44%), radial-gradient(circle at 86% 12%, rgba(56,189,248,0.12), transparent 38%), radial-gradient(circle at 50% 85%, rgba(0,245,212,0.06), transparent 46%), #050508",
      }}
    >
      <CommandBar
        activeSection={activeSection}
        onJumpSection={handleJumpSection}
        asOfDate={activeAsOf}
        dataSource={activeSource}
        isLiveConnected={Boolean(liveFrontier)}
        syncingLive={syncingLive}
        syncLatencyMs={syncLatencyMs}
        onSyncLive={handleManualSync}
      />

      <main className="mx-auto max-w-7xl px-4 py-7 pb-16 sm:px-6">
        {/* Hero Telemetry Banner */}
        <div className="mb-2 flex flex-wrap items-center gap-2.5 font-mono text-[11px] uppercase tracking-[0.14em] text-purple-300">
          <span>
            BLACK AMETHYST QUANT + GROKFLEET{" "}
            {initialAudit.monitoring_swarm.substrate_counts.total_orchestrable_agents}
            -AGENT SUBSTRATE // AS OF {activeAsOf}
          </span>
          <span className="rounded-full border border-teal-400/40 bg-teal-400/10 px-2.5 py-0.5 text-[10px] font-bold text-[#00f5d4]">
            DRY-RUN RESEARCH DECK (R0 = {activeR0})
          </span>
        </div>

        <h1 className="mb-3 bg-gradient-to-r from-white via-purple-200 to-sky-300 bg-clip-text text-3xl font-extrabold tracking-tight text-transparent sm:text-5xl">
          Darwin-Immune Chokepoint Portfolio &amp; 235-Agent Swarm Compiler
        </h1>
        <p className="mb-7 max-w-4xl text-sm leading-relaxed text-zinc-400 sm:text-base">
          Real 5-year Yahoo Finance daily walk-forward ({snap.train_period} fit, untouched blind OOS{" "}
          {snap.oos_period}, net of 10 bps turnover costs). Fuses physical AI-infrastructure
          chokepoints, Dead-Salmon BH-FDR falsification, Crowding Quarantine (R0 = 0), Phase 2B
          HAR-RV + Kim-Jo volatility burstiness, and orthogonal GrokFleet 235-bot orchestration.
        </p>

        {/* 6-KPI Executive Strip */}
        <section className="mb-7 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          <div className="rounded-2xl border border-white/10 bg-[#10111b]/85 p-4 backdrop-blur-md">
            <div className="text-[11px] uppercase tracking-wider text-zinc-400">
              Blind OOS Sharpe
            </div>
            <div className="mt-1 font-mono text-xl font-bold text-[#00f5d4] sm:text-2xl">
              {oosFull.sharpe.toFixed(3)}
            </div>
            <div className="mt-1 text-[11px] text-zinc-400">
              SPY {oosSpy.sharpe.toFixed(3)} | Naive {oosNaive.sharpe.toFixed(3)}
            </div>
          </div>

          <div className="rounded-2xl border border-white/10 bg-[#10111b]/85 p-4 backdrop-blur-md">
            <div className="text-[11px] uppercase tracking-wider text-zinc-400">
              OOS CAGR (Barbell/Vol)
            </div>
            <div className="mt-1 font-mono text-base font-bold text-[#c9a227] sm:text-xl">
              {oosBarbell.ann_return_pct}% / {oosFull.ann_return_pct}%
            </div>
            <div className="mt-1 text-[11px] text-zinc-400">
              SPY {oosSpy.ann_return_pct}% | Core-5{" "}
              {snap.blind_oos_benchmarks.core5_vertical_stack.ann_return_pct}%
            </div>
          </div>

          <div className="rounded-2xl border border-white/10 bg-[#10111b]/85 p-4 backdrop-blur-md">
            <div className="text-[11px] uppercase tracking-wider text-zinc-400">
              Max Drawdown Shield
            </div>
            <div className="mt-1 font-mono text-xl font-bold text-sky-400 sm:text-2xl">
              -{oosFull.max_drawdown_pct}%
            </div>
            <div className="mt-1 text-[11px] text-zinc-400">
              -{ddReductionPct}% vs Naive (-{oosNaive.max_drawdown_pct}%)
            </div>
          </div>

          <div className="rounded-2xl border border-white/10 bg-[#10111b]/85 p-4 backdrop-blur-md">
            <div className="text-[11px] uppercase tracking-wider text-zinc-400">
              Dead-Salmon BH-FDR
            </div>
            <div className="mt-1 font-mono text-xl font-bold text-[#00f5d4] sm:text-2xl">
              {snap.dead_salmon_fdr_audit.decoy_leaks}/
              {snap.dead_salmon_fdr_audit.total_decoys}
            </div>
            <div className="mt-1 text-[11px] text-zinc-400">
              Zero noise decoy leaks (alpha=0.05)
            </div>
          </div>

          <div className="rounded-2xl border border-white/10 bg-[#10111b]/85 p-4 backdrop-blur-md">
            <div className="text-[11px] uppercase tracking-wider text-zinc-400">
              Effective Bets
            </div>
            <div className="mt-1 font-mono text-xl font-bold text-purple-300 sm:text-2xl">
              {snap.effective_bets.darwin_live_portfolio}
            </div>
            <div className="mt-1 text-[11px] text-zinc-400">
              Up from {snap.effective_bets.core5_vertical_stack} (R0 = {activeR0})
            </div>
          </div>

          <div className="rounded-2xl border border-white/10 bg-[#10111b]/85 p-4 backdrop-blur-md">
            <div className="text-[11px] uppercase tracking-wider text-zinc-400">
              Agent Substrate
            </div>
            <div className="mt-1 font-mono text-xl font-bold text-white sm:text-2xl">
              {initialAudit.monitoring_swarm.substrate_counts.total_orchestrable_agents}
            </div>
            <div className="mt-1 text-[11px] text-zinc-400">
              {initialAudit.monitoring_swarm.substrate_counts.sovereign_nodes} Sovereign +{" "}
              {initialAudit.monitoring_swarm.substrate_counts.grokfleet_catalog_bots} GrokFleet
            </div>
          </div>
        </section>

        {/* Section 1: Phase 2B Radial Volatility-Burstiness Gauge */}
        <section id="regime" className="mb-6 scroll-mt-32">
          <RegimeGaugeSvg
            harVolPct={activeHarVol}
            burstinessBn={activeBn}
            shockDensity21d={activeShockDensity}
            regimeStatus={activeRegimeStatus}
            grossEquityScale={activeGrossScale}
            defensiveReserveScale={activeReserveScale}
            q90Spy={activeQ90Spy}
            q90Vix={activeQ90Vix}
            volTargetPct={snap.live_portfolio.defensive_sleeve.vol_target_pct}
            bnTrigger={snap.live_portfolio.defensive_sleeve.bn_trigger}
            goldShareOfHedge={activeGoldShare}
            tbillShareOfHedge={activeTbillShare}
            effectiveBetsDarwin={snap.effective_bets.darwin_live_portfolio}
            effectiveBetsCore5={snap.effective_bets.core5_vertical_stack}
            crowdingR0={activeR0}
          />
        </section>

        {/* Section 2: Live Dead-Salmon BH-FDR + Crowding R0 Falsification Lab */}
        <section id="falsification" className="mb-6 scroll-mt-32">
          <FalsificationLab />
        </section>

        {/* Section 3: Blind OOS Strategy Comparison Chart SVG */}
        <section id="backtest" className="mb-6 scroll-mt-32">
          <BacktestChartSvg
            strategies={backtestStrategies}
            oosPeriod={snap.oos_period}
            trainPeriod={snap.train_period}
            decoyLeaks={snap.dead_salmon_fdr_audit.decoy_leaks}
            totalDecoys={snap.dead_salmon_fdr_audit.total_decoys}
          />
        </section>

        {/* Section 4: Dry-Run Paper Rebalance Blotter */}
        <section id="blotter" className="mb-6 scroll-mt-32">
          <PaperBlotter
            capital={capital}
            onChangeCapital={setCapital}
            holdings={initialAudit.allocated_holdings}
            liveHoldingMap={liveHoldingMap}
            asOfDate={activeAsOf}
            regimeStatus={activeRegimeStatus}
            grossEquityScale={activeGrossScale}
            defensiveReserveScale={activeReserveScale}
            crowdingR0={activeR0}
            isLiveConnected={Boolean(liveFrontier)}
          />
        </section>

        {/* Section 5: 235-Agent GrokFleet Swarm Compiler + Sovereign Motion Anchors */}
        <section id="fleet" className="scroll-mt-32">
          <SwarmCompiler initialSwarm={initialAudit.monitoring_swarm} />
        </section>

        {/* Footer */}
        <footer className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-5 text-xs text-zinc-400">
          <div>
            Metaventions AI // Black Amethyst Command v3.4.0 // Research &amp; dry-run paper-trading
            showcase (not financial advice).
          </div>
          <div className="flex flex-wrap gap-4">
            <a
              href="https://github.com/Dicoangelo/darwin-immune-compiler"
              target="_blank"
              rel="noreferrer"
              className="text-purple-300 hover:underline"
            >
              darwin-immune-compiler
            </a>
            <a
              href={FRONTIER_ALPHA_BASE}
              target="_blank"
              rel="noreferrer"
              className="text-purple-300 hover:underline"
            >
              frontier-alpha
            </a>
            <a
              href="https://grokbot-command-mcp.vercel.app/portfolio"
              target="_blank"
              rel="noreferrer"
              className="text-purple-300 hover:underline"
            >
              grokbot-command-mcp
            </a>
            <a
              href="https://github.com/Dicoangelo/ResearchGravity"
              target="_blank"
              rel="noreferrer"
              className="text-purple-300 hover:underline"
            >
              ResearchGravity
            </a>
          </div>
        </footer>
      </main>
    </div>
  );
}
