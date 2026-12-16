"use client";

import React, { useEffect, useRef, useState } from "react";
import type { DarwinSectionId } from "./types";

interface PostureBannerProps {
  regimeStatus: string;
  harVolPct: number;
  q90Spy: number;
  burstinessBn: number;
  grossEquityScale: number;
  defensiveReserveScale: number;
  capital: number;
  isLiveConnected: boolean;
  falsificationReady: boolean;
  falsificationVerdict: string | null;
  compiledBotCount: number;
  swarmVerdict: string;
  onJumpSection: (id: DarwinSectionId) => void;
}

interface GlossaryTerm {
  id: string;
  label: string;
  title: string;
  plainEnglish: string;
}

const GLOSSARY_TERMS: GlossaryTerm[] = [
  {
    id: "har-rv",
    label: "HAR-RV",
    title: "Heterogeneous Autoregressive Realized Volatility",
    plainEnglish:
      "Blends 1-day, 5-day, and 22-day realized market volatility to detect regime acceleration early using only past data (zero look-ahead).",
  },
  {
    id: "kim-jo-bn",
    label: "Kim-Jo B_n",
    title: "Kim-Jo Finite-Sample Burstiness Index (-1 to +1)",
    plainEnglish:
      "Measures whether big market shocks arrive randomly (0) or cluster tightly in cascades (+0.16 to +1.0). High B_n triggers defensive scaling before drawdowns compound.",
  },
  {
    id: "bh-fdr",
    label: "BH-FDR",
    title: "Benjamini-Hochberg False Discovery Rate + Dead-Salmon Control",
    plainEnglish:
      "Adjusts p-values across all tested factors and injects a synthetic zero-alpha decoy so random noise cannot masquerade as real alpha (alpha = 0.05).",
  },
  {
    id: "crowding-r0",
    label: "Crowding R0=0",
    title: "Epidemiological Crowding Reproduction Number (R0)",
    plainEnglish:
      "Counts pairwise correlated factor clones above the correlation cap. Quarantine drops redundant clones until R0 = 0, raising effective independent bets from 1.74 to 2.82.",
  },
  {
    id: "jaccard-corrcap",
    label: "Jaccard corrCap",
    title: "Swarm Capability Overlap Cap",
    plainEnglish:
      "Maximum allowed token/skill overlap between any two selected GrokFleet bots. Lower caps (e.g. 0.20) force stricter role diversity across your compiled agent squad.",
  },
];

function buildPostureCopy(props: {
  regimeStatus: string;
  harVolPct: number;
  q90Annualized: number;
  burstinessBn: number;
  grossEquityScale: number;
  defensiveReserveScale: number;
  capital: number;
}): { badge: string; badgeClass: string; headline: string; detail: string } {
  const eqPct = (props.grossEquityScale * 100).toFixed(0);
  const resPct = (props.defensiveReserveScale * 100).toFixed(0);
  const eqUsd = Math.round(props.capital * props.grossEquityScale).toLocaleString();
  const resUsd = Math.round(
    props.capital * props.defensiveReserveScale
  ).toLocaleString();
  const bnStr = `${props.burstinessBn >= 0 ? "+" : ""}${props.burstinessBn.toFixed(4)}`;

  if (props.regimeStatus === "CALM_FULL") {
    return {
      badge: "CALM FULL DEPLOY",
      badgeClass: "border-teal-400/50 bg-teal-400/15 text-[#00f5d4]",
      headline: `Volatility (${props.harVolPct.toFixed(1)}% HAR-RV) and burstiness (B_n ${bnStr}) are calm, allowing ${eqPct}% gross equity deployment ($${eqUsd}).`,
      detail:
        "No defensive haircut required. Strictly dryRun:true research simulation.",
    };
  }
  if (props.regimeStatus === "CRASH_PROTECT") {
    return {
      badge: "CRASH PROTECT ACTIVE",
      badgeClass: "border-rose-400/50 bg-rose-500/15 text-rose-300",
      headline: `Tail shock cascade active (${props.harVolPct.toFixed(1)}% HAR-RV, B_n ${bnStr}): equity capped at ${eqPct}% ($${eqUsd}) with ${resPct}% ($${resUsd}) shielded in GLD/SHY.`,
      detail:
        "Capital preservation floor engaged automatically. Strictly dryRun:true simulation.",
    };
  }
  if (props.regimeStatus === "ELEVATED_WATCH") {
    return {
      badge: "ELEVATED WATCH",
      badgeClass: "border-sky-400/50 bg-sky-500/15 text-sky-300",
      headline: `Realized vol (${props.harVolPct.toFixed(1)}% HAR-RV) is elevated while shock clustering (B_n ${bnStr}) stays moderate: scale equity to ${eqPct}% ($${eqUsd}) and hold ${resPct}% ($${resUsd}) defensive GLD/SHY.`,
      detail:
        "Vol-targeting trim active ahead of shock clustering. Strictly dryRun:true simulation.",
    };
  }

  return {
    badge: "DEFENSIVE HAIRCUT ACTIVE",
    badgeClass: "border-amber-400/50 bg-amber-500/15 text-amber-200",
    headline: `HAR-RV (${props.harVolPct.toFixed(2)}%) vs q90 shock (${props.q90Annualized.toFixed(1)}%) plus bursty shocks (Kim-Jo B_n ${bnStr}): scale equity to ${eqPct}% ($${eqUsd}) and park ${resPct}% ($${resUsd}) in defensive GLD/SHY.`,
    detail:
      "Phase 2B haircut automatically trims fragile tail exposure while preserving core AI chokepoint leaders. Strictly dryRun:true.",
  };
}

export default function PostureBanner({
  regimeStatus,
  harVolPct,
  q90Spy,
  burstinessBn,
  grossEquityScale,
  defensiveReserveScale,
  capital,
  isLiveConnected,
  falsificationReady,
  falsificationVerdict,
  compiledBotCount,
  swarmVerdict,
  onJumpSection,
}: PostureBannerProps) {
  const [openTermId, setOpenTermId] = useState<string | null>(null);
  const pointerFocusingRef = useRef<boolean>(false);

  useEffect(() => {
    if (!openTermId) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpenTermId(null);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [openTermId]);

  const q90Annualized = Math.max(8, q90Spy * Math.sqrt(252) * 100);
  const posture = buildPostureCopy({
    regimeStatus,
    harVolPct,
    q90Annualized,
    burstinessBn,
    grossEquityScale,
    defensiveReserveScale,
    capital,
  });

  const activeTerm =
    GLOSSARY_TERMS.find((t) => t.id === openTermId) ?? null;

  return (
    <section
      aria-label="Live Posture Verdict and Workflow Rail"
      className="mb-6 rounded-2xl border border-purple-400/25 bg-gradient-to-br from-[#131426]/90 via-[#10111b]/90 to-[#090a12]/90 p-4 shadow-[0_12px_36px_rgba(0,0,0,0.4)] backdrop-blur-xl sm:p-5"
    >
      {/* Top Strip: Plain-English Live Posture Verdict */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-purple-300">
              LIVE POSTURE VERDICT
            </span>
            <span
              className={`rounded-full border px-2.5 py-0.5 font-mono text-[10px] font-bold ${posture.badgeClass}`}
            >
              {posture.badge}
            </span>
            <span className="rounded-full border border-teal-400/35 bg-teal-400/10 px-2 py-0.5 font-mono text-[10px] font-semibold text-[#00f5d4]">
              dryRun: true
            </span>
          </div>
          <p className="mt-2 text-sm font-semibold leading-snug text-white sm:text-[15px]">
            {posture.headline}
          </p>
          <p className="mt-1 text-xs text-zinc-400">{posture.detail}</p>
        </div>
      </div>

      {/* Interactive Accessible Glossary Popovers */}
      <div className="mt-3.5 border-t border-white/[0.07] pt-3">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="mr-1 font-mono text-[10px] uppercase tracking-wider text-zinc-400">
            Metrics Guide:
          </span>
          {GLOSSARY_TERMS.map((term) => {
            const isOpen = openTermId === term.id;
            return (
              <button
                key={term.id}
                type="button"
                aria-expanded={isOpen}
                aria-describedby={isOpen ? `glossary-tip-${term.id}` : undefined}
                onPointerDown={() => {
                  pointerFocusingRef.current = true;
                }}
                onFocus={() => {
                  if (pointerFocusingRef.current) {
                    pointerFocusingRef.current = false;
                    return;
                  }
                  setOpenTermId(term.id);
                }}
                onClick={() => {
                  pointerFocusingRef.current = false;
                  setOpenTermId(isOpen ? null : term.id);
                }}
                className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 font-mono text-[10.5px] font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-400 ${
                  isOpen
                    ? "border-purple-400/70 bg-purple-500/25 text-white"
                    : "border-white/10 bg-[#050508]/75 text-zinc-300 hover:border-purple-400/45 hover:text-white"
                }`}
              >
                <span>{term.label}</span>
                <span
                  aria-hidden="true"
                  className="text-[9px] text-purple-300"
                >
                  ?
                </span>
              </button>
            );
          })}
        </div>

        {activeTerm && (
          <div
            id={`glossary-tip-${activeTerm.id}`}
            role="tooltip"
            className="mt-2.5 flex items-start justify-between gap-3 rounded-xl border border-purple-400/35 bg-[#050508]/90 px-3.5 py-2.5 text-xs text-zinc-200"
          >
            <div>
              <span className="font-mono font-bold text-purple-200">
                {activeTerm.label}
              </span>{" "}
              <span className="text-zinc-400">({activeTerm.title}):</span>{" "}
              {activeTerm.plainEnglish}
            </div>
            <button
              type="button"
              onClick={() => setOpenTermId(null)}
              aria-label="Close metric explanation"
              className="shrink-0 rounded px-1.5 py-0.5 font-mono text-[10px] text-zinc-400 hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-400"
            >
              Esc
            </button>
          </div>
        )}
      </div>

      {/* 3-Step Workflow Jump Rail */}
      <div className="mt-3.5 grid gap-2 border-t border-white/[0.07] pt-3 sm:grid-cols-3">
        <button
          type="button"
          onClick={() => onJumpSection("regime")}
          className="flex items-center justify-between gap-2 rounded-xl border border-white/10 bg-[#050508]/70 px-3 py-2 text-left transition hover:border-purple-400/45 hover:bg-purple-500/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-400"
        >
          <div className="min-w-0">
            <div className="font-mono text-[10px] text-zinc-400">STEP 1</div>
            <div className="truncate text-xs font-bold text-white">
              Regime Check
            </div>
          </div>
          <span
            className={`shrink-0 rounded-full border px-2 py-0.5 font-mono text-[10px] font-semibold ${
              isLiveConnected
                ? "border-teal-400/45 bg-teal-400/15 text-[#00f5d4]"
                : "border-purple-400/40 bg-purple-500/15 text-purple-200"
            }`}
          >
            {isLiveConnected ? "Synced" : "Snapshot"}
          </span>
        </button>

        <button
          type="button"
          onClick={() => onJumpSection("falsification")}
          className="flex items-center justify-between gap-2 rounded-xl border border-white/10 bg-[#050508]/70 px-3 py-2 text-left transition hover:border-purple-400/45 hover:bg-purple-500/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-400"
        >
          <div className="min-w-0">
            <div className="font-mono text-[10px] text-zinc-400">STEP 2</div>
            <div className="truncate text-xs font-bold text-white">
              Falsify Signals
            </div>
          </div>
          <span
            className={`shrink-0 rounded-full border px-2 py-0.5 font-mono text-[10px] font-semibold ${
              falsificationReady
                ? falsificationVerdict === "VERIFIED"
                  ? "border-teal-400/45 bg-teal-400/15 text-[#00f5d4]"
                  : "border-amber-400/45 bg-amber-500/15 text-amber-200"
                : "border-white/15 bg-white/5 text-zinc-300"
            }`}
          >
            {falsificationReady ? "Falsified" : "Pending"}
          </span>
        </button>

        <button
          type="button"
          onClick={() => onJumpSection("blotter")}
          className="flex items-center justify-between gap-2 rounded-xl border border-white/10 bg-[#050508]/70 px-3 py-2 text-left transition hover:border-purple-400/45 hover:bg-purple-500/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-400"
        >
          <div className="min-w-0">
            <div className="font-mono text-[10px] text-zinc-400">STEP 3</div>
            <div className="truncate text-xs font-bold text-white">
              Size &amp; Deploy Swarm
            </div>
          </div>
          <div className="flex shrink-0 items-center gap-1">
            <span className="rounded-full border border-sky-400/40 bg-sky-500/15 px-2 py-0.5 font-mono text-[10px] font-semibold text-sky-200">
              Sized ${Math.round(capital / 1000)}K
            </span>
            <span
              className={`rounded-full border px-2 py-0.5 font-mono text-[10px] font-semibold ${
                swarmVerdict === "QUARANTINED"
                  ? "border-rose-400/45 bg-rose-500/15 text-rose-200"
                  : "border-purple-400/45 bg-purple-500/20 text-purple-100"
              }`}
            >
              {swarmVerdict === "QUARANTINED"
                ? "Blocked"
                : `Compiled (${compiledBotCount})`}
            </span>
          </div>
        </button>
      </div>
    </section>
  );
}
