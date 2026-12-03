"use client";

import { useEffect, useRef, useState } from "react";

interface BlackAmethystIdentitySectionProps {
  isLight: boolean;
}

const CDN = "https://grokbot-command-mcp.vercel.app";
const COMMAND_MCP_URL = CDN;

const PORTRAITS = {
  obsidian: {
    label: "Obsidian",
    src: "/black-amethyst/dico-obsidian-loop.mp4",
    poster: "/black-amethyst/dico-obsidian-poster.webp",
  },
  neon: {
    label: "Neon",
    src: "/black-amethyst/dico-neon-loop.mp4",
    poster: "/black-amethyst/dico-neon-poster.webp",
  },
} as const;
type PortraitMode = keyof typeof PORTRAITS;

const CUTS = {
  directors: { label: "Director's Cut", src: `${CDN}/assets/brand-film-dc.mp4` },
  instrumental: { label: "Instrumental", src: `${CDN}/assets/brand-film.mp4` },
} as const;
type CutMode = keyof typeof CUTS;

const SCORE_SRC = `${CDN}/assets/theme-lyria35.mp3`;

const CHAPTERS = [
  { t: 0, stamp: "00:00", label: "Identity" },
  { t: 11, stamp: "00:11", label: "12-Agent Fleet" },
  { t: 25, stamp: "00:25", label: "Real Operator" },
  { t: 35, stamp: "00:35", label: "Horizon" },
];

interface FleetNode {
  slug: string;
  name: string;
  domain: string;
  accent: string;
  role: string;
}

const FLEET: FleetNode[] = [
  { slug: "grok-chief", name: "Grok Chief", domain: "Command", accent: "#7B2CFF", role: "Chief-of-staff node orchestrating routing, synthesis, and cross-node dispatch." },
  { slug: "neurips", name: "NeurIPS 2026", domain: "Research", accent: "#18E6FF", role: "Tracks frontier ML papers, benchmarks, and publication strategy." },
  { slug: "research-papers", name: "Research Papers", domain: "Synthesis", accent: "#5AA7FF", role: "Extracts mechanisms, ablations, and reusable implementations from new papers." },
  { slug: "metaventions-ventures", name: "Ventures", domain: "Studio", accent: "#FF3DF2", role: "Incubates Metaventions AI product lines and venture architecture." },
  { slug: "network-intel", name: "Network Intel", domain: "Graph", accent: "#18E6FF", role: "Maps founder, investor, and researcher relationships with context-aware briefings." },
  { slug: "markets", name: "Markets", domain: "Capital", accent: "#00FFC6", role: "Monitors macro regimes, AI infrastructure supply chains, and market theses." },
  { slug: "ledger", name: "Ledger", domain: "Finance", accent: "#D7B26D", role: "Tracks studio capital allocation, runway discipline, and operating telemetry." },
  { slug: "algorithm", name: "Algorithm", domain: "Signal", accent: "#FF3DF2", role: "Refines public writing, distribution mechanics, and technical storytelling." },
  { slug: "career-ops", name: "Career Ops", domain: "Trajectory", accent: "#7B2CFF", role: "Aligns positioning, advisory conversations, and high-leverage leadership moves." },
  { slug: "meta-logistics", name: "Meta Logistics", domain: "Systems", accent: "#18E6FF", role: "Coordinates travel, schedules, hardware, and operational readiness." },
  { slug: "toronto-events", name: "Toronto & NYC", domain: "Field", accent: "#FF6B8A", role: "Surfaces builder gatherings, AI salons, and founder rooms across North America." },
  { slug: "gym-bro", name: "Performance", domain: "Biology", accent: "#00FFC6", role: "Maintains strength progression and recovery cadence for sustained execution." },
];

function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReduced(e.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);
  return reduced;
}

function SegmentedToggle<T extends string>({
  options,
  value,
  onChange,
  label,
}: {
  options: { id: T; label: string }[];
  value: T;
  onChange: (id: T) => void;
  label: string;
}) {
  return (
    <div role="group" aria-label={label} className="inline-flex rounded-lg border border-white/10 bg-white/[0.04] p-0.5">
      {options.map((o) => (
        <button
          key={o.id}
          type="button"
          aria-pressed={value === o.id}
          onClick={() => onChange(o.id)}
          className={`px-2.5 py-1 text-[10.5px] font-semibold uppercase tracking-[0.14em] rounded-md transition-colors ${
            value === o.id ? "bg-[#7B2CFF]/80 text-white" : "text-white/60 hover:text-white"
          }`}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

export function BlackAmethystIdentitySection({ isLight }: BlackAmethystIdentitySectionProps) {
  const reducedMotion = usePrefersReducedMotion();

  // Living portrait
  const [portrait, setPortrait] = useState<PortraitMode>("obsidian");
  const portraitRef = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const v = portraitRef.current;
    if (!v) return;
    if (reducedMotion) v.pause();
    else v.play().catch(() => {});
  }, [portrait, reducedMotion]);

  // Film + score
  const filmRef = useRef<HTMLVideoElement>(null);
  const scoreRef = useRef<HTMLAudioElement>(null);
  const [cut, setCut] = useState<CutMode>("directors");
  const [filmStarted, setFilmStarted] = useState(false);
  const [filmPlaying, setFilmPlaying] = useState(false);
  const [scorePlaying, setScorePlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const pendingSeek = useRef<number | null>(null);

  const playFilm = (at?: number) => {
    const v = filmRef.current;
    if (!v) return;
    if (typeof at === "number") {
      if (v.readyState >= 1) v.currentTime = at;
      else pendingSeek.current = at;
    }
    setFilmStarted(true);
    v.play().catch(() => {});
  };

  const resumeAfterSwitch = useRef(false);
  const switchCut = (next: CutMode) => {
    if (next === cut) return;
    const v = filmRef.current;
    if (v && filmStarted) {
      pendingSeek.current = v.currentTime;
      resumeAfterSwitch.current = !v.paused;
    }
    setCut(next);
  };

  // preload="none" never fetches a swapped source on its own, so load it explicitly once the film has started.
  useEffect(() => {
    const v = filmRef.current;
    if (!v || pendingSeek.current === null) return;
    v.load();
    if (resumeAfterSwitch.current) v.play().catch(() => {});
  }, [cut]);

  // Resume the swapped cut at the same timestamp.
  const onLoadedMetadata = () => {
    const v = filmRef.current;
    if (!v) return;
    if (pendingSeek.current !== null) {
      v.currentTime = pendingSeek.current;
      pendingSeek.current = null;
    }
  };

  const toggleScore = () => {
    const a = scoreRef.current;
    if (!a) return;
    if (a.paused) {
      filmRef.current?.pause();
      a.play().catch(() => {});
    } else {
      a.pause();
    }
  };

  // Fleet
  const [activeIdx, setActiveIdx] = useState(0);
  const active = FLEET[activeIdx];

  const activeChapter = CHAPTERS.reduce((acc, c, i) => (currentTime >= c.t ? i : acc), 0);

  const card = isLight
    ? "bg-white/75 border-gray-200/80 shadow-[0_18px_40px_-24px_rgba(76,29,149,0.35)]"
    : "bg-white/[0.025] border-white/[0.07]";
  const heading = isLight ? "text-gray-900" : "text-white";
  const body = isLight ? "text-gray-600" : "text-[#a3a3a3]";
  const kicker = isLight ? "text-[#6d28d9]" : "text-[#b794ff]";

  return (
    <section id="black-amethyst" aria-labelledby="black-amethyst-heading" className="relative py-20 px-6">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2 h-[60%] blur-3xl opacity-50"
        style={{
          background: isLight
            ? "radial-gradient(ellipse 55% 60% at 50% 50%, rgba(123,44,255,0.08), transparent 70%)"
            : "radial-gradient(ellipse 55% 60% at 50% 50%, rgba(123,44,255,0.16), transparent 70%)",
        }}
      />

      <div className="relative max-w-6xl mx-auto">
        <div className="text-center mb-10">
          <div className="flex items-center justify-center gap-2.5 mb-4">
            <img src="/black-amethyst/crest.webp" alt="" width={22} height={22} className="rounded-sm" />
            <span className={`text-[11px] font-semibold uppercase tracking-[0.2em] ${kicker}`}>
              Black Amethyst // Metaventions AI
            </span>
          </div>
          <h2 id="black-amethyst-heading" className={`text-3xl md:text-4xl font-bold tracking-tight ${heading}`}>
            One identity across the studio.
          </h2>
          <p className={`mt-4 max-w-xl mx-auto text-[14px] leading-relaxed ${body}`}>
            The same visual system now runs the Metaventions AI site, the Command MCP console, and this portfolio.
            Real portrait, real fleet, one 42-second film.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-4 md:gap-5">
          {/* Living portrait */}
          <figure className={`lg:col-span-2 flex flex-col rounded-2xl border overflow-hidden backdrop-blur-sm ${card}`}>
            <div className="flex items-center justify-between gap-3 px-4 py-2.5 bg-[#07060c] border-b border-white/10">
              <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-white/70">Live portrait</span>
              <SegmentedToggle
                label="Portrait style"
                value={portrait}
                onChange={setPortrait}
                options={(Object.keys(PORTRAITS) as PortraitMode[]).map((id) => ({ id, label: PORTRAITS[id].label }))}
              />
            </div>
            <div className="relative aspect-[4/5] lg:aspect-auto lg:flex-1 lg:min-h-0 bg-[#07060c]">
              <video
                key={portrait}
                ref={portraitRef}
                className="absolute inset-0 w-full h-full object-cover object-[50%_30%]"
                src={PORTRAITS[portrait].src}
                poster={PORTRAITS[portrait].poster}
                autoPlay={!reducedMotion}
                loop
                muted
                playsInline
                preload="metadata"
                aria-label={`Dico Angelo, ${PORTRAITS[portrait].label.toLowerCase()} portrait loop`}
              />
            </div>
            <figcaption className={`px-4 py-3 text-[12px] ${body}`}>
              Shot on DSLR. Lightly animated, never generated.
            </figcaption>
          </figure>

          {/* Brand film */}
          <div className={`lg:col-span-3 rounded-2xl border overflow-hidden backdrop-blur-sm flex flex-col ${card}`}>
            <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-2.5 bg-[#07060c] border-b border-white/10">
              <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-white/70">Brand film // 42s</span>
              <div className="flex flex-wrap items-center gap-2">
                <SegmentedToggle
                  label="Film cut"
                  value={cut}
                  onChange={switchCut}
                  options={(Object.keys(CUTS) as CutMode[]).map((id) => ({ id, label: CUTS[id].label }))}
                />
                <button
                  type="button"
                  onClick={toggleScore}
                  aria-pressed={scorePlaying}
                  className={`px-2.5 py-1 text-[10.5px] font-semibold uppercase tracking-[0.14em] rounded-lg border transition-colors ${
                    scorePlaying
                      ? "border-[#18E6FF]/60 text-[#18E6FF] bg-[#18E6FF]/10"
                      : "border-white/10 text-white/60 hover:text-white bg-white/[0.04]"
                  }`}
                >
                  {scorePlaying ? "Pause score" : "Preview Lyria 3.5 score"}
                </button>
              </div>
            </div>

            <div className="relative aspect-video bg-black">
              <video
                ref={filmRef}
                className="absolute inset-0 w-full h-full object-cover"
                src={CUTS[cut].src}
                poster="/black-amethyst/hero-constellation.webp"
                preload="none"
                playsInline
                controls={filmStarted}
                onLoadedMetadata={onLoadedMetadata}
                onPlay={() => {
                  setFilmStarted(true);
                  setFilmPlaying(true);
                  scoreRef.current?.pause();
                }}
                onPause={() => setFilmPlaying(false)}
                onEnded={() => setFilmPlaying(false)}
                onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
                aria-label={`Black Amethyst brand film, ${CUTS[cut].label}`}
              />
              {!filmPlaying && !filmStarted && (
                <button
                  type="button"
                  onClick={() => playFilm()}
                  className="group absolute inset-0 flex items-center justify-center"
                  aria-label={`Play the brand film, ${CUTS[cut].label}`}
                >
                  <span className="flex items-center gap-3 rounded-full border border-white/20 bg-black/40 backdrop-blur-md pl-2 pr-5 py-2 transition-transform group-hover:scale-105">
                    <span className="flex items-center justify-center w-10 h-10 rounded-full bg-[#7B2CFF]">
                      <svg aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" fill="white">
                        <path d="M7 4.5v15l13-7.5z" />
                      </svg>
                    </span>
                    <span className="text-[12px] font-semibold uppercase tracking-[0.16em] text-white">Play film</span>
                  </span>
                </button>
              )}
            </div>

            <ol className="grid grid-cols-2 sm:grid-cols-4 border-t border-white/10 bg-[#07060c]" aria-label="Chapters">
              {CHAPTERS.map((c, i) => {
                const on = filmStarted && activeChapter === i;
                return (
                  <li key={c.stamp}>
                    <button
                      type="button"
                      onClick={() => playFilm(c.t)}
                      aria-current={on ? "step" : undefined}
                      className={`w-full text-left px-4 py-3 border-white/10 transition-colors ${
                        i > 0 ? "sm:border-l" : ""
                      } ${i % 2 === 1 ? "border-l sm:border-l" : ""} ${i >= 2 ? "border-t sm:border-t-0" : ""} ${
                        on ? "bg-[#7B2CFF]/20" : "hover:bg-white/[0.04]"
                      }`}
                    >
                      <span className={`block font-mono text-[10.5px] ${on ? "text-[#18E6FF]" : "text-white/50"}`}>{c.stamp}</span>
                      <span className="block text-[12.5px] font-semibold text-white">{c.label}</span>
                    </button>
                  </li>
                );
              })}
            </ol>

            <audio
              ref={scoreRef}
              src={SCORE_SRC}
              preload="none"
              onPlay={() => setScorePlaying(true)}
              onPause={() => setScorePlaying(false)}
              onEnded={() => setScorePlaying(false)}
            />
          </div>
        </div>

        {/* 12-node fleet bar */}
        <div className={`mt-4 md:mt-5 rounded-2xl border overflow-hidden backdrop-blur-sm ${card}`}>
          <div
            className={`flex flex-wrap items-center justify-between gap-3 px-4 py-3 border-b ${
              isLight ? "border-gray-200/80" : "border-white/[0.07]"
            }`}
          >
            <span className={`flex items-center gap-2 text-[10.5px] font-semibold uppercase tracking-[0.18em] ${heading}`}>
              <span aria-hidden="true" className="w-1.5 h-1.5 rounded-full bg-[#18E6FF] shadow-[0_0_8px_#18E6FF]" />
              Agent fleet // 12 nodes
            </span>
            <a
              href={COMMAND_MCP_URL}
              target="_blank"
              rel="noopener noreferrer"
              className={`text-[11px] font-semibold hover:underline ${kicker}`}
            >
              Open Command MCP
            </a>
          </div>

          <div className="grid grid-cols-6 lg:grid-cols-12 gap-1.5 p-3" role="listbox" aria-label="Agent fleet" aria-activedescendant={`fleet-${active.slug}`}>
            {FLEET.map((n, i) => (
              <button
                key={n.slug}
                id={`fleet-${n.slug}`}
                type="button"
                role="option"
                aria-selected={i === activeIdx}
                onClick={() => setActiveIdx(i)}
                onMouseEnter={() => setActiveIdx(i)}
                onFocus={() => setActiveIdx(i)}
                className={`flex flex-col items-center gap-1.5 rounded-lg px-1 py-2 border transition-colors ${
                  i === activeIdx
                    ? isLight
                      ? "border-[#7B2CFF]/40 bg-[#7B2CFF]/[0.06]"
                      : "border-[#7B2CFF]/50 bg-[#7B2CFF]/[0.12]"
                    : "border-transparent hover:border-current/10"
                }`}
              >
                <img
                  src={`/black-amethyst/agents/av-${n.slug}.webp`}
                  alt=""
                  width={40}
                  height={40}
                  loading="lazy"
                  className="w-9 h-9 md:w-10 md:h-10 rounded-md object-cover bg-[#05070D] border border-white/10"
                />
                <span className={`text-[9.5px] md:text-[10px] font-medium leading-tight text-center truncate max-w-full ${body}`}>
                  {n.name}
                </span>
              </button>
            ))}
          </div>

          <div
            aria-live="polite"
            className={`flex items-start gap-3 px-4 py-3 border-t ${isLight ? "border-gray-200/80" : "border-white/[0.07]"}`}
          >
            <span className="mt-1 w-2 h-2 shrink-0 rounded-full" style={{ background: active.accent }} aria-hidden="true" />
            <p className={`text-[13px] leading-snug ${body}`}>
              <span className={`font-semibold ${heading}`}>{active.name}</span>
              <span className="mx-2 text-[10px] font-semibold uppercase tracking-[0.16em]" style={{ color: active.accent }}>
                {active.domain}
              </span>
              {active.role}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
