"use client";

import { useState } from "react";
import { AnimatedSection } from "@/components/AnimatedSection";
import { WorldCard } from "@/components/WorldCard";
import { LocationBadge } from "@/components/LocationBadge";
import { useReadingDepth } from "@/components/ReadingDepthProvider";
import {
  ARENA_CIRCLES,
  ARENA_MEANINGS,
  ARENA_WORLDS,
  EVENTS_OVERVIEW,
  INDEXED_2026_EVENTS,
  LOCATION_PRESENCE,
  UPCOMING_CONFIRMED_EVENTS,
  type EventCategory,
} from "@/content/events";

interface ArenaSectionProps {
  isLight: boolean;
}

const CATEGORIES: ("All" | EventCategory)[] = [
  "All",
  "AI & Research",
  "Partnerships & GTM",
  "Founders & Capital",
  "Web3 & Fintech",
  "Community",
];

function formatShortDate(iso: string): string {
  const [year, month, day] = iso.split("-").map(Number);
  const names = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  return `${names[(month || 1) - 1]} ${day}, ${year}`;
}

export function ArenaSection({ isLight }: ArenaSectionProps) {
  const { depth } = useReadingDepth();
  const showSummary = depth !== "skim";
  const showDeep = depth === "deep";
  const [showFullLog, setShowFullLog] = useState(false);
  const [activeCategory, setActiveCategory] = useState<"All" | EventCategory>("All");

  const filtered2026 =
    activeCategory === "All"
      ? INDEXED_2026_EVENTS
      : INDEXED_2026_EVENTS.filter((event) => event.category === activeCategory);

  const visibleEvents = showFullLog || showDeep ? filtered2026 : filtered2026.slice(0, 8);

  return (
    <AnimatedSection id="arena" className="relative py-24 px-6">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2 h-[60%] blur-3xl opacity-40"
        style={{
          background: isLight
            ? "radial-gradient(ellipse 50% 60% at 50% 50%, rgba(139,92,246,0.08), transparent 70%)"
            : "radial-gradient(ellipse 50% 60% at 50% 50%, rgba(139,92,246,0.14), transparent 70%)",
        }}
      />

      <div className="relative max-w-6xl mx-auto">
        <div className="text-center mb-14">
          <span className={`inline-block text-[11px] font-semibold uppercase tracking-[0.2em] mb-4 ${isLight ? "text-[#6366f1]/80" : "text-[#818cf8]"}`}>
            Where I show up
          </span>
          <h2 className={`text-4xl md:text-5xl font-bold tracking-tight ${isLight ? "text-gray-900" : "text-white"}`}>
            In the arena.
          </h2>
          <p className={`mt-3 text-[13px] md:text-sm font-medium tracking-[0.14em] uppercase ${isLight ? "text-gray-500" : "text-[#a3a3a3]"}`}>
            Technology, Innovation &amp; Culture
          </p>
          {showSummary && (
            <p className={`mt-5 max-w-2xl mx-auto text-[15px] leading-relaxed ${isLight ? "text-gray-600" : "text-[#a3a3a3]"}`}>
              {EVENTS_OVERVIEW.totalCatalogued} catalogued events across {EVENTS_OVERVIEW.citiesLabel} over {EVENTS_OVERVIEW.yearsLabel} ({EVENTS_OVERVIEW.dateRange}). Building long-term relationships across AI research, GTM partnerships, founder rooms, and developer communities.
            </p>
          )}
        </div>

        {/* Worlds */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 mb-14">
          {ARENA_WORLDS.map((world) => (
            <WorldCard
              key={world.title}
              title={world.title}
              events={world.events}
              insight={world.insight}
              highlights={world.highlights}
              isLight={isLight}
            />
          ))}
        </div>

        {/* Geo */}
        {showSummary && (
          <div className="mb-14">
            <h3 className={`text-center text-[11.5px] font-semibold uppercase tracking-[0.18em] mb-5 ${isLight ? "text-gray-500" : "text-[#737373]"}`}>
              Geographic presence
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2.5">
              {LOCATION_PRESENCE.map((loc) => (
                <LocationBadge
                  key={loc.city}
                  city={loc.city}
                  count={loc.count}
                  unit={loc.unit}
                  role={loc.role}
                  isLight={isLight}
                />
              ))}
            </div>
          </div>
        )}

        {/* Indexed 2026 Events Log */}
        {showSummary && (
          <div className="mb-14">
            <div className="text-center mb-6">
              <h3 className={`text-[11.5px] font-semibold uppercase tracking-[0.18em] ${isLight ? "text-gray-500" : "text-[#737373]"}`}>
                2026 Indexed Events ({INDEXED_2026_EVENTS.length} verified entries, updated Dec 2026)
              </h3>
              <p className={`mt-2 max-w-xl mx-auto text-[13px] leading-relaxed ${isLight ? "text-gray-500" : "text-[#8a8a8a]"}`}>
                Reconciled from Luma, Eventbrite, and calendar confirmations. December 2026 NeurIPS Sydney and Toronto registrations are listed separately below.
              </p>
            </div>

            <div className="flex flex-wrap justify-center gap-1.5 mb-6" role="group" aria-label="Filter 2026 events by category">
              {CATEGORIES.map((category) => {
                const isActive = activeCategory === category;
                return (
                  <button
                    key={category}
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => setActiveCategory(category)}
                    className={`px-3 py-1.5 rounded-full text-[11.5px] font-medium border transition-colors ${
                      isActive
                        ? "bg-[#6366f1] border-[#6366f1] text-white"
                        : isLight
                        ? "bg-white/70 border-gray-200 text-gray-600 hover:border-[#6366f1]/40"
                        : "bg-white/[0.03] border-white/[0.08] text-[#a3a3a3] hover:border-[#6366f1]/40"
                    }`}
                  >
                    {category}
                  </button>
                );
              })}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
              {visibleEvents.map((event) => (
                <div
                  key={`${event.date}-${event.title}`}
                  className={`p-4 rounded-xl border backdrop-blur-sm transition-colors ${
                    isLight
                      ? "bg-white/75 border-gray-200/80 hover:border-[#6366f1]/35"
                      : "bg-white/[0.025] border-white/[0.07] hover:border-[#6366f1]/35"
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className={`text-[13px] font-semibold leading-snug ${isLight ? "text-gray-900" : "text-white"}`}>
                        {event.title}
                      </p>
                      <p className={`text-[11.5px] mt-1 ${isLight ? "text-gray-600" : "text-[#a3a3a3]"}`}>
                        {event.city} · {event.venue}
                      </p>
                    </div>
                    <span
                      className={`shrink-0 text-[10.5px] font-mono tabular-nums px-2 py-0.5 rounded-md ${
                        isLight ? "bg-indigo-50 text-indigo-700" : "bg-[#6366f1]/15 text-[#a5b4fc]"
                      }`}
                    >
                      {formatShortDate(event.date)}
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5 mt-2.5">
                    <span
                      className={`text-[10px] px-2 py-0.5 rounded font-medium ${
                        isLight ? "bg-gray-100 text-gray-700" : "bg-white/[0.05] text-[#a3a3a3]"
                      }`}
                    >
                      {event.category}
                    </span>
                    <span
                      className={`text-[10px] px-2 py-0.5 rounded font-medium ${
                        isLight ? "bg-emerald-50 text-emerald-700" : "bg-emerald-500/10 text-emerald-300"
                      }`}
                    >
                      {event.status}
                    </span>
                    <span className={`text-[10px] ${isLight ? "text-gray-400" : "text-[#666666]"}`}>
                      via {event.source}
                    </span>
                  </div>
                </div>
              ))}
            </div>

            {!showDeep && filtered2026.length > 8 && (
              <div className="mt-6 text-center">
                <button
                  type="button"
                  aria-expanded={showFullLog}
                  onClick={() => setShowFullLog(!showFullLog)}
                  className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-lg border text-[12.5px] font-medium transition-colors ${
                    isLight
                      ? "border-indigo-300 text-indigo-700 hover:bg-indigo-50"
                      : "border-indigo-500/40 text-indigo-300 hover:bg-indigo-500/10"
                  }`}
                >
                  {showFullLog
                    ? "Show recent highlights"
                    : `Show all ${filtered2026.length} indexed 2026 events`}
                </button>
              </div>
            )}

            {/* Upcoming Confirmed Schedule (Dec 2026 NeurIPS Sydney) */}
            {(showFullLog || showDeep) && (
              <div className="mt-10">
                <h4 className={`text-center text-[11.5px] font-semibold uppercase tracking-[0.18em] mb-4 ${isLight ? "text-gray-500" : "text-[#737373]"}`}>
                  December 2026 Confirmed Schedule (NeurIPS Sydney &amp; Toronto)
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                  {UPCOMING_CONFIRMED_EVENTS.map((event) => (
                    <div
                      key={`upcoming-${event.date}-${event.title}`}
                      className={`p-3.5 rounded-xl border border-dashed backdrop-blur-sm ${
                        isLight
                          ? "bg-indigo-50/40 border-indigo-200"
                          : "bg-[#6366f1]/[0.05] border-[#6366f1]/25"
                      }`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <p className={`text-[12.5px] font-semibold leading-snug ${isLight ? "text-gray-900" : "text-white"}`}>
                            {event.title}
                          </p>
                          <p className={`text-[11px] mt-1 ${isLight ? "text-gray-600" : "text-[#a3a3a3]"}`}>
                            {event.city} · {event.venue}
                          </p>
                        </div>
                        <span
                          className={`shrink-0 text-[10px] font-mono tabular-nums px-2 py-0.5 rounded-md ${
                            isLight ? "bg-amber-100 text-amber-800" : "bg-amber-500/15 text-amber-300"
                          }`}
                        >
                          {formatShortDate(event.date)}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Circles */}
        {showDeep && (
          <div className="mb-16">
            <h3 className={`text-center text-[12px] font-semibold uppercase tracking-[0.18em] mb-6 ${isLight ? "text-gray-500" : "text-[#737373]"}`}>
              Circles &amp; access
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {ARENA_CIRCLES.map((circle) => (
                <div
                  key={circle.title}
                  className={`p-5 rounded-2xl border backdrop-blur-sm ${
                    isLight ? "bg-white/70 border-gray-200/80" : "bg-white/[0.025] border-white/[0.07]"
                  }`}
                >
                  <h4 className={`font-bold text-[13.5px] tracking-tight mb-3 ${isLight ? "text-[#6366f1]" : "text-[#818cf8]"}`}>
                    {circle.title}
                  </h4>
                  <ul className="space-y-2">
                    {circle.items.map((item) => (
                      <li
                        key={item.name}
                        className={`text-[12.5px] leading-snug flex items-start gap-2 ${isLight ? "text-gray-600" : "text-[#a3a3a3]"}`}
                      >
                        <span className={`mt-[7px] shrink-0 inline-block w-1 h-1 rounded-full ${isLight ? "bg-gray-400" : "bg-[#525252]"}`} />
                        <span>
                          <strong className={isLight ? "text-gray-900" : "text-white"}>{item.name}</strong>
                          <span className="ml-1">{item.note}</span>
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Meaning */}
        {showDeep && (
          <div
            className={`relative overflow-hidden p-8 rounded-2xl border backdrop-blur-sm max-w-4xl mx-auto ${
              isLight ? "bg-white/85 border-[#6366f1]/30" : "bg-[#0a0a0a]/85 border-[#6366f1]/35"
            }`}
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-8 -top-px h-px"
              style={{ background: "linear-gradient(90deg, transparent 0%, rgba(99,102,241,0.7) 50%, transparent 100%)" }}
            />
            <h3 className={`text-center text-[14px] font-semibold mb-6 tracking-tight ${isLight ? "text-gray-900" : "text-white"}`}>
              What {EVENTS_OVERVIEW.totalCatalogued} events actually means
            </h3>
            <div className="grid md:grid-cols-2 gap-x-8 gap-y-5">
              {ARENA_MEANINGS.map((m) => (
                <div key={m.title}>
                  <p className={`text-[10.5px] font-semibold uppercase tracking-[0.14em] mb-1.5 ${isLight ? "text-[#6366f1]/80" : "text-[#818cf8]"}`}>
                    {m.title}
                  </p>
                  <p className={`text-[13px] leading-relaxed ${isLight ? "text-gray-700" : "text-[#a3a3a3]"}`}>{m.body}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </AnimatedSection>
  );
}
