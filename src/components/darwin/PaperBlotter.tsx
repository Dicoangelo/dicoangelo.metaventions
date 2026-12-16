"use client";

import React, { useEffect, useMemo, useState } from "react";
import type { AllocatedHolding } from "@/lib/darwin-harness";
import {
  TIER_STYLES,
  type LiveFrontierHolding,
  type ToastTone,
} from "./types";

interface PaperBlotterProps {
  capital: number;
  onChangeCapital: (next: number) => void;
  holdings: AllocatedHolding[];
  liveHoldingMap: Map<string, LiveFrontierHolding>;
  asOfDate: string;
  regimeStatus: string;
  grossEquityScale: number;
  defensiveReserveScale: number;
  goldShareOfHedge: number;
  tbillShareOfHedge: number;
  crowdingR0: number;
  isLiveConnected: boolean;
  onNotifyToast: (title: string, detail?: string, tone?: ToastTone) => void;
  onCopyJsonRef?: React.MutableRefObject<(() => void) | null>;
}

type SleeveFilter = "all" | "core" | "defensive";
type SortField = "ticker" | "weight" | "notionalUsd" | "estShares";
type SortDir = "asc" | "desc";

const CAPITAL_PRESETS = [25000, 50000, 100000, 250000, 500000];

function classifySleeve(
  ticker: string,
  tier: string
): "Core Chokepoint" | "Defensives/Cash" {
  if (
    ticker === "SHY" ||
    ticker === "GLD" ||
    tier === "DEFENSIVE_CASH" ||
    tier === "MACRO_HEDGE"
  ) {
    return "Defensives/Cash";
  }
  return "Core Chokepoint";
}

function normalizeDisplayTier(ticker: string, tier: string): string {
  if (ticker === "SHY") return "DEFENSIVE_CASH";
  return tier;
}

export default function PaperBlotter({
  capital,
  onChangeCapital,
  holdings,
  liveHoldingMap,
  asOfDate,
  regimeStatus,
  grossEquityScale,
  defensiveReserveScale,
  goldShareOfHedge,
  tbillShareOfHedge,
  crowdingR0,
  isLiveConnected,
  onNotifyToast,
  onCopyJsonRef,
}: PaperBlotterProps) {
  const [customText, setCustomText] = useState<string>(String(capital));
  const [sleeveFilter, setSleeveFilter] = useState<SleeveFilter>("all");
  const [sortField, setSortField] = useState<SortField>("weight");
  const [sortDir, setSortDir] = useState<SortDir>("desc");
  const [copiedJson, setCopiedJson] = useState<boolean>(false);
  const [exportedCsv, setExportedCsv] = useState<boolean>(false);

  // Sync custom input display when capital updates externally (URL hydration / Cmd+K)
  useEffect(() => {
    setCustomText(String(capital));
  }, [capital]);

  const rows = useMemo(() => {
    return holdings.map((h) => {
      const liveRow = liveHoldingMap.get(h.ticker);
      const effWeight = liveRow?.regimeAdjustedWeight ?? h.regime_adjusted_weight;
      const spotPrice = liveRow?.lastPrice ?? h.last_price;
      const displayTier = normalizeDisplayTier(h.ticker, liveRow?.tier ?? h.tier);
      const sleeve = classifySleeve(h.ticker, displayTier);
      const notionalUsd = Math.round(capital * effWeight);
      const estShares =
        spotPrice && spotPrice > 0
          ? Number((notionalUsd / spotPrice).toFixed(2))
          : null;

      return {
        ticker: h.ticker,
        sleeve,
        tier: displayTier,
        theme: h.theme,
        cadence: h.cadence,
        baseWeight: h.base_sleeve_weight,
        weight: effWeight,
        spotPrice,
        notionalUsd,
        estShares,
        dryRun: true as const,
      };
    });
  }, [holdings, liveHoldingMap, capital]);

  const totals = useMemo(() => {
    let coreWeight = 0;
    let coreUsd = 0;
    let coreCount = 0;
    let defWeight = 0;
    let defUsd = 0;
    let defCount = 0;
    for (const r of rows) {
      if (r.sleeve === "Core Chokepoint") {
        coreWeight += r.weight;
        coreUsd += r.notionalUsd;
        coreCount++;
      } else {
        defWeight += r.weight;
        defUsd += r.notionalUsd;
        defCount++;
      }
    }
    return {
      coreWeight,
      coreUsd,
      coreCount,
      defWeight,
      defUsd,
      defCount,
      totalWeight: coreWeight + defWeight,
      totalUsd: coreUsd + defUsd,
    };
  }, [rows]);

  // Phase 2B Protection Delta vs unmanaged 100% equity allocation
  const protectionDelta = useMemo(() => {
    const shiftedUsd = Math.round(capital * defensiveReserveScale);
    const extraGoldUsd = Math.round(shiftedUsd * goldShareOfHedge);
    const shyReserveUsd = Math.round(shiftedUsd * tbillShareOfHedge);
    const managedEquityUsd = Math.max(0, capital - shiftedUsd);
    return {
      shiftedUsd,
      extraGoldUsd,
      shyReserveUsd,
      managedEquityUsd,
      shiftedPct: Number((defensiveReserveScale * 100).toFixed(1)),
      equityPct: Number((grossEquityScale * 100).toFixed(1)),
    };
  }, [capital, defensiveReserveScale, goldShareOfHedge, grossEquityScale, tbillShareOfHedge]);

  const displayedRows = useMemo(() => {
    const filtered = rows.filter((r) => {
      if (sleeveFilter === "core") return r.sleeve === "Core Chokepoint";
      if (sleeveFilter === "defensive") return r.sleeve === "Defensives/Cash";
      return true;
    });

    const sorted = [...filtered].sort((a, b) => {
      let diff = 0;
      if (sortField === "ticker") {
        diff = a.ticker.localeCompare(b.ticker);
      } else if (sortField === "weight") {
        diff = a.weight - b.weight;
      } else if (sortField === "notionalUsd") {
        diff = a.notionalUsd - b.notionalUsd;
      } else {
        diff = (a.estShares ?? -1) - (b.estShares ?? -1);
      }
      return sortDir === "asc" ? diff : -diff;
    });

    return sorted;
  }, [rows, sleeveFilter, sortDir, sortField]);

  const toggleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDir((prev) => (prev === "desc" ? "asc" : "desc"));
    } else {
      setSortField(field);
      setSortDir(field === "ticker" ? "asc" : "desc");
    }
  };

  const applyCapital = (nextVal: number) => {
    const safe = Math.max(1000, Math.min(100_000_000, Math.round(nextVal)));
    onChangeCapital(safe);
    setCustomText(String(safe));
  };

  const handleCustomInputChange = (raw: string) => {
    const digitsOnly = raw.replace(/[^0-9]/g, "");
    setCustomText(digitsOnly);
    const parsed = Number(digitsOnly);
    if (Number.isFinite(parsed) && parsed >= 1000 && parsed <= 100_000_000) {
      onChangeCapital(Math.round(parsed));
    }
  };

  const handleCustomBlur = () => {
    const parsed = Number(customText);
    if (!Number.isFinite(parsed) || parsed < 1000) {
      applyCapital(1000);
    } else if (parsed > 100_000_000) {
      applyCapital(100_000_000);
    } else {
      applyCapital(parsed);
    }
  };

  const handleCopyJson = async () => {
    const payload = {
      engine: "darwin-immune-chokepoint-v3",
      asOfDate,
      priceSource: isLiveConnected ? "frontier-alpha-live" : "ssr-verified-snapshot",
      regimeStatus,
      crowdingR0,
      grossEquityScale,
      defensiveReserveScale,
      capitalUsd: capital,
      phase2bProtectionDeltaUsd: protectionDelta.shiftedUsd,
      dryRun: true,
      notice:
        "Dry-run paper rebalance preview only. Never submits live brokerage orders.",
      orders: rows.map((r) => ({
        symbol: r.ticker,
        side: "buy",
        sleeve: r.sleeve,
        tier: r.tier,
        targetWeight: Number(r.weight.toFixed(4)),
        notionalUsd: r.notionalUsd,
        spotPriceUsd: r.spotPrice,
        estShares: r.estShares,
        cadence: r.cadence,
        dryRun: true,
      })),
    };
    const payloadStr = JSON.stringify(payload, null, 2);
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(payloadStr);
      } else {
        const ta = document.createElement("textarea");
        ta.value = payloadStr;
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        document.execCommand("copy");
        document.body.removeChild(ta);
      }
      setCopiedJson(true);
      onNotifyToast(
        "Copied Dry-Run JSON",
        `${rows.length} orders sized for $${capital.toLocaleString()} (dryRun: true)`,
        "success"
      );
      window.setTimeout(() => setCopiedJson(false), 2200);
    } catch {
      setCopiedJson(false);
    }
  };

  useEffect(() => {
    if (onCopyJsonRef) {
      onCopyJsonRef.current = () => {
        void handleCopyJson();
      };
    }
  });

  const handleExportCsv = () => {
    const header = [
      "ticker",
      "sleeve",
      "tier",
      "weight_pct",
      "notional_usd",
      "spot_price_usd",
      "est_shares",
      "cadence",
      "as_of_date",
      "dry_run",
    ];
    const csvLines = [
      header.join(","),
      ...rows.map((r) =>
        [
          r.ticker,
          `"${r.sleeve}"`,
          r.tier,
          (r.weight * 100).toFixed(2),
          r.notionalUsd,
          r.spotPrice !== null ? r.spotPrice.toFixed(2) : "",
          r.estShares !== null ? r.estShares.toFixed(2) : "",
          r.cadence,
          asOfDate,
          "true",
        ].join(",")
      ),
    ];
    const blob = new Blob([csvLines.join("\n")], {
      type: "text/csv;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute(
      "download",
      `darwin-paper-rebalance-${asOfDate}-${capital}.csv`
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    setExportedCsv(true);
    onNotifyToast(
      "Exported Paper Blotter CSV",
      `darwin-paper-rebalance-${asOfDate}-${capital}.csv (dryRun: true)`,
      "info"
    );
    window.setTimeout(() => setExportedCsv(false), 2200);
  };

  const renderSortIcon = (field: SortField) => {
    if (sortField !== field) {
      return <span className="ml-1 text-zinc-600">↕</span>;
    }
    return (
      <span className="ml-1 text-purple-300">
        {sortDir === "asc" ? "↑" : "↓"}
      </span>
    );
  };

  return (
    <div className="rounded-2xl border border-white/10 bg-[#10111b]/85 p-5 shadow-[0_12px_40px_rgba(0,0,0,0.4)] backdrop-blur-xl">
      {/* Header + Export Actions */}
      <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#c9a227]">
            CHOKEPOINT BARBELL // DRY-RUN PAPER BLOTTER
          </div>
          <h2 className="mt-0.5 text-base font-bold text-white sm:text-lg">
            Regime-Adjusted Paper Rebalance Sizing ({rows.length} Positions)
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-full border border-teal-400/40 bg-teal-400/10 px-2.5 py-1 font-mono text-[10.5px] font-bold text-[#00f5d4]">
            dryRun: true
          </span>
          <button
            type="button"
            onClick={() => void handleCopyJson()}
            className="rounded-xl border border-purple-400/45 bg-purple-500/20 px-3 py-1.5 font-mono text-[11px] font-semibold text-purple-100 transition hover:border-purple-300/70 hover:bg-purple-500/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-400"
          >
            {copiedJson ? "Copied Rebalance JSON" : "Copy Rebalance JSON"}
          </button>
          <button
            type="button"
            onClick={handleExportCsv}
            className="rounded-xl border border-sky-400/40 bg-sky-500/15 px-3 py-1.5 font-mono text-[11px] font-semibold text-sky-200 transition hover:border-sky-300/70 hover:bg-sky-500/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
          >
            {exportedCsv ? "CSV Exported" : "Export CSV"}
          </button>
        </div>
      </div>

      {/* Dry-Run Governance Notice */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-400/25 bg-amber-500/[0.07] px-3.5 py-2 text-[11.5px] text-amber-100/90">
        <span>
          <strong className="font-mono text-amber-300">
            SIMULATION ONLY (dryRun: true):
          </strong>{" "}
          Computes exact notional weights and fractional share counts from{" "}
          {isLiveConnected
            ? "live Frontier Alpha spot quotes"
            : "verified snapshot quotes"}
          . Zero live brokerage orders are ever transmitted.
        </span>
        <span className="font-mono text-[10.5px] tabular-nums text-zinc-300">
          As of {asOfDate} | R0 = {crowdingR0}
        </span>
      </div>

      {/* Capital Sizing Bar: Presets + Slider + Custom Input */}
      <div className="mb-3.5 rounded-xl border border-white/[0.08] bg-[#050508]/75 p-3.5">
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="flex items-center gap-1.5">
            <label
              htmlFor="darwin-custom-capital"
              className="font-mono text-xs font-semibold text-purple-200"
            >
              Capital USD:
            </label>
            <div className="relative">
              <span className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 font-mono text-xs text-zinc-400">
                $
              </span>
              <input
                id="darwin-custom-capital"
                type="text"
                inputMode="numeric"
                value={customText}
                onChange={(e) => handleCustomInputChange(e.target.value)}
                onBlur={handleCustomBlur}
                aria-label="Custom capital in USD"
                className="w-28 rounded-lg border border-purple-400/40 bg-[#0d0e17] py-1 pl-6 pr-2 font-mono text-xs font-bold tabular-nums text-white outline-none focus:border-purple-400 focus-visible:ring-2 focus-visible:ring-purple-400"
              />
            </div>
          </div>

          <input
            type="range"
            min={10000}
            max={500000}
            step={5000}
            value={Math.min(500000, Math.max(10000, capital))}
            onChange={(e) => applyCapital(Number(e.target.value))}
            aria-label="Portfolio capital slider"
            className="min-w-[120px] flex-1 accent-purple-500"
          />

          <div className="flex flex-wrap items-center gap-1.5">
            {CAPITAL_PRESETS.map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => applyCapital(preset)}
                className={`rounded-lg border px-2.5 py-1 font-mono text-xs font-semibold tabular-nums transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-400 ${
                  capital === preset
                    ? "border-purple-400/70 bg-purple-500/25 text-white shadow-[0_0_12px_rgba(168,85,247,0.25)]"
                    : "border-white/10 bg-white/5 text-zinc-300 hover:border-purple-400/45 hover:text-white"
                }`}
              >
                ${preset / 1000}K
              </button>
            ))}
          </div>
        </div>

        {/* Sleeve Summary Breakdown */}
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-white/[0.06] pt-2.5 font-mono text-[11px] tabular-nums">
          <div className="flex flex-wrap items-center gap-3">
            <span className="text-purple-200">
              Core Chokepoint:{" "}
              <strong>{(totals.coreWeight * 100).toFixed(1)}%</strong> ($
              {totals.coreUsd.toLocaleString()})
            </span>
            <span className="text-white/25">|</span>
            <span className="text-[#00f5d4]">
              Defensives/Cash:{" "}
              <strong>{(totals.defWeight * 100).toFixed(1)}%</strong> ($
              {totals.defUsd.toLocaleString()})
            </span>
          </div>
          <span className="text-zinc-400">
            Total Allocated:{" "}
            <strong className="text-white">
              ${totals.totalUsd.toLocaleString()}
            </strong>{" "}
            ({(totals.totalWeight * 100).toFixed(1)}%)
          </span>
        </div>
      </div>

      {/* Phase 2B Protection Delta Callout */}
      <div className="mb-4 rounded-xl border border-teal-400/30 bg-gradient-to-r from-teal-400/[0.08] via-purple-500/[0.08] to-[#050508]/80 px-4 py-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#00f5d4]">
              PHASE 2B PROTECTION DELTA VS UNMANAGED 100% EQUITY BOOK
            </div>
            <p className="mt-0.5 text-xs text-zinc-200">
              At <strong className="font-mono tabular-nums text-white">${capital.toLocaleString()}</strong>,{" "}
              <strong className="font-mono tabular-nums text-[#00f5d4]">
                ${protectionDelta.shiftedUsd.toLocaleString()} ({protectionDelta.shiftedPct}%)
              </strong>{" "}
              is rotated out of raw equity beta into sovereign defense:{" "}
              <span className="font-mono tabular-nums text-[#c9a227]">
                +${protectionDelta.extraGoldUsd.toLocaleString()} GLD
              </span>{" "}
              and{" "}
              <span className="font-mono tabular-nums text-sky-300">
                +${protectionDelta.shyReserveUsd.toLocaleString()} SHY T-Bills
              </span>
              .
            </p>
          </div>
          <div className="flex items-center gap-2 font-mono text-[11px] tabular-nums">
            <span className="rounded-lg border border-white/10 bg-[#050508]/80 px-2.5 py-1 text-zinc-400">
              Unmanaged Eq: ${capital.toLocaleString()}
            </span>
            <span className="text-purple-300">-&gt;</span>
            <span className="rounded-lg border border-teal-400/40 bg-teal-400/15 px-2.5 py-1 font-bold text-[#00f5d4]">
              Managed Eq: ${protectionDelta.managedEquityUsd.toLocaleString()} ({protectionDelta.equityPct}%)
            </span>
          </div>
        </div>
      </div>

      {/* Sleeve Filter Pills + Active Sort Indicator */}
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div
          className="flex flex-wrap items-center gap-1.5"
          role="group"
          aria-label="Filter blotter by sleeve"
        >
          {[
            { id: "all" as SleeveFilter, label: `All (${rows.length})` },
            {
              id: "core" as SleeveFilter,
              label: `Core Chokepoint (${totals.coreCount})`,
            },
            {
              id: "defensive" as SleeveFilter,
              label: `Defensives & Cash (${totals.defCount})`,
            },
          ].map((pill) => {
            const active = sleeveFilter === pill.id;
            return (
              <button
                key={pill.id}
                type="button"
                aria-pressed={active}
                onClick={() => setSleeveFilter(pill.id)}
                className={`rounded-full border px-3 py-1 font-mono text-[11px] font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-400 ${
                  active
                    ? "border-purple-400/70 bg-purple-500/25 text-white"
                    : "border-white/10 bg-[#050508]/75 text-zinc-300 hover:border-purple-400/40 hover:text-white"
                }`}
              >
                {pill.label}
              </button>
            );
          })}
        </div>

        <span className="font-mono text-[10.5px] text-zinc-400">
          Click column headers to sort (active: {sortField} {sortDir})
        </span>
      </div>

      {/* Positions Blotter Table */}
      <div className="overflow-x-auto rounded-xl border border-white/[0.08] bg-[#050508]/75">
        <table className="w-full border-collapse text-left text-xs">
          <thead>
            <tr className="border-b border-white/10 font-mono text-[10px] uppercase tracking-wider text-zinc-400">
              <th
                className="whitespace-nowrap px-3 py-2.5"
                aria-sort={
                  sortField === "ticker"
                    ? sortDir === "asc"
                      ? "ascending"
                      : "descending"
                    : "none"
                }
              >
                <button
                  type="button"
                  onClick={() => toggleSort("ticker")}
                  className="inline-flex items-center uppercase tracking-wider text-zinc-300 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-400"
                >
                  Ticker {renderSortIcon("ticker")}
                </button>
              </th>
              <th className="whitespace-nowrap px-3 py-2.5">Sleeve</th>
              <th className="whitespace-nowrap px-3 py-2.5">Tier</th>
              <th className="whitespace-nowrap px-3 py-2.5">Spot USD</th>
              <th
                className="whitespace-nowrap px-3 py-2.5"
                aria-sort={
                  sortField === "weight"
                    ? sortDir === "asc"
                      ? "ascending"
                      : "descending"
                    : "none"
                }
              >
                <button
                  type="button"
                  onClick={() => toggleSort("weight")}
                  className="inline-flex items-center uppercase tracking-wider text-zinc-300 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-400"
                >
                  Weight {renderSortIcon("weight")}
                </button>
              </th>
              <th
                className="whitespace-nowrap px-3 py-2.5"
                aria-sort={
                  sortField === "notionalUsd"
                    ? sortDir === "asc"
                      ? "ascending"
                      : "descending"
                    : "none"
                }
              >
                <button
                  type="button"
                  onClick={() => toggleSort("notionalUsd")}
                  className="inline-flex items-center uppercase tracking-wider text-zinc-300 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-400"
                >
                  Target USD {renderSortIcon("notionalUsd")}
                </button>
              </th>
              <th
                className="whitespace-nowrap px-3 py-2.5"
                aria-sort={
                  sortField === "estShares"
                    ? sortDir === "asc"
                      ? "ascending"
                      : "descending"
                    : "none"
                }
              >
                <button
                  type="button"
                  onClick={() => toggleSort("estShares")}
                  className="inline-flex items-center uppercase tracking-wider text-zinc-300 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-400"
                >
                  Est. Shares {renderSortIcon("estShares")}
                </button>
              </th>
              <th className="whitespace-nowrap px-3 py-2.5">
                Physical Bottleneck
              </th>
              <th className="whitespace-nowrap px-3 py-2.5">Cadence</th>
            </tr>
          </thead>
          <tbody>
            {displayedRows.map((r) => (
              <tr
                key={r.ticker}
                className="border-b border-white/[0.05] transition hover:bg-white/[0.025]"
              >
                <td className="whitespace-nowrap px-3 py-2.5 font-mono font-bold tabular-nums text-[#c9a227]">
                  {r.ticker}
                </td>
                <td className="whitespace-nowrap px-3 py-2.5">
                  <span
                    className={`inline-block whitespace-nowrap rounded-full border px-2 py-0.5 font-mono text-[10px] font-semibold ${
                      r.sleeve === "Core Chokepoint"
                        ? "border-purple-400/40 bg-purple-500/15 text-purple-200"
                        : "border-teal-400/40 bg-teal-400/10 text-[#00f5d4]"
                    }`}
                  >
                    {r.sleeve}
                  </span>
                </td>
                <td className="whitespace-nowrap px-3 py-2.5">
                  <span
                    className={`inline-block whitespace-nowrap rounded px-1.5 py-0.5 font-mono text-[10px] ${
                      TIER_STYLES[r.tier] || "bg-white/10 text-zinc-300"
                    }`}
                  >
                    {r.tier}
                  </span>
                </td>
                <td className="whitespace-nowrap px-3 py-2.5 font-mono tabular-nums text-sky-300">
                  {r.spotPrice !== null ? `$${r.spotPrice.toFixed(2)}` : "-"}
                </td>
                <td className="whitespace-nowrap px-3 py-2.5">
                  <div className="flex items-center gap-2">
                    <span className="w-12 whitespace-nowrap font-mono font-semibold tabular-nums text-white">
                      {(r.weight * 100).toFixed(1)}%
                    </span>
                    <div className="hidden h-1.5 w-14 overflow-hidden rounded-full bg-white/10 sm:block">
                      <div
                        className="h-full rounded-full"
                        style={{
                          width: `${Math.min(100, r.weight * 220)}%`,
                          backgroundColor:
                            r.sleeve === "Core Chokepoint"
                              ? "#a855f7"
                              : "#00f5d4",
                        }}
                      />
                    </div>
                  </div>
                </td>
                <td className="whitespace-nowrap px-3 py-2.5 font-mono font-semibold tabular-nums text-white">
                  ${r.notionalUsd.toLocaleString()}
                </td>
                <td className="whitespace-nowrap px-3 py-2.5 font-mono tabular-nums text-zinc-300">
                  {r.estShares !== null ? r.estShares.toFixed(2) : "-"}
                </td>
                <td className="px-3 py-2.5 text-zinc-200">{r.theme}</td>
                <td className="whitespace-nowrap px-3 py-2.5 font-mono text-[11px] text-zinc-400">
                  {r.cadence}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
