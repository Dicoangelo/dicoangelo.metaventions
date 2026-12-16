"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  FRONTIER_ALPHA_BASE,
  type FalsificationGateReport,
  type FalsificationScenarioId,
} from "./types";

interface FalsificationLabProps {
  externalTrigger?: { scenario: FalsificationScenarioId; nonce: number } | null;
  onReportUpdate?: (
    report: FalsificationGateReport,
    userInitiated: boolean
  ) => void;
}

interface ScenarioSpec {
  id: FalsificationScenarioId;
  label: string;
  shortTag: string;
  description: string;
  buildPayload: (corrCap: number, alpha: number) => {
    adjustments: Record<string, number>;
    factorSeries: Record<string, number[]>;
    alpha: number;
    permutations: number;
    seed: number;
    centerScores: boolean;
    enableCrowdingQuarantine: boolean;
    crowdingCorrCap: number;
  };
}

const S_POWER = [
  0.032, 0.018, 0.041, 0.025, 0.012, 0.038, 0.029, 0.015, 0.044, 0.021, 0.035,
  0.019, 0.028, 0.033, 0.024, 0.037,
];
const S_POWER_CLONE = S_POWER.map((v, idx) =>
  Number((v * 0.91 + (idx % 2 === 0 ? 0.001 : -0.0012)).toFixed(5))
);
const S_GOLD = [
  0.011, 0.042, 0.009, 0.036, 0.045, 0.014, 0.022, 0.048, 0.013, 0.039, 0.017,
  0.041, 0.031, 0.016, 0.043, 0.02,
];
const S_OPTICS = [
  0.026, 0.028, 0.015, 0.043, 0.024, 0.017, 0.046, 0.025, 0.021, 0.018, 0.044,
  0.034, 0.019, 0.042, 0.022, 0.016,
];
const S_THERMAL = [
  0.039, 0.021, 0.033, 0.014, 0.036, 0.041, 0.018, 0.029, 0.016, 0.043, 0.025,
  0.022, 0.044, 0.019, 0.031, 0.038,
];
const S_NOISE_1 = [
  0.014, -0.016, 0.012, -0.011, 0.018, -0.019, 0.009, -0.013, 0.015, -0.014,
  0.011, -0.009, 0.016, -0.017, 0.01, -0.012,
];
const S_NOISE_2 = [
  -0.013, 0.015, -0.018, 0.012, -0.009, 0.014, -0.016, 0.017, -0.011, 0.013,
  -0.015, 0.01, -0.012, 0.016, -0.014, 0.011,
];

function buildNoise76() {
  const adjustments: Record<string, number> = {};
  const factorSeries: Record<string, number[]> = {};
  for (let i = 1; i <= 76; i++) {
    const key = `noise_factor_${String(i).padStart(2, "0")}`;
    const raw: number[] = [];
    for (let t = 0; t < 16; t++) {
      raw.push(Number((Math.sin(i * 13.7 + t * 2.9) * 0.015).toFixed(5)));
    }
    const mean = raw.reduce((a, b) => a + b, 0) / raw.length;
    const centered = raw.map((x) =>
      Number((x - mean + (i % 2 === 0 ? 1 : -1) * 0.0004).toFixed(5))
    );
    factorSeries[key] = centered;
    adjustments[key] = Number(
      (centered.reduce((a, b) => a + b, 0) / centered.length).toFixed(5)
    );
  }
  return { adjustments, factorSeries };
}

const NOISE_76_DATA = buildNoise76();

const SCENARIOS: ScenarioSpec[] = [
  {
    id: "dead-salmon-76",
    label: "Pure Noise 76-Factor Dead Salmon",
    shortTag: "76 NOISE FACTORS",
    description:
      "Feeds 76 zero-alpha synthetic noise series into BH-FDR + seeded sign-flip permutation null + synthetic Dead-Salmon decoy control.",
    buildPayload: (corrCap, alpha) => ({
      adjustments: NOISE_76_DATA.adjustments,
      factorSeries: NOISE_76_DATA.factorSeries,
      alpha,
      permutations: 200,
      seed: 42,
      centerScores: true,
      enableCrowdingQuarantine: true,
      crowdingCorrCap: corrCap,
    }),
  },
  {
    id: "clone-quarantine",
    label: "Correlated Clone Quarantine (R0=1.25 -> 0)",
    shortTag: "CLONE R0 -> 0",
    description:
      "Submits 3 orthogonal chokepoint factors, 1 redundant near-clone (r=0.993 with FIX_mep_power), and 2 momentum noise decoys.",
    buildPayload: (corrCap, alpha) => ({
      adjustments: {
        FIX_mep_power: 0.0282,
        PWR_clone_mep: 0.0255,
        GLD_monetary_hedge: 0.0279,
        CLS_optical_ems: 0.0275,
        decoy_momentum_1: 0.0003,
        decoy_momentum_2: -0.0002,
      },
      factorSeries: {
        FIX_mep_power: S_POWER,
        PWR_clone_mep: S_POWER_CLONE,
        GLD_monetary_hedge: S_GOLD,
        CLS_optical_ems: S_OPTICS,
        decoy_momentum_1: S_NOISE_1,
        decoy_momentum_2: S_NOISE_2,
      },
      alpha,
      permutations: 200,
      seed: 42,
      centerScores: true,
      enableCrowdingQuarantine: true,
      crowdingCorrCap: corrCap,
    }),
  },
  {
    id: "orthogonal-alpha",
    label: "Orthogonal Alpha Pass",
    shortTag: "ORTHOGONAL PASS",
    description:
      "Tests 4 decorrelated physical chokepoint alpha sleeves alongside 1 zero-alpha noise probe; all 4 survive BH-FDR at R0=0.",
    buildPayload: (corrCap, alpha) => ({
      adjustments: {
        FIX_mep_power: 0.0282,
        GLD_monetary_hedge: 0.0279,
        CLS_optical_ems: 0.0275,
        VRT_thermal_cooling: 0.0293,
        noise_probe_alpha: 0.0003,
      },
      factorSeries: {
        FIX_mep_power: S_POWER,
        GLD_monetary_hedge: S_GOLD,
        CLS_optical_ems: S_OPTICS,
        VRT_thermal_cooling: S_THERMAL,
        noise_probe_alpha: S_NOISE_1,
      },
      alpha,
      permutations: 200,
      seed: 42,
      centerScores: true,
      enableCrowdingQuarantine: true,
      crowdingCorrCap: corrCap,
    }),
  },
];

export default function FalsificationLab({
  externalTrigger,
  onReportUpdate,
}: FalsificationLabProps) {
  const [scenarioId, setScenarioId] =
    useState<FalsificationScenarioId>("clone-quarantine");
  const [corrCap, setCorrCap] = useState<number>(0.75);
  const [alpha, setAlpha] = useState<number>(0.05);
  const [running, setRunning] = useState<boolean>(false);
  const [report, setReport] = useState<FalsificationGateReport | null>(null);
  const [latencyMs, setLatencyMs] = useState<number | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [showAllRows, setShowAllRows] = useState<boolean>(false);

  const unmountControllerRef = useRef<AbortController | null>(null);
  const requestSeqRef = useRef<number>(0);
  const onReportUpdateRef = useRef(onReportUpdate);
  onReportUpdateRef.current = onReportUpdate;

  const runScenario = useCallback(
    async (
      nextScenarioId: FalsificationScenarioId,
      nextCorrCap: number,
      nextAlpha: number,
      userInitiated: boolean,
      signal?: AbortSignal
    ) => {
      const spec =
        SCENARIOS.find((s) => s.id === nextScenarioId) ?? SCENARIOS[1];
      const reqId = ++requestSeqRef.current;
      setRunning(true);
      setErrorMsg(null);
      const startedAt = performance.now();

      try {
        const resp = await fetch(`${FRONTIER_ALPHA_BASE}/api/v1/darwin/falsify`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(spec.buildPayload(nextCorrCap, nextAlpha)),
          signal,
        });
        if (!resp.ok) {
          throw new Error(`HTTP ${resp.status}`);
        }
        const json = (await resp.json()) as {
          success?: boolean;
          data?: FalsificationGateReport;
        };
        if (reqId !== requestSeqRef.current) return;
        if (json.success && json.data) {
          setReport(json.data);
          const roundTrip = Math.max(1, Math.round(performance.now() - startedAt));
          setLatencyMs(roundTrip);
          onReportUpdateRef.current?.(json.data, userInitiated);
        } else {
          setErrorMsg(
            "Live falsification endpoint returned an unexpected payload."
          );
        }
      } catch (err) {
        if (err instanceof Error && err.name === "AbortError") {
          return;
        }
        if (reqId === requestSeqRef.current) {
          setErrorMsg(
            "Could not reach Frontier Alpha falsification endpoint. Click Run Live Gate."
          );
        }
      } finally {
        if (reqId === requestSeqRef.current) {
          setRunning(false);
        }
      }
    },
    []
  );

  // StrictMode-safe initial live run with AbortController cleanup on unmount
  useEffect(() => {
    const controller = new AbortController();
    unmountControllerRef.current = controller;
    const timer = window.setTimeout(() => {
      void runScenario("clone-quarantine", 0.75, 0.05, false, controller.signal);
    }, 0);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [runScenario]);

  // Respond to external Command Palette preset triggers
  useEffect(() => {
    if (!externalTrigger) return;
    setScenarioId(externalTrigger.scenario);
    setShowAllRows(false);
    void runScenario(
      externalTrigger.scenario,
      corrCap,
      alpha,
      true,
      unmountControllerRef.current?.signal
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [externalTrigger?.nonce]);

  const activeScenario =
    SCENARIOS.find((s) => s.id === scenarioId) ?? SCENARIOS[1];

  const handleSelectScenario = (id: FalsificationScenarioId) => {
    setScenarioId(id);
    setShowAllRows(false);
    void runScenario(
      id,
      corrCap,
      alpha,
      true,
      unmountControllerRef.current?.signal
    );
  };

  const handleManualRun = () => {
    void runScenario(
      scenarioId,
      corrCap,
      alpha,
      true,
      unmountControllerRef.current?.signal
    );
  };

  const sortedResults = report
    ? [...report.factorResults].sort((a, b) => {
        if (a.passed !== b.passed) return a.passed ? -1 : 1;
        if (
          Boolean(a.quarantinedAsCloneOf) !== Boolean(b.quarantinedAsCloneOf)
        ) {
          return a.quarantinedAsCloneOf ? -1 : 1;
        }
        return a.qValue - b.qValue;
      })
    : [];

  const visibleResults = showAllRows
    ? sortedResults
    : sortedResults.slice(0, 12);
  const pureNoiseRejectedCount = report
    ? Math.max(
        0,
        report.rejectedFactors.length - report.quarantinedCrowdedFactors.length
      )
    : 0;

  return (
    <div className="rounded-2xl border border-white/10 bg-[#10111b]/85 p-5 shadow-[0_12px_40px_rgba(0,0,0,0.4)] backdrop-blur-xl">
      {/* Header */}
      <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="font-mono text-[10px] uppercase tracking-[0.16em] text-purple-300">
            LIVE WORKBENCH // POST FRONTIER-ALPHA/API/V1/DARWIN/FALSIFY
          </div>
          <h2 className="mt-0.5 text-base font-bold text-white sm:text-lg">
            Dead-Salmon BH-FDR + Crowding R0 Falsification Lab
          </h2>
          <p className="mt-1 text-xs text-zinc-400">
            {activeScenario.description}
          </p>
        </div>

        {/* Live Verdict & R0 Reduction Badge */}
        <div className="flex flex-wrap items-center gap-2">
          {report && (
            <>
              <span
                className={`rounded-full border px-3 py-1 font-mono text-[11px] font-bold tabular-nums ${
                  report.crowdingR0Before > 0 && report.crowdingR0After === 0
                    ? "border-amber-400/50 bg-amber-500/15 text-amber-200"
                    : "border-teal-400/40 bg-teal-400/10 text-[#00f5d4]"
                }`}
              >
                R0: {report.crowdingR0Before.toFixed(2)} -&gt;{" "}
                {report.crowdingR0After.toFixed(2)}
              </span>
              <span
                className={`rounded-full border px-3 py-1 font-mono text-[11px] font-bold ${
                  report.verdict === "VERIFIED"
                    ? "border-teal-400/50 bg-teal-400/15 text-[#00f5d4]"
                    : "border-rose-400/50 bg-rose-500/15 text-rose-300"
                }`}
              >
                {report.verdict}
              </span>
            </>
          )}
          {latencyMs !== null && (
            <span className="rounded-full border border-white/10 bg-[#050508]/80 px-2.5 py-1 font-mono text-[10.5px] tabular-nums text-sky-300">
              {latencyMs}ms live
            </span>
          )}
        </div>
      </div>

      {/* 3 One-Click Scenario Buttons */}
      <div className="mb-4 grid gap-2.5 md:grid-cols-3">
        {SCENARIOS.map((sc) => {
          const isSelected = sc.id === scenarioId;
          return (
            <button
              key={sc.id}
              type="button"
              onClick={() => handleSelectScenario(sc.id)}
              className={`rounded-xl border p-3 text-left transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-400 ${
                isSelected
                  ? "border-purple-400/70 bg-purple-500/20 shadow-[0_0_20px_rgba(168,85,247,0.22)]"
                  : "border-white/10 bg-[#050508]/75 hover:border-purple-400/40 hover:bg-white/[0.04]"
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-[9.5px] font-bold text-purple-200">
                  {sc.shortTag}
                </span>
                {isSelected && (
                  <span className="font-mono text-[10px] font-semibold text-[#00f5d4]">
                    ACTIVE
                  </span>
                )}
              </div>
              <div className="mt-1.5 text-xs font-bold text-white">
                {sc.label}
              </div>
            </button>
          );
        })}
      </div>

      {/* Adjustable Threshold Controls */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-white/[0.08] bg-[#050508]/75 px-4 py-3">
        <div className="flex min-w-0 w-full flex-wrap items-center gap-3 sm:min-w-[220px] sm:flex-1">
          <label
            htmlFor="falsify-corr-cap"
            className="font-mono text-xs font-semibold tabular-nums text-zinc-200"
          >
            Crowding |r| Cap:{" "}
            <span className="text-purple-300">{corrCap.toFixed(2)}</span>
          </label>
          <input
            id="falsify-corr-cap"
            type="range"
            min={0.3}
            max={0.95}
            step={0.05}
            value={corrCap}
            onChange={(e) => setCorrCap(Number(e.target.value))}
            className="min-w-[140px] flex-1 accent-purple-500"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="font-mono text-[11px] text-zinc-400">
            BH-FDR alpha:
          </span>
          {[0.01, 0.05, 0.1].map((a) => (
            <button
              key={a}
              type="button"
              onClick={() => {
                setAlpha(a);
                void runScenario(
                  scenarioId,
                  corrCap,
                  a,
                  true,
                  unmountControllerRef.current?.signal
                );
              }}
              className={`rounded-lg border px-2 py-1 font-mono text-[11px] tabular-nums transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 ${
                alpha === a
                  ? "border-sky-400/60 bg-sky-500/20 text-sky-200"
                  : "border-white/10 bg-white/5 text-zinc-400 hover:text-white"
              }`}
            >
              {a.toFixed(2)}
            </button>
          ))}

          <button
            type="button"
            disabled={running}
            onClick={handleManualRun}
            className="ml-1 rounded-xl border border-purple-400/55 bg-gradient-to-r from-purple-600 to-violet-700 px-3.5 py-1.5 font-mono text-[11px] font-bold text-white transition hover:brightness-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-400 disabled:opacity-50"
          >
            {running ? "Running Gate..." : "Run Live Gate"}
          </button>
        </div>
      </div>

      {errorMsg && (
        <div className="mb-4 rounded-xl border border-rose-500/40 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-200">
          {errorMsg}
        </div>
      )}

      {/* Live Gate Results */}
      {report && (
        <>
          {/* Summary KPI Row */}
          <div className="mb-4 grid grid-cols-2 gap-2.5 sm:grid-cols-5">
            <div className="rounded-xl border border-white/[0.08] bg-[#050508]/75 p-3">
              <div className="text-[10px] uppercase tracking-wider text-zinc-400">
                BH-FDR Survivors
              </div>
              <div className="mt-1 font-mono text-xl font-bold tabular-nums text-[#00f5d4]">
                {report.passedFactors.length}
              </div>
            </div>
            <div className="rounded-xl border border-white/[0.08] bg-[#050508]/75 p-3">
              <div className="text-[10px] uppercase tracking-wider text-zinc-400">
                Rejected Decoys
              </div>
              <div className="mt-1 font-mono text-xl font-bold tabular-nums text-rose-300">
                {pureNoiseRejectedCount}
              </div>
            </div>
            <div className="rounded-xl border border-white/[0.08] bg-[#050508]/75 p-3">
              <div className="text-[10px] uppercase tracking-wider text-zinc-400">
                Clones Quarantined
              </div>
              <div className="mt-1 font-mono text-xl font-bold tabular-nums text-amber-300">
                {report.quarantinedCrowdedFactors.length}
              </div>
            </div>
            <div className="rounded-xl border border-white/[0.08] bg-[#050508]/75 p-3">
              <div className="text-[10px] uppercase tracking-wider text-zinc-400">
                Crowding R0
              </div>
              <div className="mt-1 font-mono text-lg font-bold tabular-nums text-purple-300">
                {report.crowdingR0Before.toFixed(2)} -&gt;{" "}
                <span className="text-[#00f5d4]">
                  {report.crowdingR0After.toFixed(2)}
                </span>
              </div>
            </div>
            <div className="rounded-xl border border-white/[0.08] bg-[#050508]/75 p-3">
              <div className="text-[10px] uppercase tracking-wider text-zinc-400">
                Dead-Salmon Decoy
              </div>
              <div className="mt-1 font-mono text-sm font-bold text-[#00f5d4]">
                {report.decoyPassed ? "LEAKED" : "0 LEAKS (BLOCKED)"}
              </div>
            </div>
          </div>

          {/* Quarantined Clones Banner */}
          {report.quarantinedCrowdedFactors.length > 0 && (
            <div className="mb-4 rounded-xl border border-amber-400/40 bg-amber-500/10 px-3.5 py-2.5 text-xs text-amber-100">
              <strong className="font-mono text-amber-300">
                CROWDING QUARANTINE TRIGGERED (R0{" "}
                {report.crowdingR0Before.toFixed(2)} -&gt;{" "}
                {report.crowdingR0After.toFixed(2)}):
              </strong>{" "}
              {report.quarantinedCrowdedFactors
                .map(
                  (q) =>
                    `${q.factor} quarantined as clone of ${q.cloneOf} (Pearson r = ${q.correlation.toFixed(4)} > ${corrCap.toFixed(2)})`
                )
                .join(" | ")}
            </div>
          )}

          {/* Factor BH-FDR q-Value Table */}
          <div className="overflow-x-auto rounded-xl border border-white/[0.08] bg-[#050508]/75">
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-white/10 font-mono text-[10px] uppercase tracking-wider text-zinc-400">
                  <th className="whitespace-nowrap px-3 py-2.5">Factor</th>
                  <th className="whitespace-nowrap px-3 py-2.5">Centered Adj</th>
                  <th className="whitespace-nowrap px-3 py-2.5">z-Score</th>
                  <th className="whitespace-nowrap px-3 py-2.5">Perm p-Val</th>
                  <th className="whitespace-nowrap px-3 py-2.5">BH-FDR q-Val</th>
                  <th className="whitespace-nowrap px-3 py-2.5">Gate Outcome</th>
                </tr>
              </thead>
              <tbody>
                {visibleResults.map((row) => {
                  const isClone = Boolean(row.quarantinedAsCloneOf);
                  return (
                    <tr
                      key={row.factor}
                      className="border-b border-white/[0.05] transition hover:bg-white/[0.02]"
                    >
                      <td className="whitespace-nowrap px-3 py-2 font-mono font-semibold text-white">
                        {row.factor}
                      </td>
                      <td className="whitespace-nowrap px-3 py-2 font-mono tabular-nums text-zinc-300">
                        {row.centeredAdjustment >= 0 ? "+" : ""}
                        {row.centeredAdjustment.toFixed(4)}
                      </td>
                      <td className="whitespace-nowrap px-3 py-2 font-mono tabular-nums text-sky-300">
                        {row.zScore >= 0 ? "+" : ""}
                        {row.zScore.toFixed(2)}
                      </td>
                      <td className="whitespace-nowrap px-3 py-2 font-mono tabular-nums text-zinc-400">
                        {row.pValue < 0.0001 ? "<0.0001" : row.pValue.toFixed(4)}
                      </td>
                      <td className="whitespace-nowrap px-3 py-2">
                        <div className="flex items-center gap-2">
                          <span
                            className={`whitespace-nowrap font-mono font-bold tabular-nums ${
                              row.qValue <= report.alpha
                                ? "text-[#00f5d4]"
                                : "text-zinc-400"
                            }`}
                          >
                            {row.qValue < 0.0001
                              ? "<0.0001"
                              : row.qValue.toFixed(4)}
                          </span>
                          <div className="hidden h-1.5 w-16 overflow-hidden rounded-full bg-white/10 sm:block">
                            <div
                              className="h-full rounded-full"
                              style={{
                                width: `${Math.max(4, Math.min(100, row.qValue * 100))}%`,
                                backgroundColor:
                                  row.qValue <= report.alpha
                                    ? "#00f5d4"
                                    : "#f43f5e",
                              }}
                            />
                          </div>
                        </div>
                      </td>
                      <td className="whitespace-nowrap px-3 py-2">
                        {row.passed ? (
                          <span className="rounded-full border border-teal-400/40 bg-teal-400/15 px-2 py-0.5 font-mono text-[10px] font-bold text-[#00f5d4]">
                            SURVIVOR
                          </span>
                        ) : isClone ? (
                          <span className="rounded-full border border-amber-400/40 bg-amber-500/15 px-2 py-0.5 font-mono text-[10px] font-bold text-amber-300">
                            QUARANTINED CLONE ({row.quarantinedAsCloneOf})
                          </span>
                        ) : (
                          <span className="rounded-full border border-rose-400/35 bg-rose-500/10 px-2 py-0.5 font-mono text-[10px] font-semibold text-rose-300">
                            REJECTED NOISE
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {sortedResults.length > 12 && (
            <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 text-xs text-zinc-400">
              <span className="font-mono text-[11px] tabular-nums">
                Showing {visibleResults.length} of {sortedResults.length} tested
                factors (permutations: {report.permutations}, seed:{" "}
                {report.seed}, drift removed:{" "}
                {report.baselineDriftRemoved.toFixed(5)})
              </span>
              <button
                type="button"
                onClick={() => setShowAllRows((prev) => !prev)}
                className="rounded-lg border border-white/15 bg-white/5 px-2.5 py-1 font-mono text-[11px] font-semibold text-purple-200 transition hover:border-purple-400/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-400"
              >
                {showAllRows
                  ? "Show Top 12"
                  : `Show All ${sortedResults.length} Factors`}
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
