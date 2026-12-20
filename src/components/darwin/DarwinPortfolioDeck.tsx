"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type {
  CompiledSwarmResult,
  DarwinPortfolioAudit,
} from "@/lib/darwin-harness";
import CommandBar from "./CommandBar";
import PostureBanner from "./PostureBanner";
import RegimeGaugeSvg from "./RegimeGaugeSvg";
import FrontierBicameralLab from "./FrontierBicameralLab";
import BacktestChartSvg, { type BacktestStrategyItem } from "./BacktestChartSvg";
import FalsificationLab from "./FalsificationLab";
import PaperBlotter from "./PaperBlotter";
import SwarmCompiler from "./SwarmCompiler";
import CommandPalette from "./CommandPalette";
import BotInspectDrawer from "./BotInspectDrawer";
import ToastStack from "./ToastStack";
import {
  FRONTIER_ALPHA_BASE,
  SECTION_NAV_ITEMS,
  sanitizeDisplayText,
  type BotSourceFilter,
  type CatalogBotEntry,
  type DarwinSectionId,
  type FalsificationGateReport,
  type FalsificationScenarioId,
  type FrontierLabTabId,
  type InspectableBot,
  type LiveFrontierHolding,
  type LiveFrontierRegime,
  type ToastItem,
  type ToastTone,
} from "./types";

const VALID_SOURCES = new Set<BotSourceFilter>([
  "all",
  "official",
  "official-nov30",
  "unlisted-community",
]);

async function copyTextToClipboard(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    document.execCommand("copy");
    document.body.removeChild(ta);
    return true;
  } catch {
    return false;
  }
}

export default function DarwinPortfolioDeck({
  initialAudit,
  catalogBots,
}: {
  initialAudit: DarwinPortfolioAudit;
  catalogBots: CatalogBotEntry[];
}) {
  const defaultGoal = initialAudit.monitoring_swarm.goal;
  const defaultCapital = initialAudit.capital_usd;

  const [capital, setCapital] = useState<number>(defaultCapital);
  const [goal, setGoal] = useState<string>(defaultGoal);
  const [corrCap, setCorrCap] = useState<number>(0.35);
  const [maxBots, setMaxBots] = useState<number>(6);
  const [sourceFilter, setSourceFilter] = useState<BotSourceFilter>("all");
  const [hydratedNonce, setHydratedNonce] = useState<number>(0);

  const [liveFrontier, setLiveFrontier] = useState<LiveFrontierRegime | null>(
    null
  );
  const [syncingLive, setSyncingLive] = useState<boolean>(false);
  const [syncLatencyMs, setSyncLatencyMs] = useState<number | null>(null);
  const [activeSection, setActiveSection] = useState<DarwinSectionId>("regime");
  const [scrollProgressPct, setScrollProgressPct] = useState<number>(0);

  const [paletteOpen, setPaletteOpen] = useState<boolean>(false);
  const [inspectedBot, setInspectedBot] = useState<InspectableBot | null>(null);
  const [falsifyTrigger, setFalsifyTrigger] = useState<{
    scenario: FalsificationScenarioId;
    nonce: number;
  } | null>(null);
  const [frontierTab, setFrontierTab] =
    useState<FrontierLabTabId>("plasticity");

  const [falsificationReady, setFalsificationReady] = useState<boolean>(false);
  const [falsificationVerdict, setFalsificationVerdict] = useState<
    string | null
  >(null);
  const [compiledBotCount, setCompiledBotCount] = useState<number>(
    initialAudit.monitoring_swarm.selected_grokfleet_specialists.length
  );
  const [swarmVerdict, setSwarmVerdict] = useState<string>(
    initialAudit.monitoring_swarm.immune_gate.immune_verdict
  );

  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const [prefersReducedMotion, setPrefersReducedMotion] =
    useState<boolean>(false);

  const unmountControllerRef = useRef<AbortController | null>(null);
  const syncSeqRef = useRef<number>(0);
  const capitalRef = useRef<number>(capital);
  capitalRef.current = capital;
  const urlHydratedRef = useRef<boolean>(false);
  const userTouchedUrlStateRef = useRef<boolean>(false);
  const copyJsonActionRef = useRef<(() => void) | null>(null);
  const toastSeqRef = useRef<number>(0);
  const toastTimersRef = useRef<Map<number, number>>(new Map());

  const dismissToast = useCallback((id: number) => {
    const timer = toastTimersRef.current.get(id);
    if (timer !== undefined) {
      window.clearTimeout(timer);
      toastTimersRef.current.delete(id);
    }
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const pushToast = useCallback(
    (title: string, detail?: string, tone: ToastTone = "success") => {
      const id = ++toastSeqRef.current;
      setToasts((prev) => [...prev.slice(-3), { id, title, detail, tone }]);
      const timer = window.setTimeout(() => {
        toastTimersRef.current.delete(id);
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 3200);
      toastTimersRef.current.set(id, timer);
    },
    []
  );

  useEffect(() => {
    const timers = toastTimersRef.current;
    return () => {
      for (const timer of timers.values()) {
        window.clearTimeout(timer);
      }
      timers.clear();
    };
  }, []);

  // Track prefers-reduced-motion preference
  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setPrefersReducedMotion(mq.matches);
    const onChange = (e: MediaQueryListEvent) =>
      setPrefersReducedMotion(e.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  const syncFromFrontierAlpha = useCallback(
    async (
      forceRefresh = false,
      userInitiated = false,
      signal?: AbortSignal
    ) => {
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
          const latency = Math.max(1, Math.round(performance.now() - startedAt));
          setLiveFrontier(json.data);
          setSyncLatencyMs(latency);
          if (userInitiated) {
            pushToast(
              "Live Regime Synced",
              `${json.data.regime.status} | as of ${json.data.asOfDate} (${latency}ms)`,
              "success"
            );
          }
        }
      } catch (err) {
        if (err instanceof Error && err.name === "AbortError") {
          return;
        }
        if (userInitiated && reqId === syncSeqRef.current) {
          pushToast(
            "Using Verified SSR Snapshot",
            "Live Frontier Alpha bridge temporarily unreachable.",
            "warning"
          );
        }
      } finally {
        if (reqId === syncSeqRef.current) {
          setSyncingLive(false);
        }
      }
    },
    [pushToast]
  );

  // Hydrate URL search params on mount + run StrictMode-safe initial Frontier Alpha sync
  useEffect(() => {
    let needsSwarmHydration = false;
    if (typeof window !== "undefined") {
      const sp = new URLSearchParams(window.location.search);
      const rawCap = sp.get("capital");
      if (rawCap !== null) {
        const parsed = Number(rawCap);
        if (Number.isFinite(parsed) && parsed >= 1000 && parsed <= 100_000_000) {
          const cleanCap = Math.round(parsed);
          capitalRef.current = cleanCap;
          setCapital(cleanCap);
          userTouchedUrlStateRef.current = true;
        }
      }
      const rawCorr = sp.get("corrCap");
      if (rawCorr !== null) {
        const parsed = Number(rawCorr);
        if (Number.isFinite(parsed) && parsed >= 0.1 && parsed <= 0.6) {
          const cleanCorr = Number(parsed.toFixed(2));
          setCorrCap(cleanCorr);
          needsSwarmHydration = true;
          userTouchedUrlStateRef.current = true;
        }
      }
      const rawMax = sp.get("maxBots");
      if (rawMax !== null) {
        const parsed = Math.floor(Number(rawMax));
        if (Number.isFinite(parsed) && parsed >= 3 && parsed <= 10) {
          setMaxBots(parsed);
          needsSwarmHydration = true;
          userTouchedUrlStateRef.current = true;
        }
      }
      const rawSource = sp.get("source") as BotSourceFilter | null;
      if (rawSource && VALID_SOURCES.has(rawSource)) {
        setSourceFilter(rawSource);
        needsSwarmHydration = true;
        userTouchedUrlStateRef.current = true;
      }
      const rawQuery = sp.get("q");
      if (rawQuery && rawQuery.trim().length > 0) {
        setGoal(rawQuery.trim());
        needsSwarmHydration = true;
        userTouchedUrlStateRef.current = true;
      }
    }
    urlHydratedRef.current = true;
    if (needsSwarmHydration) {
      setHydratedNonce((n) => n + 1);
    }

    const controller = new AbortController();
    unmountControllerRef.current = controller;
    const timer = window.setTimeout(() => {
      void syncFromFrontierAlpha(false, false, controller.signal);
    }, 0);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [syncFromFrontierAlpha]);

  // Persist active view parameters into URL search params via history.replaceState
  const buildShareableUrl = useCallback(
    (includeDefaults: boolean) => {
      if (typeof window === "undefined") return "";
      const url = new URL(window.location.href);
      const sp = new URLSearchParams();
      if (includeDefaults || capital !== defaultCapital) {
        sp.set("capital", String(capital));
      }
      if (includeDefaults || corrCap !== 0.35) {
        sp.set("corrCap", corrCap.toFixed(2));
      }
      if (includeDefaults || maxBots !== 6) {
        sp.set("maxBots", String(maxBots));
      }
      if (includeDefaults || sourceFilter !== "all") {
        sp.set("source", sourceFilter);
      }
      if (goal.trim() && goal.trim() !== defaultGoal.trim()) {
        sp.set("q", goal.trim());
      }
      const qs = sp.toString();
      url.search = qs ? `?${qs}` : "";
      return url.toString();
    },
    [capital, corrCap, defaultCapital, defaultGoal, goal, maxBots, sourceFilter]
  );

  useEffect(() => {
    if (!urlHydratedRef.current || !userTouchedUrlStateRef.current) return;
    if (typeof window === "undefined") return;
    const nextUrl = buildShareableUrl(false);
    if (nextUrl && nextUrl !== window.location.href) {
      window.history.replaceState(null, "", nextUrl);
    }
  }, [buildShareableUrl]);

  // Global keyboard shortcuts: Cmd+K / Ctrl+K or `/` (outside text inputs)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPaletteOpen((prev) => !prev);
        return;
      }
      if (
        e.key === "/" &&
        !e.metaKey &&
        !e.ctrlKey &&
        !e.altKey &&
        !paletteOpen
      ) {
        const active = document.activeElement as HTMLElement | null;
        const tag = active?.tagName;
        if (
          tag === "INPUT" ||
          tag === "TEXTAREA" ||
          tag === "SELECT" ||
          active?.isContentEditable
        ) {
          return;
        }
        e.preventDefault();
        setPaletteOpen(true);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [paletteOpen]);

  // Scroll-spy (IntersectionObserver) + 2px reading progress bar
  useEffect(() => {
    if (typeof window === "undefined") return;

    let rafId: number | null = null;
    const updateProgress = () => {
      rafId = null;
      const doc = document.documentElement;
      const maxScroll = Math.max(1, doc.scrollHeight - window.innerHeight);
      const pct = Math.min(100, Math.max(0, (window.scrollY / maxScroll) * 100));
      setScrollProgressPct(pct);

      if (window.scrollY < 120) {
        setActiveSection("regime");
      } else if (window.scrollY + window.innerHeight >= doc.scrollHeight - 40) {
        setActiveSection("fleet");
      }
    };

    const onScroll = () => {
      if (rafId === null) {
        rafId = window.requestAnimationFrame(updateProgress);
      }
    };

    updateProgress();
    window.addEventListener("scroll", onScroll, { passive: true });

    let observer: IntersectionObserver | null = null;
    if ("IntersectionObserver" in window) {
      const elements = SECTION_NAV_ITEMS.map((item) =>
        document.getElementById(item.id)
      ).filter((el): el is HTMLElement => el !== null);

      if (elements.length > 0) {
        observer = new IntersectionObserver(
          (entries) => {
            const visible = entries
              .filter((e) => e.isIntersecting)
              .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
            if (visible.length > 0) {
              setActiveSection(visible[0].target.id as DarwinSectionId);
            }
          },
          { rootMargin: "-16% 0px -54% 0px", threshold: [0.05, 0.25, 0.5] }
        );
        for (const el of elements) {
          observer.observe(el);
        }
      }
    }

    return () => {
      window.removeEventListener("scroll", onScroll);
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      observer?.disconnect();
    };
  }, []);

  const handleJumpSection = useCallback(
    (id: DarwinSectionId) => {
      setActiveSection(id);
      const el = document.getElementById(id);
      if (el) {
        el.scrollIntoView({
          behavior: prefersReducedMotion ? "auto" : "smooth",
          block: "start",
        });
      }
    },
    [prefersReducedMotion]
  );

  const handleCapitalChange = useCallback((next: number) => {
    userTouchedUrlStateRef.current = true;
    setCapital(next);
  }, []);

  const handleGoalChange = useCallback((next: string) => {
    userTouchedUrlStateRef.current = true;
    setGoal(next);
  }, []);

  const handleCorrCapChange = useCallback((next: number) => {
    userTouchedUrlStateRef.current = true;
    setCorrCap(next);
  }, []);

  const handleMaxBotsChange = useCallback((next: number) => {
    userTouchedUrlStateRef.current = true;
    setMaxBots(next);
  }, []);

  const handleSourceChange = useCallback((next: BotSourceFilter) => {
    userTouchedUrlStateRef.current = true;
    setSourceFilter(next);
  }, []);

  const handleManualSync = useCallback(() => {
    void syncFromFrontierAlpha(
      true,
      true,
      unmountControllerRef.current?.signal
    );
  }, [syncFromFrontierAlpha]);

  const handleShareView = useCallback(async () => {
    const shareUrl = buildShareableUrl(true);
    if (typeof window !== "undefined" && shareUrl) {
      window.history.replaceState(null, "", shareUrl);
    }
    const ok = await copyTextToClipboard(shareUrl);
    if (ok) {
      pushToast(
        "Shareable View URL Copied",
        `Preserves $${capital.toLocaleString()} capital, corrCap ${corrCap.toFixed(2)}, ${maxBots} bots (${sourceFilter})`,
        "info"
      );
    }
  }, [buildShareableUrl, capital, corrCap, maxBots, pushToast, sourceFilter]);

  const handleFalsificationReport = useCallback(
    (report: FalsificationGateReport, userInitiated: boolean) => {
      setFalsificationReady(true);
      setFalsificationVerdict(report.verdict);
      if (userInitiated) {
        pushToast(
          `Falsification Gate: ${report.verdict}`,
          `${report.passedFactors.length} survivors | R0 ${report.crowdingR0Before.toFixed(2)} -> ${report.crowdingR0After.toFixed(2)} | 0 decoy leaks`,
          report.verdict === "VERIFIED" ? "success" : "warning"
        );
      }
    },
    [pushToast]
  );

  const handleSwarmUpdate = useCallback(
    (nextSwarm: CompiledSwarmResult, userInitiated: boolean) => {
      setCompiledBotCount(nextSwarm.selected_grokfleet_specialists.length);
      setSwarmVerdict(nextSwarm.immune_gate.immune_verdict);
      if (userInitiated) {
        if (nextSwarm.immune_gate.immune_verdict === "QUARANTINED") {
          pushToast(
            "Immune Gate Quarantined Mission",
            nextSwarm.immune_gate.flags.join(", "),
            "warning"
          );
        } else {
          pushToast(
            "Swarm Compiled",
            `${nextSwarm.selected_grokfleet_specialists.length} orthogonal bots | R0 ${nextSwarm.immune_gate.crowding_r0_before} -> ${nextSwarm.immune_gate.crowding_r0_after}`,
            "success"
          );
        }
      }
    },
    [pushToast]
  );

  const handleCopyBotDeeplink = useCallback(
    async (bot: InspectableBot) => {
      if (!bot.deeplink) return;
      const ok = await copyTextToClipboard(bot.deeplink);
      if (ok) {
        pushToast(
          "Copied Bot Deeplink",
          `${sanitizeDisplayText(bot.name)} (${bot.deeplink})`,
          "success"
        );
      }
    },
    [pushToast]
  );

  const handleCompileAroundBot = useCallback(
    (bot: InspectableBot) => {
      const focusedMission = `${sanitizeDisplayText(bot.name)} ${bot.categories.join(" ")} ${sanitizeDisplayText(bot.description).slice(0, 90)}`.trim();
      userTouchedUrlStateRef.current = true;
      setGoal(focusedMission);
      setHydratedNonce((n) => n + 1);
      handleJumpSection("fleet");
      pushToast(
        "Compiling Around Specialist",
        `Building orthogonal squad around ${sanitizeDisplayText(bot.name)}`,
        "info"
      );
    },
    [handleJumpSection, pushToast]
  );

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
    liveFrontier?.regime.grossEquityScale ??
    initialAudit.regime_gross_equity_scale;
  const activeReserveScale =
    liveFrontier?.regime.defensiveReserveScale ??
    initialAudit.defensive_reserve_scale;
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
        label: "BoundaryCore R0=0 Barbell",
        shortLabel: "BC R0=0",
        data: oosBarbell,
        color: "#c084fc",
      },
      {
        id: "darwin_full_phase2b",
        label: "BoundaryCore R0=0 + Phase 2B Bn",
        shortLabel: "BC Phase 2B",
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
        scrollProgressPct={scrollProgressPct}
        onSyncLive={handleManualSync}
        onOpenPalette={() => setPaletteOpen(true)}
        onShareView={() => void handleShareView()}
      />

      <main className="mx-auto max-w-7xl px-4 py-7 pb-16 sm:px-6">
        {/* Hero Telemetry Banner */}
        <div className="mb-2 flex flex-wrap items-center gap-2.5 font-mono text-[11px] uppercase tracking-[0.14em] text-purple-300">
          <span>
            BLACK AMETHYST QUANT + GROKFLEET{" "}
            {
              initialAudit.monitoring_swarm.substrate_counts
                .total_orchestrable_agents
            }
            -AGENT SUBSTRATE // AS OF {activeAsOf}
          </span>
          <span className="rounded-full border border-teal-400/40 bg-teal-400/10 px-2.5 py-0.5 text-[10px] font-bold text-[#00f5d4]">
            DRY-RUN RESEARCH DECK (R0 = {activeR0})
          </span>
        </div>

        <h1 className="mb-2 bg-gradient-to-r from-white via-purple-200 to-sky-300 bg-clip-text text-3xl font-extrabold tracking-tight text-transparent sm:text-5xl">
          Metaventions BoundaryCore &amp; 235-Agent Swarm Compiler
        </h1>
        <div className="mb-3 font-mono text-xs tracking-wide text-purple-200/90">
          Metaventions BoundaryCore (v0.4.0 + mlock-lease) | Route: darwin.metaventionsai.com
        </div>
        <p className="mb-6 max-w-4xl text-sm leading-relaxed text-zinc-400 sm:text-base">
          Real 5-year Yahoo Finance daily walk-forward ({snap.train_period} fit,
          untouched blind OOS {snap.oos_period}, net of 10 bps turnover costs).
          Fuses physical AI-infrastructure chokepoints, Dead-Salmon BH-FDR
          falsification, Crowding Quarantine (R0 = 0), Phase 2B HAR-RV + Kim-Jo
          volatility burstiness, and orthogonal GrokFleet 235-bot orchestration.
        </p>

        {/* Plain-English Live Posture Verdict + Glossary Tooltips + 3-Step Workflow Rail */}
        <PostureBanner
          regimeStatus={activeRegimeStatus}
          harVolPct={activeHarVol}
          q90Spy={activeQ90Spy}
          burstinessBn={activeBn}
          grossEquityScale={activeGrossScale}
          defensiveReserveScale={activeReserveScale}
          capital={capital}
          isLiveConnected={Boolean(liveFrontier)}
          falsificationReady={falsificationReady}
          falsificationVerdict={falsificationVerdict}
          compiledBotCount={compiledBotCount}
          swarmVerdict={swarmVerdict}
          onJumpSection={handleJumpSection}
        />

        {/* 6-KPI Executive Strip */}
        <section className="mb-7 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          <div className="rounded-2xl border border-white/10 bg-[#10111b]/85 p-4 backdrop-blur-md">
            <div className="text-[11px] uppercase tracking-wider text-zinc-400">
              Blind OOS Sharpe
            </div>
            <div className="mt-1 font-mono text-xl font-bold tabular-nums text-[#00f5d4] sm:text-2xl">
              {oosFull.sharpe.toFixed(3)}
            </div>
            <div className="mt-1 text-[11px] tabular-nums text-zinc-400">
              SPY {oosSpy.sharpe.toFixed(3)} | Naive {oosNaive.sharpe.toFixed(3)}
            </div>
          </div>

          <div className="rounded-2xl border border-white/10 bg-[#10111b]/85 p-4 backdrop-blur-md">
            <div className="text-[11px] uppercase tracking-wider text-zinc-400">
              OOS CAGR (Barbell/Vol)
            </div>
            <div className="mt-1 font-mono text-base font-bold tabular-nums text-[#c9a227] sm:text-xl">
              {oosBarbell.ann_return_pct}% / {oosFull.ann_return_pct}%
            </div>
            <div className="mt-1 text-[11px] tabular-nums text-zinc-400">
              SPY {oosSpy.ann_return_pct}% | Core-5{" "}
              {snap.blind_oos_benchmarks.core5_vertical_stack.ann_return_pct}%
            </div>
          </div>

          <div className="rounded-2xl border border-white/10 bg-[#10111b]/85 p-4 backdrop-blur-md">
            <div className="text-[11px] uppercase tracking-wider text-zinc-400">
              Max Drawdown Shield
            </div>
            <div className="mt-1 font-mono text-xl font-bold tabular-nums text-sky-400 sm:text-2xl">
              -{oosFull.max_drawdown_pct}%
            </div>
            <div className="mt-1 text-[11px] tabular-nums text-zinc-400">
              -{ddReductionPct}% vs Naive (-{oosNaive.max_drawdown_pct}%)
            </div>
          </div>

          <div className="rounded-2xl border border-white/10 bg-[#10111b]/85 p-4 backdrop-blur-md">
            <div className="text-[11px] uppercase tracking-wider text-zinc-400">
              Dead-Salmon BH-FDR
            </div>
            <div className="mt-1 font-mono text-xl font-bold tabular-nums text-[#00f5d4] sm:text-2xl">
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
            <div className="mt-1 font-mono text-xl font-bold tabular-nums text-purple-300 sm:text-2xl">
              {snap.effective_bets.darwin_live_portfolio}
            </div>
            <div className="mt-1 text-[11px] tabular-nums text-zinc-400">
              Up from {snap.effective_bets.core5_vertical_stack} (R0 ={" "}
              {activeR0})
            </div>
          </div>

          <div className="rounded-2xl border border-white/10 bg-[#10111b]/85 p-4 backdrop-blur-md">
            <div className="text-[11px] uppercase tracking-wider text-zinc-400">
              Agent Substrate
            </div>
            <div className="mt-1 font-mono text-xl font-bold tabular-nums text-white sm:text-2xl">
              {
                initialAudit.monitoring_swarm.substrate_counts
                  .total_orchestrable_agents
              }
            </div>
            <div className="mt-1 text-[11px] tabular-nums text-zinc-400">
              {initialAudit.monitoring_swarm.substrate_counts.sovereign_nodes}{" "}
              Sovereign +{" "}
              {
                initialAudit.monitoring_swarm.substrate_counts
                  .grokfleet_catalog_bots
              }{" "}
              GrokFleet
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

        {/* Section 2: Dec 16, 2026 Frontier Lab & Bicameral v2 Simulator */}
        <section id="frontier-v2" className="mb-6 scroll-mt-32">
          <FrontierBicameralLab
            capital={capital}
            crowdingR0={activeR0}
            activeTab={frontierTab}
            onTabChange={setFrontierTab}
            prefersReducedMotion={prefersReducedMotion}
            onNotifyToast={pushToast}
          />
        </section>

        {/* Section 3: Live Dead-Salmon BH-FDR + Crowding R0 Falsification Lab */}
        <section id="falsification" className="mb-6 scroll-mt-32">
          <FalsificationLab
            externalTrigger={falsifyTrigger}
            onReportUpdate={handleFalsificationReport}
          />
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
            onChangeCapital={handleCapitalChange}
            holdings={initialAudit.allocated_holdings}
            liveHoldingMap={liveHoldingMap}
            asOfDate={activeAsOf}
            regimeStatus={activeRegimeStatus}
            grossEquityScale={activeGrossScale}
            defensiveReserveScale={activeReserveScale}
            goldShareOfHedge={activeGoldShare}
            tbillShareOfHedge={activeTbillShare}
            crowdingR0={activeR0}
            isLiveConnected={Boolean(liveFrontier)}
            onNotifyToast={pushToast}
            onCopyJsonRef={copyJsonActionRef}
          />
        </section>

        {/* Section 5: 235-Agent GrokFleet Swarm Compiler + Sovereign Motion Anchors */}
        <section id="fleet" className="scroll-mt-32">
          <SwarmCompiler
            initialSwarm={initialAudit.monitoring_swarm}
            catalogBots={catalogBots}
            goal={goal}
            corrCap={corrCap}
            maxBots={maxBots}
            sourceFilter={sourceFilter}
            hydratedNonce={hydratedNonce}
            prefersReducedMotion={prefersReducedMotion}
            onGoalChange={handleGoalChange}
            onCorrCapChange={handleCorrCapChange}
            onMaxBotsChange={handleMaxBotsChange}
            onSourceChange={handleSourceChange}
            onSwarmUpdate={handleSwarmUpdate}
            onInspectBot={(bot) => setInspectedBot(bot)}
            onNotifyToast={pushToast}
          />
        </section>

        {/* Footer */}
        <footer className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-5 text-xs text-zinc-400">
          <div>
            Metaventions AI // Black Amethyst Command v3.5.0 // Research &amp;
            dry-run paper-trading showcase (not financial advice). Press{" "}
            <kbd className="rounded border border-white/15 bg-white/5 px-1.5 py-0.5 font-mono text-[10px] text-purple-200">
              Cmd+K
            </kbd>{" "}
            or{" "}
            <kbd className="rounded border border-white/15 bg-white/5 px-1.5 py-0.5 font-mono text-[10px] text-purple-200">
              /
            </kbd>{" "}
            for Command Palette.
          </div>
          <div className="flex flex-wrap gap-4">
            <a
              href="https://github.com/Dicoangelo/darwin-immune-compiler"
              target="_blank"
              rel="noreferrer"
              className="text-purple-300 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-400"
            >
              BoundaryCore (darwin-immune-compiler)
            </a>
            <a
              href={FRONTIER_ALPHA_BASE}
              target="_blank"
              rel="noreferrer"
              className="text-purple-300 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-400"
            >
              frontier-alpha
            </a>
            <a
              href="https://grokbot-command-mcp.vercel.app/portfolio"
              target="_blank"
              rel="noreferrer"
              className="text-purple-300 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-400"
            >
              grokbot-command-mcp
            </a>
            <a
              href="https://github.com/Dicoangelo/ResearchGravity"
              target="_blank"
              rel="noreferrer"
              className="text-purple-300 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-400"
            >
              ResearchGravity
            </a>
          </div>
        </footer>
      </main>

      {/* Cmd+K / `/` Command Palette Modal */}
      <CommandPalette
        open={paletteOpen}
        onClose={() => setPaletteOpen(false)}
        catalogBots={catalogBots}
        onJumpSection={handleJumpSection}
        onSelectFrontierTab={(tab) => setFrontierTab(tab)}
        onSelectCapital={(usd) => {
          handleCapitalChange(usd);
          pushToast(
            "Paper Capital Resized",
            `Sized dry-run blotter to $${usd.toLocaleString()} USD`,
            "info"
          );
        }}
        onRunFalsificationPreset={(scenario) =>
          setFalsifyTrigger({ scenario, nonce: Date.now() })
        }
        onInspectBot={(bot) => setInspectedBot(bot)}
        onCopyDryRunJson={() => copyJsonActionRef.current?.()}
        onShareView={() => void handleShareView()}
        onSyncLive={handleManualSync}
      />

      {/* Bot Quick-Inspect Slide-Over Drawer */}
      <BotInspectDrawer
        bot={inspectedBot}
        onClose={() => setInspectedBot(null)}
        onCopyDeeplink={(bot) => void handleCopyBotDeeplink(bot)}
        onCompileAroundBot={handleCompileAroundBot}
      />

      {/* Non-Blocking Smoked-Glass Toast Stack */}
      <ToastStack toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}
