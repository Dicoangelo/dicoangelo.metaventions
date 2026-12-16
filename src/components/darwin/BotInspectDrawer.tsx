"use client";

import React, { useEffect } from "react";
import { sanitizeDisplayText, type InspectableBot } from "./types";

interface BotInspectDrawerProps {
  bot: InspectableBot | null;
  onClose: () => void;
  onCopyDeeplink: (bot: InspectableBot) => void;
  onCompileAroundBot?: (bot: InspectableBot) => void;
}

export default function BotInspectDrawer({
  bot,
  onClose,
  onCopyDeeplink,
  onCompileAroundBot,
}: BotInspectDrawerProps) {
  useEffect(() => {
    if (!bot) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [bot, onClose]);

  if (!bot) return null;

  const cleanName = sanitizeDisplayText(bot.name);
  const cleanDescription = sanitizeDisplayText(
    bot.description || "GrokFleet specialist template"
  );
  const cleanCreator = sanitizeDisplayText(bot.creator || "GrokFleet Catalog");
  const hasCentered = typeof bot.centeredScore === "number";
  const capUsed = bot.corrCapUsed ?? 0.35;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/70 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label={`Bot Quick-Inspect: ${cleanName}`}
      onClick={onClose}
    >
      <aside
        className="flex h-full w-full max-w-md flex-col overflow-y-auto border-l border-purple-400/35 bg-[#0b0c15]/98 p-5 shadow-[-20px_0_60px_rgba(0,0,0,0.75)]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Bar */}
        <div className="flex items-start justify-between gap-3 border-b border-white/10 pb-4">
          <div className="min-w-0">
            <div className="font-mono text-[10px] uppercase tracking-[0.16em] text-purple-300">
              GROKFLEET BOT QUICK-INSPECT
            </div>
            <h3 className="mt-1 text-lg font-extrabold text-white">
              {cleanName}
            </h3>
            <div className="mt-1 flex flex-wrap items-center gap-1.5 font-mono text-[10.5px]">
              <span className="rounded bg-white/10 px-2 py-0.5 text-zinc-200">
                {bot.source}
              </span>
              <span className="rounded bg-purple-500/20 px-2 py-0.5 text-purple-200">
                by {cleanCreator}
              </span>
              {bot.template_id && (
                <span className="rounded bg-white/5 px-2 py-0.5 text-zinc-400">
                  tpl:{bot.template_id.slice(0, 10)}
                </span>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close bot inspector drawer"
            className="shrink-0 rounded-lg border border-white/15 bg-white/5 px-2.5 py-1 font-mono text-xs text-zinc-300 transition hover:border-purple-400/50 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-400"
          >
            Esc
          </button>
        </div>

        {/* Full Description */}
        <div className="mt-4">
          <div className="font-mono text-[10px] uppercase tracking-wider text-zinc-400">
            Specialist Mission Profile
          </div>
          <p className="mt-1.5 text-xs leading-relaxed text-zinc-200 sm:text-sm">
            {cleanDescription}
          </p>
        </div>

        {/* Telemetry Grid: Skills, Routines, Centered z-Score */}
        <div className="mt-4 grid grid-cols-3 gap-2">
          <div className="rounded-xl border border-white/10 bg-[#050508]/80 p-3">
            <div className="font-mono text-[9.5px] uppercase text-zinc-400">
              Skills
            </div>
            <div className="mt-0.5 font-mono text-lg font-bold tabular-nums text-[#00f5d4]">
              {bot.skills_count}
            </div>
          </div>
          <div className="rounded-xl border border-white/10 bg-[#050508]/80 p-3">
            <div className="font-mono text-[9.5px] uppercase text-zinc-400">
              Routines
            </div>
            <div className="mt-0.5 font-mono text-lg font-bold tabular-nums text-sky-300">
              {bot.routines_count}
            </div>
          </div>
          <div className="rounded-xl border border-white/10 bg-[#050508]/80 p-3">
            <div className="font-mono text-[9.5px] uppercase text-zinc-400">
              Ortho z
            </div>
            <div className="mt-0.5 font-mono text-lg font-bold tabular-nums text-purple-300">
              {hasCentered ? bot.centeredScore?.toFixed(2) : "Catalog"}
            </div>
          </div>
        </div>

        {/* Orthogonality Rationale */}
        <div className="mt-4 rounded-xl border border-teal-400/25 bg-teal-400/[0.06] p-3.5 text-xs text-zinc-200">
          <div className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#00f5d4]">
            Orthogonality &amp; Quarantine Rationale
          </div>
          <p className="mt-1 leading-relaxed text-zinc-300">
            {hasCentered
              ? `Score-centered at z = ${bot.centeredScore?.toFixed(3)} relative to the 36-bot shortlist mean and verified below Jaccard overlap cap ${capUsed.toFixed(2)}, keeping compiled swarm crowding at R0 = 0.`
              : `Indexed inside the 235-bot GrokFleet catalog. Compile a squad around this template to score-center its z-score and enforce Jaccard crowding quarantine (R0 = 0).`}
          </p>
        </div>

        {/* Categories & Integrations */}
        <div className="mt-4 space-y-3">
          <div>
            <div className="font-mono text-[10px] uppercase tracking-wider text-zinc-400">
              Categories
            </div>
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              {bot.categories.length > 0 ? (
                bot.categories.map((cat) => (
                  <span
                    key={cat}
                    className="rounded-full border border-sky-400/35 bg-sky-500/15 px-2.5 py-0.5 font-mono text-[10.5px] text-sky-200"
                  >
                    {sanitizeDisplayText(cat)}
                  </span>
                ))
              ) : (
                <span className="text-xs text-zinc-500">General Specialist</span>
              )}
            </div>
          </div>

          <div>
            <div className="font-mono text-[10px] uppercase tracking-wider text-zinc-400">
              Integrations
            </div>
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              {bot.integrations.length > 0 ? (
                bot.integrations.map((intg) => (
                  <span
                    key={intg}
                    className="rounded-full border border-purple-400/35 bg-purple-500/15 px-2.5 py-0.5 font-mono text-[10.5px] text-purple-200"
                  >
                    {sanitizeDisplayText(intg)}
                  </span>
                ))
              ) : (
                <span className="text-xs text-zinc-500">
                  Native Grok Bot tools
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="mt-auto space-y-2.5 border-t border-white/10 pt-5">
          <div className="grid grid-cols-2 gap-2">
            {bot.deeplink && (
              <a
                href={bot.deeplink}
                className="flex items-center justify-center rounded-xl border border-teal-400/50 bg-teal-400/15 px-3 py-2.5 font-mono text-xs font-bold text-[#00f5d4] transition hover:bg-teal-400/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-400"
              >
                Launch Bot
              </a>
            )}
            {bot.import_url && (
              <a
                href={bot.import_url}
                target="_blank"
                rel="noreferrer"
                className="flex items-center justify-center rounded-xl border border-purple-400/50 bg-purple-500/25 px-3 py-2.5 font-mono text-xs font-bold text-purple-100 transition hover:bg-purple-500/35 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-400"
              >
                x.ai Template
              </a>
            )}
          </div>

          {bot.deeplink && (
            <button
              type="button"
              onClick={() => onCopyDeeplink(bot)}
              className="w-full rounded-xl border border-white/15 bg-white/5 px-3 py-2 font-mono text-xs font-semibold text-zinc-200 transition hover:border-purple-400/50 hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-400"
            >
              Copy Deeplink (grokbot://)
            </button>
          )}

          {onCompileAroundBot && (
            <button
              type="button"
              onClick={() => {
                onCompileAroundBot(bot);
                onClose();
              }}
              className="w-full rounded-xl border border-sky-400/40 bg-sky-500/15 px-3 py-2 font-mono text-xs font-semibold text-sky-200 transition hover:bg-sky-500/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
            >
              Compile Swarm Around This Bot
            </button>
          )}
        </div>
      </aside>
    </div>
  );
}
