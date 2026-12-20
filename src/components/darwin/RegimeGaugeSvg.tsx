"use client";

import React, { useState } from "react";
import type { RegimeStatus } from "./types";

interface RegimeGaugeSvgProps {
  harVolPct: number;
  burstinessBn: number;
  shockDensity21d: number;
  regimeStatus: string;
  grossEquityScale: number;
  defensiveReserveScale: number;
  q90Spy: number;
  q90Vix: number;
  volTargetPct: number;
  bnTrigger: number;
  goldShareOfHedge: number;
  tbillShareOfHedge: number;
  effectiveBetsDarwin: number;
  effectiveBetsCore5: number;
  crowdingR0: number;
}

const REGIME_SPECS: Array<{
  id: RegimeStatus;
  label: string;
  shortLabel: string;
  color: string;
  badgeClass: string;
  targetExposure: string;
  rule: string;
}> = [
  {
    id: "CALM_FULL",
    label: "CALM_FULL",
    shortLabel: "Calm Full",
    color: "#00f5d4",
    badgeClass: "border-teal-400/45 bg-teal-400/15 text-[#00f5d4]",
    targetExposure: "100% Gross Equity",
    rule: "HAR-RV below target band and B_n <= +0.16. Full Chokepoint Barbell deployed with zero defensive haircut.",
  },
  {
    id: "ELEVATED_WATCH",
    label: "ELEVATED_WATCH",
    shortLabel: "Elevated Watch",
    color: "#38bdf8",
    badgeClass: "border-sky-400/45 bg-sky-500/15 text-sky-300",
    targetExposure: "75% - 95% Equity",
    rule: "Realized volatility trending above target band while shock clustering remains moderate. Mild vol-targeting trim.",
  },
  {
    id: "DEFENSIVE_HAIRCUT",
    label: "DEFENSIVE_HAIRCUT",
    shortLabel: "Defensive Haircut",
    color: "#f59e0b",
    badgeClass: "border-amber-400/45 bg-amber-500/15 text-amber-300",
    targetExposure: "55% - 70% Equity",
    rule: "HAR-RV elevated AND Kim-Jo B_n > +0.16 shock clustering active. Applies 15% regime haircut into GLD (71.6%) + SHY (28.4%).",
  },
  {
    id: "CRASH_PROTECT",
    label: "CRASH_PROTECT",
    shortLabel: "Crash Protect",
    color: "#f43f5e",
    badgeClass: "border-rose-400/45 bg-rose-500/15 text-rose-300",
    targetExposure: "35% Floor Equity",
    rule: "Tail shock cascade detected across SPY and VIX. Caps gross equity at 35% floor and rotates 65% into sovereign Gold + T-Bills.",
  },
];

function polarToCartesian(cx: number, cy: number, r: number, angleDeg: number) {
  const rad = (angleDeg * Math.PI) / 180;
  return {
    x: cx + r * Math.cos(rad),
    y: cy + r * Math.sin(rad),
  };
}

function describeArc(
  cx: number,
  cy: number,
  r: number,
  startAngleDeg: number,
  endAngleDeg: number
) {
  const start = polarToCartesian(cx, cy, r, startAngleDeg);
  const end = polarToCartesian(cx, cy, r, endAngleDeg);
  const largeArcFlag = Math.abs(endAngleDeg - startAngleDeg) > 180 ? 1 : 0;
  const sweepFlag = endAngleDeg >= startAngleDeg ? 1 : 0;
  return `M ${start.x.toFixed(2)} ${start.y.toFixed(2)} A ${r} ${r} 0 ${largeArcFlag} ${sweepFlag} ${end.x.toFixed(2)} ${end.y.toFixed(2)}`;
}

export default function RegimeGaugeSvg({
  harVolPct,
  burstinessBn,
  shockDensity21d,
  regimeStatus,
  grossEquityScale,
  defensiveReserveScale,
  q90Spy,
  q90Vix,
  volTargetPct,
  bnTrigger,
  goldShareOfHedge,
  tbillShareOfHedge,
  effectiveBetsDarwin,
  effectiveBetsCore5,
  crowdingR0,
}: RegimeGaugeSvgProps) {
  const [inspectedRegime, setInspectedRegime] = useState<RegimeStatus | null>(null);

  const normalizedLiveStatus = REGIME_SPECS.some((s) => s.id === regimeStatus)
    ? (regimeStatus as RegimeStatus)
    : "DEFENSIVE_HAIRCUT";
  const displayRegime = inspectedRegime ?? normalizedLiveStatus;
  const activeSpec =
    REGIME_SPECS.find((s) => s.id === displayRegime) ?? REGIME_SPECS[2];

  // Left Gauge: HAR-RV Annualized Vol (0% to 50%) mapped across 180deg (-180 to 0)
  const volMax = 50;
  const clampedVol = Math.max(0, Math.min(volMax, harVolPct));
  const volAngle = -180 + (clampedVol / volMax) * 180;

  // Annualized q90 shock threshold from daily q90 SPY |r|
  const q90AnnualizedPct = Math.min(volMax, Math.max(8, q90Spy * Math.sqrt(252) * 100));
  const q90Angle = -180 + (q90AnnualizedPct / volMax) * 180;
  const targetAngle = -180 + (Math.min(volMax, volTargetPct) / volMax) * 180;

  // Right Gauge: Kim-Jo Burstiness B_n (-1.0 to +1.0) mapped across 180deg (-180 to 0)
  const clampedBn = Math.max(-1, Math.min(1, burstinessBn));
  const bnAngle = -180 + ((clampedBn + 1) / 2) * 180;
  const bnTriggerAngle = -180 + ((bnTrigger + 1) / 2) * 180;

  const cx = 130;
  const cy = 122;
  const radius = 88;

  const q90Inner = polarToCartesian(cx, cy, radius - 14, q90Angle);
  const q90Outer = polarToCartesian(cx, cy, radius + 12, q90Angle);
  const q90LabelPos = polarToCartesian(cx, cy, radius + 24, q90Angle);

  const targetInner = polarToCartesian(cx, cy, radius - 10, targetAngle);
  const targetOuter = polarToCartesian(cx, cy, radius + 8, targetAngle);

  const bnTrigInner = polarToCartesian(cx, cy, radius - 14, bnTriggerAngle);
  const bnTrigOuter = polarToCartesian(cx, cy, radius + 12, bnTriggerAngle);
  const bnTrigLabelPos = polarToCartesian(cx, cy, radius + 24, bnTriggerAngle);

  const volNeedleTip = polarToCartesian(cx, cy, radius - 16, volAngle);
  const bnNeedleTip = polarToCartesian(cx, cy, radius - 16, bnAngle);

  const eqPct = Math.round(grossEquityScale * 1000) / 10;
  const goldPct = Math.round(defensiveReserveScale * goldShareOfHedge * 1000) / 10;
  const tbillPct = Math.round(defensiveReserveScale * tbillShareOfHedge * 1000) / 10;

  const betsGainPct = Math.round(
    ((effectiveBetsDarwin - effectiveBetsCore5) / Math.max(0.1, effectiveBetsCore5)) * 100
  );

  return (
    <div className="rounded-2xl border border-white/10 bg-[#10111b]/85 p-5 shadow-[0_12px_40px_rgba(0,0,0,0.4)] backdrop-blur-xl">
      {/* Header */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="font-mono text-[10px] uppercase tracking-[0.16em] text-purple-300">
            ANOMALY MATRIX // PHASE 2B DUAL-METER
          </div>
          <h2 className="mt-0.5 text-base font-bold text-white sm:text-lg">
            Volatility-Burstiness Regime Engine
          </h2>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-full border border-white/10 bg-[#050508]/80 px-2.5 py-1 font-mono text-[10.5px] text-zinc-300">
            R0 = <strong className="text-[#00f5d4]">{crowdingR0}</strong>
          </span>
          <span
            className={`rounded-full border px-3 py-1 font-mono text-[11px] font-bold ${
              REGIME_SPECS.find((s) => s.id === normalizedLiveStatus)?.badgeClass ??
              "border-amber-400/40 bg-amber-500/15 text-amber-300"
            }`}
          >
            LIVE: {normalizedLiveStatus}
          </span>
        </div>
      </div>

      {/* Dual Radial SVG Gauges */}
      <div className="grid gap-4 md:grid-cols-2">
        {/* Left Gauge: HAR-RV Annualized Volatility */}
        <div className="rounded-xl border border-white/[0.08] bg-[#050508]/80 p-3.5">
          <div className="mb-1 flex items-center justify-between">
            <span className="font-mono text-[10.5px] font-semibold uppercase tracking-wider text-sky-300">
              HAR-RV Annualized Vol
            </span>
            <span className="font-mono text-[10px] text-zinc-400">
              q90 shock: {q90AnnualizedPct.toFixed(1)}%
            </span>
          </div>

          <svg
            viewBox="0 0 260 156"
            className="mx-auto w-full max-w-[300px]"
            role="img"
            aria-label={`HAR-RV annualized volatility gauge at ${harVolPct.toFixed(2)} percent versus q90 shock line at ${q90AnnualizedPct.toFixed(1)} percent`}
          >
            <defs>
              <linearGradient id="harVolGrad" x1="0%" y1="100%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#00f5d4" />
                <stop offset="40%" stopColor="#38bdf8" />
                <stop offset="70%" stopColor="#f59e0b" />
                <stop offset="100%" stopColor="#f43f5e" />
              </linearGradient>
              <filter id="volGlow" x="-20%" y="-20%" width="140%" height="140%">
                <feGaussianBlur stdDeviation="3" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>

            {/* Outer brushed titanium bezel */}
            <path
              d={describeArc(cx, cy, radius + 10, -180, 0)}
              fill="none"
              stroke="rgba(255,255,255,0.08)"
              strokeWidth="1.5"
            />
            {/* Background track */}
            <path
              d={describeArc(cx, cy, radius, -180, 0)}
              fill="none"
              stroke="rgba(255,255,255,0.09)"
              strokeWidth="12"
              strokeLinecap="round"
            />
            {/* Active value arc */}
            <path
              d={describeArc(cx, cy, radius, -180, Math.max(-178, volAngle))}
              fill="none"
              stroke="url(#harVolGrad)"
              strokeWidth="12"
              strokeLinecap="round"
              filter="url(#volGlow)"
            />

            {/* Vol target subtle tick */}
            <line
              x1={targetInner.x}
              y1={targetInner.y}
              x2={targetOuter.x}
              y2={targetOuter.y}
              stroke="#a855f7"
              strokeWidth="2"
              strokeLinecap="round"
            />

            {/* q90 Shock Threshold Line */}
            <line
              x1={q90Inner.x}
              y1={q90Inner.y}
              x2={q90Outer.x}
              y2={q90Outer.y}
              stroke="#f59e0b"
              strokeWidth="2.2"
              strokeDasharray="3 2"
            />
            <text
              x={q90LabelPos.x}
              y={q90LabelPos.y + 3}
              textAnchor="middle"
              fill="#fbbf24"
              fontSize="8.5"
              fontFamily="monospace"
              fontWeight="700"
            >
              q90
            </text>

            {/* Scale ticks 0%, 25%, 50% */}
            {[
              { pct: 0, label: "0%" },
              { pct: 25, label: "25%" },
              { pct: 50, label: "50%" },
            ].map((tick) => {
              const ang = -180 + (tick.pct / volMax) * 180;
              const p = polarToCartesian(cx, cy, radius - 22, ang);
              return (
                <text
                  key={tick.label}
                  x={p.x}
                  y={p.y + 3}
                  textAnchor="middle"
                  fill="#9ca3af"
                  fontSize="8.5"
                  fontFamily="monospace"
                >
                  {tick.label}
                </text>
              );
            })}

            {/* Regime Needle */}
            <line
              x1={cx}
              y1={cy}
              x2={volNeedleTip.x}
              y2={volNeedleTip.y}
              stroke="#f3f4f6"
              strokeWidth="2.6"
              strokeLinecap="round"
            />
            <circle cx={cx} cy={cy} r="6" fill="#10111b" stroke="#38bdf8" strokeWidth="2.5" />

            {/* Digital Readout */}
            <text
              x={cx}
              y={cy + 24}
              textAnchor="middle"
              fill="#38bdf8"
              fontSize="20"
              fontWeight="800"
              fontFamily="monospace"
            >
              {harVolPct.toFixed(2)}%
            </text>
            <text
              x={cx}
              y={cy + 34}
              textAnchor="middle"
              fill="#9ca3af"
              fontSize="8.5"
              fontFamily="monospace"
            >
              TARGET {volTargetPct.toFixed(0)}% | SPY q90 {q90Spy.toFixed(4)}
            </text>
          </svg>
        </div>

        {/* Right Gauge: Kim-Jo Burstiness B_n (-1 to +1) */}
        <div className="rounded-xl border border-white/[0.08] bg-[#050508]/80 p-3.5">
          <div className="mb-1 flex items-center justify-between">
            <span className="font-mono text-[10.5px] font-semibold uppercase tracking-wider text-purple-300">
              Kim-Jo Burstiness B_n
            </span>
            <span className="font-mono text-[10px] text-zinc-400">
              Trigger: +{bnTrigger.toFixed(3)}
            </span>
          </div>

          <svg
            viewBox="0 0 260 156"
            className="mx-auto w-full max-w-[300px]"
            role="img"
            aria-label={`Kim-Jo burstiness index B_n gauge at ${burstinessBn.toFixed(4)} from minus one to plus one`}
          >
            <defs>
              <linearGradient id="bnGrad" x1="0%" y1="100%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#38bdf8" />
                <stop offset="50%" stopColor="#a855f7" />
                <stop offset="78%" stopColor="#f59e0b" />
                <stop offset="100%" stopColor="#f43f5e" />
              </linearGradient>
              <filter id="bnGlow" x="-20%" y="-20%" width="140%" height="140%">
                <feGaussianBlur stdDeviation="3" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>

            {/* Outer bezel */}
            <path
              d={describeArc(cx, cy, radius + 10, -180, 0)}
              fill="none"
              stroke="rgba(255,255,255,0.08)"
              strokeWidth="1.5"
            />
            {/* Background track */}
            <path
              d={describeArc(cx, cy, radius, -180, 0)}
              fill="none"
              stroke="rgba(255,255,255,0.09)"
              strokeWidth="12"
              strokeLinecap="round"
            />
            {/* Active arc from -1 to current B_n */}
            <path
              d={describeArc(cx, cy, radius, -180, Math.max(-178, bnAngle))}
              fill="none"
              stroke="url(#bnGrad)"
              strokeWidth="12"
              strokeLinecap="round"
              filter="url(#bnGlow)"
            />

            {/* Trigger Line */}
            <line
              x1={bnTrigInner.x}
              y1={bnTrigInner.y}
              x2={bnTrigOuter.x}
              y2={bnTrigOuter.y}
              stroke="#c084fc"
              strokeWidth="2.2"
              strokeDasharray="3 2"
            />
            <text
              x={bnTrigLabelPos.x + 6}
              y={bnTrigLabelPos.y + 3}
              textAnchor="middle"
              fill="#d8b4fe"
              fontSize="8.5"
              fontFamily="monospace"
              fontWeight="700"
            >
              +{bnTrigger.toFixed(2)}
            </text>

            {/* Scale ticks -1, 0, +1 */}
            {[
              { val: -1, label: "-1.0" },
              { val: 0, label: "0.0" },
              { val: 1, label: "+1.0" },
            ].map((tick) => {
              const ang = -180 + ((tick.val + 1) / 2) * 180;
              const p = polarToCartesian(cx, cy, radius - 22, ang);
              return (
                <text
                  key={tick.label}
                  x={p.x}
                  y={p.y + 3}
                  textAnchor="middle"
                  fill="#9ca3af"
                  fontSize="8.5"
                  fontFamily="monospace"
                >
                  {tick.label}
                </text>
              );
            })}

            {/* Burstiness Needle */}
            <line
              x1={cx}
              y1={cy}
              x2={bnNeedleTip.x}
              y2={bnNeedleTip.y}
              stroke="#f3f4f6"
              strokeWidth="2.6"
              strokeLinecap="round"
            />
            <circle cx={cx} cy={cy} r="6" fill="#10111b" stroke="#a855f7" strokeWidth="2.5" />

            {/* Digital Readout */}
            <text
              x={cx}
              y={cy + 24}
              textAnchor="middle"
              fill="#c084fc"
              fontSize="20"
              fontWeight="800"
              fontFamily="monospace"
            >
              {burstinessBn >= 0 ? "+" : ""}
              {burstinessBn.toFixed(4)}
            </text>
            <text
              x={cx}
              y={cy + 34}
              textAnchor="middle"
              fill="#9ca3af"
              fontSize="8.5"
              fontFamily="monospace"
            >
              21D SHOCKS {(shockDensity21d * 100).toFixed(1)}% | VIX q90 {q90Vix.toFixed(3)}
            </text>
          </svg>
        </div>
      </div>

      {/* Interactive 4-State Regime Rail */}
      <div className="mt-4">
        <div className="mb-1.5 flex items-center justify-between text-[10.5px]">
          <span className="font-mono uppercase tracking-wider text-zinc-400">
            Regime State Machine (Click any state to inspect scaling rule)
          </span>
          {inspectedRegime && inspectedRegime !== normalizedLiveStatus && (
            <button
              type="button"
              onClick={() => setInspectedRegime(null)}
              className="font-mono text-[10px] text-purple-300 underline hover:text-purple-200"
            >
              Return to Live ({normalizedLiveStatus})
            </button>
          )}
        </div>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {REGIME_SPECS.map((spec) => {
            const isLive = spec.id === normalizedLiveStatus;
            const isSelected = spec.id === displayRegime;
            return (
              <button
                key={spec.id}
                type="button"
                onClick={() =>
                  setInspectedRegime(spec.id === normalizedLiveStatus ? null : spec.id)
                }
                className={`rounded-xl border px-2.5 py-2 text-left transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-400 ${
                  isSelected
                    ? "border-purple-400/60 bg-purple-500/15 shadow-[0_0_16px_rgba(168,85,247,0.2)]"
                    : "border-white/10 bg-[#050508]/65 hover:border-white/25"
                }`}
              >
                <div className="flex items-center justify-between gap-1">
                  <span
                    className="h-2 w-2 rounded-full"
                    style={{ backgroundColor: spec.color }}
                  />
                  {isLive && (
                    <span className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-[9px] font-bold text-[#00f5d4]">
                      LIVE
                    </span>
                  )}
                </div>
                <div className="mt-1 font-mono text-[10.5px] font-bold text-white">
                  {spec.label}
                </div>
                <div className="text-[10px] text-zinc-400">{spec.targetExposure}</div>
              </button>
            );
          })}
        </div>
        <div className="mt-2 rounded-xl border border-white/[0.07] bg-[#050508]/60 px-3 py-2 text-xs text-zinc-300">
          <span className="font-mono font-bold" style={{ color: activeSpec.color }}>
            {activeSpec.label}:
          </span>{" "}
          {activeSpec.rule}
        </div>
      </div>

      {/* Bottom Split: Effective Independent Bets + Live Target Gross Equity Exposure Bar */}
      <div className="mt-4 grid gap-4 md:grid-cols-2">
        {/* Effective Independent Bets Comparison */}
        <div className="rounded-xl border border-white/[0.08] bg-[#050508]/75 p-3.5">
          <div className="mb-2 flex items-center justify-between">
            <span className="font-mono text-[10.5px] uppercase tracking-wider text-zinc-300">
              Effective Independent Bets (N_eff)
            </span>
            <span className="rounded-full border border-purple-400/35 bg-purple-500/15 px-2 py-0.5 font-mono text-[10px] font-bold text-purple-200">
              +{betsGainPct}% diversification
            </span>
          </div>

          <div className="space-y-2.5">
            <div>
              <div className="mb-1 flex justify-between text-xs">
                <span className="font-semibold text-white">BoundaryCore R0=0 Live Portfolio</span>
                <span className="font-mono font-bold text-[#00f5d4]">
                  {effectiveBetsDarwin.toFixed(2)} bets
                </span>
              </div>
              <div className="h-2.5 overflow-hidden rounded-full bg-white/10">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-purple-500 via-sky-400 to-[#00f5d4]"
                  style={{ width: `${Math.min(100, (effectiveBetsDarwin / 3.5) * 100)}%` }}
                />
              </div>
            </div>

            <div>
              <div className="mb-1 flex justify-between text-xs">
                <span className="text-zinc-400">Core-5 Vertical Stack (Uncorrected)</span>
                <span className="font-mono font-semibold text-rose-300">
                  {effectiveBetsCore5.toFixed(2)} bets
                </span>
              </div>
              <div className="h-2.5 overflow-hidden rounded-full bg-white/10">
                <div
                  className="h-full rounded-full bg-rose-500/80"
                  style={{ width: `${Math.min(100, (effectiveBetsCore5 / 3.5) * 100)}%` }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Live Target Gross Equity Exposure Bar */}
        <div className="rounded-xl border border-white/[0.08] bg-[#050508]/75 p-3.5">
          <div className="mb-2 flex items-center justify-between">
            <span className="font-mono text-[10.5px] uppercase tracking-wider text-zinc-300">
              Live Target Gross Exposure Split
            </span>
            <span className="font-mono text-[11px] font-bold text-[#00f5d4]">
              {eqPct.toFixed(1)}% Equity / {(100 - eqPct).toFixed(1)}% Shield
            </span>
          </div>

          <div
            className="flex h-4 w-full overflow-hidden rounded-full border border-white/10 bg-white/5"
            role="img"
            aria-label={`Target exposure ${eqPct.toFixed(1)} percent gross equity, ${goldPct.toFixed(1)} percent gold reserve, ${tbillPct.toFixed(1)} percent Treasury bills`}
          >
            <div
              className="h-full bg-gradient-to-r from-purple-600 to-sky-400 transition-all duration-500"
              style={{ width: `${eqPct}%` }}
              title={`Gross Equity: ${eqPct.toFixed(1)}%`}
            />
            <div
              className="h-full bg-[#c9a227] transition-all duration-500"
              style={{ width: `${goldPct}%` }}
              title={`Defensive Gold (GLD): ${goldPct.toFixed(1)}%`}
            />
            <div
              className="h-full bg-[#00f5d4] transition-all duration-500"
              style={{ width: `${tbillPct}%` }}
              title={`1-3Y T-Bills (SHY): ${tbillPct.toFixed(1)}%`}
            />
          </div>

          <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 font-mono text-[10.5px] text-zinc-300">
            <span className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-purple-400" />
              Equity {eqPct.toFixed(1)}%
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-[#c9a227]" />
              GLD Reserve {goldPct.toFixed(1)}%
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-[#00f5d4]" />
              SHY Cash {tbillPct.toFixed(1)}%
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
