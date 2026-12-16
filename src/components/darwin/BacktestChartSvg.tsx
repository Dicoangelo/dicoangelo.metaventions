"use client";

import React, { useState } from "react";
import type { BenchmarkRow } from "@/lib/darwin-harness";

export interface BacktestStrategyItem {
  id: string;
  label: string;
  shortLabel: string;
  data: BenchmarkRow;
  color: string;
  spotlight?: boolean;
}

type MetricKey = "sharpe" | "ann_return_pct" | "sortino" | "max_drawdown_pct";

interface MetricConfig {
  key: MetricKey;
  label: string;
  unit: string;
  maxScale: number;
  ticks: number[];
  lowerIsBetter?: boolean;
  format: (v: number) => string;
  subtitle: string;
}

const METRICS: MetricConfig[] = [
  {
    key: "sharpe",
    label: "Sharpe Ratio",
    unit: "",
    maxScale: 1.3,
    ticks: [0, 0.3, 0.6, 0.9, 1.2],
    format: (v) => v.toFixed(3),
    subtitle: "Risk-adjusted return per unit of annualized volatility (higher is better)",
  },
  {
    key: "ann_return_pct",
    label: "CAGR %",
    unit: "%",
    maxScale: 85,
    ticks: [0, 20, 40, 60, 80],
    format: (v) => `+${v.toFixed(2)}%`,
    subtitle: "Compound annual growth rate net of 10 bps turnover costs",
  },
  {
    key: "sortino",
    label: "Sortino",
    unit: "",
    maxScale: 1.8,
    ticks: [0, 0.4, 0.8, 1.2, 1.6],
    format: (v) => v.toFixed(3),
    subtitle: "Downside-deviation adjusted return across 489 blind OOS trading days",
  },
  {
    key: "max_drawdown_pct",
    label: "Max Drawdown %",
    unit: "%",
    maxScale: 70,
    ticks: [0, 15, 30, 45, 60],
    lowerIsBetter: true,
    format: (v) => `-${v.toFixed(2)}%`,
    subtitle: "Peak-to-trough blind OOS loss magnitude (smaller bar = stronger shield)",
  },
];

interface BacktestChartSvgProps {
  strategies: BacktestStrategyItem[];
  oosPeriod: string;
  trainPeriod: string;
  decoyLeaks: number;
  totalDecoys: number;
}

export default function BacktestChartSvg({
  strategies,
  oosPeriod,
  trainPeriod,
  decoyLeaks,
  totalDecoys,
}: BacktestChartSvgProps) {
  const [activeMetric, setActiveMetric] = useState<MetricKey>("sharpe");
  const spotlightItem =
    strategies.find((s) => s.spotlight) ?? strategies[strategies.length - 1];
  const [selectedId, setSelectedId] = useState<string>(spotlightItem.id);

  const metric = METRICS.find((m) => m.key === activeMetric) ?? METRICS[0];
  const selectedStrategy =
    strategies.find((s) => s.id === selectedId) ?? spotlightItem;
  const spyStrategy = strategies.find((s) => s.id === "spy_buy_hold");
  const spyMetricVal = spyStrategy ? spyStrategy.data[metric.key] : null;

  // SVG layout geometry
  const svgWidth = 760;
  const leftPad = 198;
  const rightPad = 84;
  const topPad = 24;
  const rowHeight = 42;
  const bottomPad = 34;
  const chartWidth = svgWidth - leftPad - rightPad;
  const svgHeight = topPad + strategies.length * rowHeight + bottomPad;

  const scaleX = (val: number) =>
    leftPad + (Math.max(0, Math.min(metric.maxScale, val)) / metric.maxScale) * chartWidth;

  return (
    <div className="rounded-2xl border border-white/10 bg-[#10111b]/85 p-5 shadow-[0_12px_40px_rgba(0,0,0,0.4)] backdrop-blur-xl">
      {/* Header + Metric Switcher */}
      <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="font-mono text-[10px] uppercase tracking-[0.16em] text-sky-300">
            BLIND WALK-FORWARD PROOF // {oosPeriod}
          </div>
          <h2 className="mt-0.5 text-base font-bold text-white sm:text-lg">
            6-Strategy Blind OOS Benchmark Comparison (Net 10 bps)
          </h2>
          <p className="mt-1 text-xs text-zinc-400">
            Train fit: {trainPeriod}. {metric.subtitle}.
          </p>
        </div>

        <div
          className="flex flex-wrap items-center gap-1.5"
          role="tablist"
          aria-label="Backtest metric selector"
        >
          {METRICS.map((m) => {
            const isActive = m.key === activeMetric;
            return (
              <button
                key={m.key}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveMetric(m.key)}
                className={`rounded-full border px-3 py-1.5 font-mono text-[11px] font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-400 ${
                  isActive
                    ? "border-purple-400/70 bg-purple-500/25 text-white shadow-[0_0_14px_rgba(168,85,247,0.3)]"
                    : "border-white/10 bg-[#050508]/70 text-zinc-300 hover:border-purple-400/40 hover:text-white"
                }`}
              >
                {m.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Darwin Spotlight Proof Banner */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-teal-400/35 bg-gradient-to-r from-teal-400/10 via-purple-500/10 to-[#050508]/80 px-4 py-2.5">
        <div className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-[#00f5d4] shadow-[0_0_10px_#00f5d4]" />
          <span className="font-mono text-xs font-bold text-[#00f5d4]">
            SPOTLIGHT: {spotlightItem.label}
          </span>
        </div>
        <div className="flex flex-wrap items-center gap-2 font-mono text-[11px]">
          <span className="rounded bg-white/10 px-2 py-0.5 text-white">
            +{spotlightItem.data.ann_return_pct}% CAGR
          </span>
          <span className="rounded bg-teal-400/15 px-2 py-0.5 font-bold text-[#00f5d4]">
            {spotlightItem.data.sharpe.toFixed(3)} Sharpe
          </span>
          <span className="rounded bg-sky-500/15 px-2 py-0.5 text-sky-300">
            -{spotlightItem.data.max_drawdown_pct}% Max DD
          </span>
          <span className="rounded bg-purple-500/20 px-2 py-0.5 text-purple-200">
            {decoyLeaks}/{totalDecoys} decoy leaks
          </span>
        </div>
      </div>

      {/* Crisp SVG Horizontal Bar + Marker Chart */}
      <div className="overflow-x-auto rounded-xl border border-white/[0.08] bg-[#050508]/80 p-3">
        <svg
          viewBox={`0 0 ${svgWidth} ${svgHeight}`}
          className="h-auto w-full min-w-[560px]"
          role="img"
          aria-label={`Blind OOS comparison chart for ${metric.label} across 6 strategies`}
        >
          <defs>
            <linearGradient id="darwinSpotlightGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#a855f7" />
              <stop offset="55%" stopColor="#38bdf8" />
              <stop offset="100%" stopColor="#00f5d4" />
            </linearGradient>
            <filter id="barSpotlightGlow" x="-10%" y="-30%" width="120%" height="160%">
              <feGaussianBlur stdDeviation="3.2" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* Vertical Gridlines + Bottom Axis Ticks */}
          {metric.ticks.map((t) => {
            const x = scaleX(t);
            return (
              <g key={t}>
                <line
                  x1={x}
                  y1={topPad - 6}
                  x2={x}
                  y2={svgHeight - bottomPad + 4}
                  stroke="rgba(255,255,255,0.07)"
                  strokeWidth="1"
                />
                <text
                  x={x}
                  y={svgHeight - 10}
                  textAnchor="middle"
                  fill="#9ca3af"
                  fontSize="10"
                  fontFamily="monospace"
                >
                  {metric.lowerIsBetter && t > 0 ? `-${t}` : t}
                  {metric.unit}
                </text>
              </g>
            );
          })}

          {/* SPY Reference Dashed Line */}
          {spyMetricVal !== null && (
            <g>
              <line
                x1={scaleX(spyMetricVal)}
                y1={topPad - 8}
                x2={scaleX(spyMetricVal)}
                y2={svgHeight - bottomPad + 4}
                stroke="#94a3b8"
                strokeWidth="1.2"
                strokeDasharray="4 3"
              />
              <text
                x={scaleX(spyMetricVal)}
                y={topPad - 12}
                textAnchor="middle"
                fill="#94a3b8"
                fontSize="9"
                fontFamily="monospace"
              >
                SPY REF
              </text>
            </g>
          )}

          {/* Strategy Rows */}
          {strategies.map((item, idx) => {
            const yCenter = topPad + idx * rowHeight + rowHeight / 2;
            const rawVal = item.data[metric.key];
            const barEnd = scaleX(rawVal);
            const barWidth = Math.max(8, barEnd - leftPad);
            const isSpotlight = Boolean(item.spotlight);
            const isSelected = item.id === selectedId;
            const barFill = isSpotlight
              ? "url(#darwinSpotlightGrad)"
              : metric.lowerIsBetter && rawVal > 40
                ? "#f43f5e"
                : item.color;

            return (
              <g
                key={item.id}
                onClick={() => setSelectedId(item.id)}
                onMouseEnter={() => setSelectedId(item.id)}
                style={{ cursor: "pointer" }}
              >
                {/* Row highlight */}
                <rect
                  x={4}
                  y={topPad + idx * rowHeight + 3}
                  width={svgWidth - 8}
                  height={rowHeight - 6}
                  rx="8"
                  fill={
                    isSpotlight
                      ? "rgba(0,245,212,0.08)"
                      : isSelected
                        ? "rgba(168,85,247,0.09)"
                        : "transparent"
                  }
                  stroke={
                    isSpotlight
                      ? "rgba(0,245,212,0.35)"
                      : isSelected
                        ? "rgba(168,85,247,0.35)"
                        : "transparent"
                  }
                  strokeWidth="1"
                />

                {/* Strategy Label */}
                <text
                  x={leftPad - 12}
                  y={yCenter + 4}
                  textAnchor="end"
                  fill={isSpotlight ? "#00f5d4" : isSelected ? "#ffffff" : "#d4d4d8"}
                  fontSize="11.5"
                  fontWeight={isSpotlight || isSelected ? "700" : "500"}
                  fontFamily="sans-serif"
                >
                  {item.label}
                </text>

                {/* Track */}
                <rect
                  x={leftPad}
                  y={yCenter - 7}
                  width={chartWidth}
                  height={14}
                  rx="7"
                  fill="rgba(255,255,255,0.05)"
                />

                {/* Value Bar */}
                <rect
                  x={leftPad}
                  y={yCenter - 7}
                  width={barWidth}
                  height={14}
                  rx="7"
                  fill={barFill}
                  filter={isSpotlight ? "url(#barSpotlightGlow)" : undefined}
                />

                {/* Endpoint Marker Diamond/Circle */}
                <circle
                  cx={barEnd}
                  cy={yCenter}
                  r={isSpotlight ? 5.5 : 4}
                  fill="#050508"
                  stroke={isSpotlight ? "#00f5d4" : barFill}
                  strokeWidth="2.2"
                />

                {/* Numeric Value Label */}
                <text
                  x={barEnd + 12}
                  y={yCenter + 4}
                  textAnchor="start"
                  fill={isSpotlight ? "#00f5d4" : "#f3f4f6"}
                  fontSize="11.5"
                  fontWeight="700"
                  fontFamily="monospace"
                >
                  {metric.format(rawVal)}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {/* Selected Strategy Detailed Proof Strip */}
      <div className="mt-3 rounded-xl border border-white/[0.08] bg-[#050508]/75 p-3">
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span
              className="h-2.5 w-2.5 rounded-full"
              style={{ backgroundColor: selectedStrategy.color }}
            />
            <span className="text-xs font-bold text-white">
              Inspecting: {selectedStrategy.label}
            </span>
          </div>
          <span className="font-mono text-[10.5px] text-zinc-400">
            Avg Equity Exposure {(selectedStrategy.data.avg_equity_exposure * 100).toFixed(0)}% |
            Turnover {selectedStrategy.data.turnover_cost_bps_ann} bps/yr
          </span>
        </div>

        <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
          <div className="rounded-lg border border-white/[0.06] bg-white/[0.02] px-2.5 py-1.5">
            <div className="text-[9.5px] uppercase text-zinc-400">CAGR</div>
            <div className="font-mono text-xs font-bold text-[#c9a227]">
              +{selectedStrategy.data.ann_return_pct}%
            </div>
          </div>
          <div className="rounded-lg border border-white/[0.06] bg-white/[0.02] px-2.5 py-1.5">
            <div className="text-[9.5px] uppercase text-zinc-400">Total Ret</div>
            <div className="font-mono text-xs font-bold text-white">
              +{selectedStrategy.data.total_return_pct}%
            </div>
          </div>
          <div className="rounded-lg border border-white/[0.06] bg-white/[0.02] px-2.5 py-1.5">
            <div className="text-[9.5px] uppercase text-zinc-400">Sharpe</div>
            <div className="font-mono text-xs font-bold text-[#00f5d4]">
              {selectedStrategy.data.sharpe.toFixed(3)}
            </div>
          </div>
          <div className="rounded-lg border border-white/[0.06] bg-white/[0.02] px-2.5 py-1.5">
            <div className="text-[9.5px] uppercase text-zinc-400">Sortino</div>
            <div className="font-mono text-xs font-bold text-purple-300">
              {selectedStrategy.data.sortino.toFixed(3)}
            </div>
          </div>
          <div className="rounded-lg border border-white/[0.06] bg-white/[0.02] px-2.5 py-1.5">
            <div className="text-[9.5px] uppercase text-zinc-400">Calmar</div>
            <div className="font-mono text-xs font-bold text-sky-300">
              {selectedStrategy.data.calmar.toFixed(3)}
            </div>
          </div>
          <div className="rounded-lg border border-white/[0.06] bg-white/[0.02] px-2.5 py-1.5">
            <div className="text-[9.5px] uppercase text-zinc-400">Max DD</div>
            <div
              className={`font-mono text-xs font-bold ${
                selectedStrategy.data.max_drawdown_pct > 40 ? "text-rose-400" : "text-amber-300"
              }`}
            >
              -{selectedStrategy.data.max_drawdown_pct}%
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
