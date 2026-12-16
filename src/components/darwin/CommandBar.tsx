"use client";

import React, { useState } from "react";
import {
  ASSET_BASE,
  FRONTIER_ALPHA_BASE,
  SECTION_NAV_ITEMS,
  type DarwinSectionId,
} from "./types";

interface CommandBarProps {
  activeSection: DarwinSectionId;
  onJumpSection: (id: DarwinSectionId) => void;
  asOfDate: string;
  dataSource: string;
  isLiveConnected: boolean;
  syncingLive: boolean;
  syncLatencyMs: number | null;
  onSyncLive: () => void;
}

export default function CommandBar({
  activeSection,
  onJumpSection,
  asOfDate,
  dataSource,
  isLiveConnected,
  syncingLive,
  syncLatencyMs,
  onSyncLive,
}: CommandBarProps) {
  const [crestFailed, setCrestFailed] = useState(false);

  const sourceLabel =
    dataSource === "live_market_data"
      ? "LIVE MARKET"
      : dataSource === "yahoo_direct_fallback"
        ? "YAHOO DIRECT"
        : "SSR SNAPSHOT";

  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-[#07070c]/88 shadow-[0_8px_32px_rgba(0,0,0,0.45)] backdrop-blur-xl">
      <div className="mx-auto max-w-7xl px-4 py-2.5 sm:px-6">
        {/* Top Row: Brand Identity + Live Sync Pulse + External Ecosystem Links */}
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex items-center gap-2.5">
            {!crestFailed ? (
              <img
                src={`${ASSET_BASE}/crest-loop.webp`}
                alt="Black Amethyst Crest"
                onError={() => setCrestFailed(true)}
                className="h-7 w-7 rounded-full border border-purple-400/50 object-cover shadow-[0_0_14px_rgba(168,85,247,0.45)]"
              />
            ) : (
              <span
                aria-hidden="true"
                className="flex h-7 w-7 items-center justify-center rounded-full border border-purple-400/50 bg-purple-500/20 font-mono text-[11px] font-bold text-purple-200"
              >
                BA
              </span>
            )}
            <div className="flex flex-col">
              <span className="text-xs font-bold tracking-wider text-white sm:text-sm">
                METAVENTIONS AI // DARWIN-IMMUNE
              </span>
              <span className="hidden font-mono text-[10px] tracking-wider text-zinc-400 sm:inline">
                BLACK AMETHYST QUANT COMMAND
              </span>
            </div>
          </div>

          {/* Live Frontier Alpha Sync Pulse + Manual Refresh */}
          <div className="flex flex-wrap items-center gap-2">
            <div
              className={`flex items-center gap-2 rounded-full border px-2.5 py-1 font-mono text-[10.5px] ${
                isLiveConnected
                  ? "border-teal-400/35 bg-teal-400/10 text-[#00f5d4]"
                  : "border-purple-400/30 bg-purple-500/10 text-purple-200"
              }`}
              aria-live="polite"
            >
              <span className="relative flex h-2 w-2">
                <span
                  className={`absolute inline-flex h-full w-full rounded-full opacity-75 ${
                    syncingLive
                      ? "animate-ping bg-amber-400"
                      : isLiveConnected
                        ? "animate-ping bg-[#00f5d4]"
                        : "bg-purple-400"
                  }`}
                />
                <span
                  className={`relative inline-flex h-2 w-2 rounded-full ${
                    syncingLive
                      ? "bg-amber-400"
                      : isLiveConnected
                        ? "bg-[#00f5d4]"
                        : "bg-purple-400"
                  }`}
                />
              </span>
              <span className="font-semibold">{sourceLabel}</span>
              <span className="text-white/30">|</span>
              <span className="text-zinc-200">{asOfDate}</span>
              {syncLatencyMs !== null && (
                <>
                  <span className="text-white/30">|</span>
                  <span className="text-sky-300">{syncLatencyMs}ms</span>
                </>
              )}
            </div>

            <button
              type="button"
              disabled={syncingLive}
              onClick={onSyncLive}
              className="inline-flex items-center gap-1.5 rounded-full border border-purple-400/45 bg-purple-500/20 px-3 py-1 font-mono text-[11px] font-semibold text-purple-100 transition hover:border-purple-300/70 hover:bg-purple-500/30 disabled:cursor-wait disabled:opacity-60"
            >
              <svg
                className={`h-3 w-3 ${syncingLive ? "animate-spin" : ""}`}
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                aria-hidden="true"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
                />
              </svg>
              <span>{syncingLive ? "Syncing..." : "Sync Live"}</span>
            </button>
          </div>
        </div>

        {/* Bottom Row: Section Jump Pills + External Links */}
        <div className="mt-2 flex flex-wrap items-center justify-between gap-2 border-t border-white/[0.06] pt-2">
          <nav
            aria-label="Darwin sections"
            style={{ minHeight: 0 }}
            className="flex flex-wrap items-center gap-1.5"
          >
            {SECTION_NAV_ITEMS.map((item) => {
              const isActive = activeSection === item.id;
              return (
                <a
                  key={item.id}
                  href={`#${item.id}`}
                  onClick={(e) => {
                    e.preventDefault();
                    onJumpSection(item.id);
                  }}
                  className={`rounded-full border px-2.5 py-1 text-[11px] font-semibold transition ${
                    isActive
                      ? "border-purple-400/60 bg-purple-500/25 text-white shadow-[0_0_12px_rgba(168,85,247,0.3)]"
                      : "border-white/10 bg-white/[0.04] text-zinc-300 hover:border-purple-400/40 hover:bg-purple-500/15 hover:text-white"
                  }`}
                >
                  {item.label}
                </a>
              );
            })}
          </nav>

          <div className="hidden flex-wrap items-center gap-1.5 text-[11px] font-semibold md:flex">
            <a
              href="https://dicoangelo.metaventionsai.com"
              className="rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-1 text-zinc-300 transition hover:border-purple-400/50 hover:text-white"
            >
              Dico Profile
            </a>
            <a
              href={FRONTIER_ALPHA_BASE}
              target="_blank"
              rel="noreferrer"
              className="rounded-full border border-teal-400/35 bg-teal-400/10 px-2.5 py-1 text-[#00f5d4] transition hover:bg-teal-400/20"
            >
              Frontier Alpha
            </a>
            <a
              href="https://grokbot-command-mcp.vercel.app"
              target="_blank"
              rel="noreferrer"
              className="rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-1 text-zinc-300 transition hover:border-purple-400/50 hover:text-white"
            >
              Fleet Console
            </a>
            <a
              href="/api/darwin-portfolio"
              className="rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-1 text-zinc-300 transition hover:border-purple-400/50 hover:text-white"
            >
              JSON API
            </a>
            <a
              href="https://github.com/Dicoangelo/darwin-immune-compiler"
              target="_blank"
              rel="noreferrer"
              className="rounded-full border border-purple-400/50 bg-gradient-to-r from-purple-600 to-violet-700 px-3 py-1 text-white transition hover:brightness-110"
            >
              GitHub
            </a>
          </div>
        </div>
      </div>
    </header>
  );
}
