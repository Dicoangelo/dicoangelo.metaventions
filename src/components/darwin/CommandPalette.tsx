"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  SECTION_NAV_ITEMS,
  type CatalogBotEntry,
  type DarwinSectionId,
  type FalsificationScenarioId,
  type FrontierLabTabId,
  type InspectableBot,
} from "./types";

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
  catalogBots: CatalogBotEntry[];
  onJumpSection: (id: DarwinSectionId) => void;
  onSelectFrontierTab?: (tab: FrontierLabTabId) => void;
  onSelectCapital: (usd: number) => void;
  onRunFalsificationPreset: (preset: FalsificationScenarioId) => void;
  onInspectBot: (bot: InspectableBot) => void;
  onCopyDryRunJson: () => void;
  onShareView: () => void;
  onSyncLive: () => void;
}

interface PaletteEntry {
  id: string;
  group:
    | "Sections"
    | "Frontier v2 Lab"
    | "Capital Sizing"
    | "Falsification Lab"
    | "Quick Actions"
    | "235-Bot Catalog";
  title: string;
  subtitle: string;
  badge?: string;
  keywords: string;
  run: () => void;
}

const CAPITAL_OPTIONS = [25000, 50000, 100000, 250000, 500000];

export default function CommandPalette(props: CommandPaletteProps) {
  if (!props.open) return null;
  return <CommandPaletteDialog {...props} />;
}

function CommandPaletteDialog({
  onClose,
  catalogBots,
  onJumpSection,
  onSelectFrontierTab,
  onSelectCapital,
  onRunFalsificationPreset,
  onInspectBot,
  onCopyDryRunJson,
  onShareView,
  onSyncLive,
}: CommandPaletteProps) {
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const listRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const t = window.setTimeout(() => {
      inputRef.current?.focus();
    }, 10);
    return () => window.clearTimeout(t);
  }, []);

  const staticCommands: PaletteEntry[] = useMemo(() => {
    const sections: PaletteEntry[] = SECTION_NAV_ITEMS.map((s) => ({
      id: `sec-${s.id}`,
      group: "Sections",
      title: `Jump to ${s.label}`,
      subtitle: `Navigate directly to #${s.id}`,
      badge: "NAV",
      keywords: `jump section ${s.label} ${s.id}`,
      run: () => {
        onJumpSection(s.id);
        onClose();
      },
    }));

    const capitals: PaletteEntry[] = CAPITAL_OPTIONS.map((usd) => ({
      id: `cap-${usd}`,
      group: "Capital Sizing",
      title: `Set Paper Capital to $${(usd / 1000).toLocaleString()}K`,
      subtitle: `Resize dry-run blotter and protection delta to $${usd.toLocaleString()} USD`,
      badge: `$${usd / 1000}K`,
      keywords: `capital size usd $${usd} ${usd / 1000}k blotter`,
      run: () => {
        onSelectCapital(usd);
        onJumpSection("blotter");
        onClose();
      },
    }));

    const falsifyPresets: PaletteEntry[] = [
      {
        id: "fal-noise",
        group: "Falsification Lab",
        title: "Run Pure Noise 76-Factor Dead Salmon",
        subtitle: "Live POST /api/v1/darwin/falsify with 76 zero-alpha noise series",
        badge: "BH-FDR",
        keywords: "falsify dead salmon noise 76 factors fdr",
        run: () => {
          onRunFalsificationPreset("dead-salmon-76");
          onJumpSection("falsification");
          onClose();
        },
      },
      {
        id: "fal-clone",
        group: "Falsification Lab",
        title: "Run Correlated Clone Quarantine (R0=1.25 -> 0)",
        subtitle: "Live POST /api/v1/darwin/falsify isolating PWR_clone_mep",
        badge: "R0 -> 0",
        keywords: "falsify clone quarantine r0 crowding 1.25",
        run: () => {
          onRunFalsificationPreset("clone-quarantine");
          onJumpSection("falsification");
          onClose();
        },
      },
      {
        id: "fal-ortho",
        group: "Falsification Lab",
        title: "Run Orthogonal Alpha Pass",
        subtitle: "Live POST /api/v1/darwin/falsify with 4 independent chokepoint sleeves",
        badge: "VERIFIED",
        keywords: "falsify orthogonal alpha pass verified",
        run: () => {
          onRunFalsificationPreset("orthogonal-alpha");
          onJumpSection("falsification");
          onClose();
        },
      },
    ];

    const actions: PaletteEntry[] = [
      {
        id: "act-sync",
        group: "Quick Actions",
        title: "Sync Live Frontier Alpha Regime",
        subtitle: "Force refresh live HAR-RV, Kim-Jo B_n, and spot prices",
        badge: "LIVE",
        keywords: "sync refresh frontier alpha live prices regime",
        run: () => {
          onSyncLive();
          onClose();
        },
      },
      {
        id: "act-copy-json",
        group: "Quick Actions",
        title: "Copy Dry-Run Rebalance JSON",
        subtitle: "Copy structured dryRun:true paper orders payload to clipboard",
        badge: "JSON",
        keywords: "copy json rebalance dryrun blotter orders",
        run: () => {
          onCopyDryRunJson();
          onClose();
        },
      },
      {
        id: "act-share",
        group: "Quick Actions",
        title: "Copy Shareable Snapshot Link",
        subtitle: "Copy URL preserving active capital, corrCap, maxBots, source, and query",
        badge: "URL",
        keywords: "share link url copy snapshot state",
        run: () => {
          onShareView();
          onClose();
        },
      },
    ];

    const frontierLabs: PaletteEntry[] = [
      {
        id: "fv2-plasticity",
        group: "Frontier v2 Lab",
        title: "Open Plasticity-Stability Shard Firewall",
        subtitle:
          "Compare Global Prompt Rewrite forgetting vs Sharded Immune Firewall (Freehand 2612.02442 + Mila/DeepMind 2610.25858)",
        badge: "TAB 1",
        keywords:
          "frontier v2 plasticity stability firewall freehand 2612.02442 2610.25858 forgetting shard bicameral",
        run: () => {
          onSelectFrontierTab?.("plasticity");
          onJumpSection("frontier-v2");
          onClose();
        },
      },
      {
        id: "fv2-rsi-audit",
        group: "Frontier v2 Lab",
        title: "Open RSI-Audit Meta-Verifier & Drift Oracle",
        subtitle:
          "Inspect fair vs unfair tests and silent precision drift detection (RSI-Audit 2612.22670 + Armil 2612.11567)",
        badge: "TAB 2",
        keywords:
          "frontier v2 rsi audit meta verifier unfair test drift oracle 2612.22670 2612.11567 armil aritheia",
        run: () => {
          onSelectFrontierTab?.("rsi-audit");
          onJumpSection("frontier-v2");
          onClose();
        },
      },
      {
        id: "fv2-premortem-cgdis",
        group: "Frontier v2 Lab",
        title: "Open PreMortem Antibody & CG-DIS Router",
        subtitle:
          "Tune confidence escalation tau and antibody repulsion cutoff (CG-DIS 2612.19911 + PreMortem 2612.21234 + FLEx 2612.21487)",
        badge: "TAB 3",
        keywords:
          "frontier v2 premortem antibody repulsion cg-dis cgdis confidence router tau nemotron cascade 2612.19911 2612.21234 2612.21487",
        run: () => {
          onSelectFrontierTab?.("premortem-cgdis");
          onJumpSection("frontier-v2");
          onClose();
        },
      },
      {
        id: "fv2-swingstate",
        group: "Frontier v2 Lab",
        title: "Open SwingState Cross-Event Arbitrage Scanner",
        subtitle:
          "Test Frechet / implication violations P(A) > P(B) and R0=0 dryRun:true hedge sizing (SwingState 2612.17741)",
        badge: "TAB 4",
        keywords:
          "frontier v2 swingstate arbitrage frechet coherence implication hedge dryrun 2612.17741 raven agent",
        run: () => {
          onSelectFrontierTab?.("swingstate");
          onJumpSection("frontier-v2");
          onClose();
        },
      },
    ];

    return [
      ...sections,
      ...frontierLabs,
      ...actions,
      ...falsifyPresets,
      ...capitals,
    ];
  }, [
    onClose,
    onCopyDryRunJson,
    onJumpSection,
    onRunFalsificationPreset,
    onSelectCapital,
    onSelectFrontierTab,
    onShareView,
    onSyncLive,
  ]);

  const filteredEntries = useMemo(() => {
    const q = query.trim().toLowerCase();
    const matchedStatic = q
      ? staticCommands.filter(
          (c) =>
            c.title.toLowerCase().includes(q) ||
            c.subtitle.toLowerCase().includes(q) ||
            c.keywords.toLowerCase().includes(q)
        )
      : staticCommands;

    const botLimit = q ? 18 : 6;
    const matchedBots: PaletteEntry[] = [];
    for (const b of catalogBots) {
      if (matchedBots.length >= botLimit) break;
      if (q) {
        const hay = `${b.name} ${b.description} ${b.source} ${b.creator} ${b.categories.join(" ")} ${b.integrations.join(" ")}`.toLowerCase();
        if (!hay.includes(q)) continue;
      }
      matchedBots.push({
        id: `bot-${b.id}`,
        group: "235-Bot Catalog",
        title: b.name,
        subtitle: `${b.source} | ${b.skills_count} skills | ${b.description.slice(0, 90)}`,
        badge: "INSPECT",
        keywords: b.name,
        run: () => {
          onInspectBot(b);
          onClose();
        },
      });
    }

    return [...matchedStatic, ...matchedBots];
  }, [catalogBots, onClose, onInspectBot, query, staticCommands]);

  const safeIndex =
    filteredEntries.length === 0
      ? 0
      : Math.min(activeIndex, filteredEntries.length - 1);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
      } else if (e.key === "ArrowDown") {
        e.preventDefault();
        setActiveIndex((prev) =>
          filteredEntries.length > 0 ? (prev + 1) % filteredEntries.length : 0
        );
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setActiveIndex((prev) =>
          filteredEntries.length > 0
            ? (prev - 1 + filteredEntries.length) % filteredEntries.length
            : 0
        );
      } else if (e.key === "Enter") {
        const target = filteredEntries[safeIndex];
        if (target) {
          e.preventDefault();
          target.run();
        }
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [filteredEntries, onClose, safeIndex]);

  useEffect(() => {
    if (!listRef.current) return;
    const activeEl = listRef.current.querySelector<HTMLElement>(
      `[data-palette-idx="${safeIndex}"]`
    );
    activeEl?.scrollIntoView({ block: "nearest" });
  }, [safeIndex]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/75 px-4 pt-[10vh] backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="BoundaryCore Command Palette"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl overflow-hidden rounded-2xl border border-purple-400/35 bg-[#0c0d16]/95 shadow-[0_24px_80px_rgba(0,0,0,0.8)] backdrop-blur-xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Search Header */}
        <div className="flex items-center gap-3 border-b border-white/10 px-4 py-3">
          <span className="rounded border border-purple-400/40 bg-purple-500/15 px-1.5 py-0.5 font-mono text-[10px] font-bold text-purple-200">
            CMD+K
          </span>
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setActiveIndex(0);
            }}
            placeholder="Jump to Frontier v2, size capital, run falsification, or search all 235 Grok Bots..."
            aria-label="Search commands and 235 Grok Bots"
            className="min-w-0 flex-1 bg-transparent text-sm text-white placeholder-zinc-500 outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            className="rounded-md border border-white/15 bg-white/5 px-2 py-0.5 font-mono text-[10px] text-zinc-300 hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-400"
          >
            ESC
          </button>
        </div>

        {/* Results List */}
        <div ref={listRef} className="max-h-[58vh] overflow-y-auto p-2">
          {filteredEntries.length === 0 ? (
            <div className="px-4 py-8 text-center text-xs text-zinc-400">
              No matching commands or bots for &quot;{query}&quot;. Try &quot;SEC&quot;,
              &quot;250K&quot;, &quot;Dead Salmon&quot;, or &quot;Options&quot;.
            </div>
          ) : (
            filteredEntries.map((item, idx) => {
              const showHeader =
                idx === 0 || filteredEntries[idx - 1].group !== item.group;
              const isSelected = idx === safeIndex;
              return (
                <React.Fragment key={item.id}>
                  {showHeader && (
                    <div className="px-2.5 pb-1 pt-2 font-mono text-[10px] font-bold uppercase tracking-wider text-purple-300">
                      {item.group}
                    </div>
                  )}
                  <button
                    type="button"
                    data-palette-idx={idx}
                    onMouseEnter={() => setActiveIndex(idx)}
                    onClick={item.run}
                    className={`flex w-full items-center justify-between gap-3 rounded-xl px-3 py-2 text-left transition ${
                      isSelected
                        ? "bg-purple-500/25 text-white"
                        : "text-zinc-200 hover:bg-white/[0.05]"
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="truncate text-xs font-bold text-white">
                        {item.title}
                      </div>
                      <div className="truncate text-[11px] text-zinc-400">
                        {item.subtitle}
                      </div>
                    </div>
                    {item.badge && (
                      <span className="shrink-0 rounded-md border border-white/15 bg-[#050508]/80 px-2 py-0.5 font-mono text-[10px] font-semibold text-[#00f5d4]">
                        {item.badge}
                      </span>
                    )}
                  </button>
                </React.Fragment>
              );
            })
          )}
        </div>

        {/* Footer Hints */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/10 bg-[#07070c]/90 px-4 py-2 font-mono text-[10px] text-zinc-400">
          <span>Arrows to navigate | Enter to run | Esc to close</span>
          <span>{catalogBots.length} GrokFleet bots indexed</span>
        </div>
      </div>
    </div>
  );
}
