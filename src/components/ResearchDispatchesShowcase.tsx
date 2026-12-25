"use client";

import { useEffect, useState } from "react";

interface ResearchDispatchesShowcaseProps {
  isLight: boolean;
}

interface HorizonViewsResponse {
  ok?: boolean;
  total_views?: number;
  article_views?: number;
  index_views?: number;
  counts?: Record<string, number>;
}

interface ReadershipState {
  status: "fallback" | "live";
  totalViews: number;
  articleViews: number;
  counts: Record<string, number>;
}

const HORIZON_VIEWS_ENDPOINT = "https://horizon.metaventionsai.com/api/horizon/views";
const VERIFIED_DISPATCH_COUNT = 13;

const STATIC_FALLBACK: ReadershipState = {
  status: "fallback",
  totalViews: 34,
  articleViews: 26,
  counts: {
    "2026-12-25-seamforge-v03-closing-formal-physical-seam": 8,
    "2026-12-24-proof-carrying-science-formal-kernels-physical-reality": 1,
    "2026-12-22-cross-silo-compiler-qldpc-cavity-osd-dc-kv-cache": 2,
  },
};

const SEAMFORGE_AUDITORS = [
  "audit-lean",
  "audit-stim",
  "wrap-ccx",
  "wrap-openfoam",
  "audit-abaqus",
] as const;

const PINFORGE_SPECS = [
  "CavityOSD C++17",
  "SEAMFORGE_V03_OPT",
  "d_Z=d_X=6/10/11",
  "7B Triton/MLX KV-cache",
] as const;

const FEATURED_DISPATCHES = [
  {
    slug: "2026-12-25-seamforge-v03-closing-formal-physical-seam",
    date: "Dec 25",
    title: "SeamForge: Closing the Formal-to-Physical Seam",
    href: "https://horizon.metaventionsai.com/horizon/2026-12-25-seamforge-v03-closing-formal-physical-seam",
  },
  {
    slug: "2026-12-24-proof-carrying-science-formal-kernels-physical-reality",
    date: "Dec 24",
    title: "Proof-Carrying Science: Formal Kernels & Physical Reality",
    href: "https://horizon.metaventionsai.com/horizon/2026-12-24-proof-carrying-science-formal-kernels-physical-reality",
  },
  {
    slug: "2026-12-22-cross-silo-compiler-qldpc-cavity-osd-dc-kv-cache",
    date: "Dec 22",
    title: "Cross-Silo Compiler: qLDPC CavityOSD & KV-Cache",
    href: "https://horizon.metaventionsai.com/horizon/2026-12-22-cross-silo-compiler-qldpc-cavity-osd-dc-kv-cache",
  },
] as const;

function ArrowUpRight({ className = "w-3.5 h-3.5" }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      viewBox="0 0 24 24"
    >
      <path strokeLinecap="round" strokeLinejoin="round" d="M7 17 17 7M9 7h8v8" />
    </svg>
  );
}

export default function ResearchDispatchesShowcase({
  isLight,
}: ResearchDispatchesShowcaseProps) {
  const [readership, setReadership] = useState<ReadershipState>(STATIC_FALLBACK);

  useEffect(() => {
    let active = true;
    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), 4500);

    async function hydrateHorizonViews() {
      try {
        const res = await fetch(HORIZON_VIEWS_ENDPOINT, {
          cache: "no-store",
          signal: controller.signal,
          headers: { Accept: "application/json" },
        });
        if (!res.ok) return;
        const data = (await res.json()) as HorizonViewsResponse;
        if (!active || !data || typeof data.total_views !== "number") return;

        setReadership({
          status: "live",
          totalViews: data.total_views,
          articleViews:
            typeof data.article_views === "number"
              ? data.article_views
              : STATIC_FALLBACK.articleViews,
          counts:
            data.counts && typeof data.counts === "object"
              ? data.counts
              : STATIC_FALLBACK.counts,
        });
      } catch {
        // Keep static baseline cleanly when offline or blocked.
      } finally {
        window.clearTimeout(timeoutId);
      }
    }

    hydrateHorizonViews();

    return () => {
      active = false;
      window.clearTimeout(timeoutId);
      controller.abort();
    };
  }, []);

  const mutedText = isLight ? "text-gray-600" : "text-[#9ca3af]";
  const subtleText = isLight ? "text-gray-500" : "text-[#8b92a7]";
  const headingText = isLight ? "text-gray-950" : "text-[#f3f4f6]";
  const metricCellSurface = isLight
    ? "bg-slate-50/90 border-indigo-200/60"
    : "bg-white/[0.03] border-white/[0.08]";
  const chipSurface = isLight
    ? "bg-indigo-50/90 border-indigo-200/80 text-indigo-900"
    : "bg-[#151726]/90 border-[#a855f7]/25 text-[#e9d5ff]";
  const cyanChipSurface = isLight
    ? "bg-sky-50/90 border-sky-200/80 text-sky-900"
    : "bg-[#0e1a29]/90 border-[#38bdf8]/25 text-[#bae6fd]";

  return (
    <section
      id="research"
      aria-labelledby="research-showcase-heading"
      className={`ba-v5-section py-12 sm:py-16 px-4 sm:px-6 border-t ${
        isLight ? "border-gray-200/80" : "border-white/[0.07]"
      }`}
    >
      <div className="max-w-5xl mx-auto">
        {/* Section Header + Verified Research Identity */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-5 mb-9">
          <div className="min-w-0">
            <p
              className={`text-[11px] font-mono font-semibold uppercase tracking-[0.2em] mb-2.5 ${
                isLight ? "text-[#5b21b6]" : "text-[#c084fc]"
              }`}
            >
              Open-Source Research &amp; Dispatches
            </p>
            <h2
              id="research-showcase-heading"
              className={`text-2xl sm:text-3xl font-bold tracking-[-0.025em] ${headingText}`}
            >
              Formal compilers, qLDPC kernels, and verified dispatches.
            </h2>
            <p className={`mt-2.5 text-[14.5px] leading-relaxed max-w-2xl ${mutedText}`}>
              Open-source verification tooling and technical field notes published through Metaventions AI. Every release ships with reproducible benchmarks and signed artifacts.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <a
              href="https://orcid.org/0009-0001-6291-7311"
              target="_blank"
              rel="noopener noreferrer"
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[11.5px] font-mono tabular-nums transition-colors ${
                isLight
                  ? "bg-white border-gray-200 text-gray-800 hover:border-indigo-400"
                  : "bg-[#10111B]/85 border-white/[0.12] text-[#d1d5db] hover:border-[#a855f7]/60 hover:text-white"
              }`}
            >
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" aria-hidden="true" />
              <span>ORCID 0009-0001-6291-7311</span>
              <ArrowUpRight className="w-3 h-3 opacity-70" />
            </a>
            <a
              href="https://github.com/Dicoangelo"
              target="_blank"
              rel="noopener noreferrer"
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[11.5px] font-mono transition-colors ${
                isLight
                  ? "bg-white border-gray-200 text-gray-800 hover:border-indigo-400"
                  : "bg-[#10111B]/85 border-white/[0.12] text-[#d1d5db] hover:border-[#38bdf8]/60 hover:text-white"
              }`}
            >
              <span>GitHub @Dicoangelo</span>
              <ArrowUpRight className="w-3 h-3 opacity-70" />
            </a>
          </div>
        </div>

        {/* 2-Row Black Amethyst v5 Bento Showcase */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5">
          {/* FLAGSHIP 1: SeamForge v0.4.0 */}
          <article className="ba-v5-card lg:col-span-7 flex flex-col justify-between p-5 sm:p-6 min-w-0">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                <span
                  className={`text-[10.5px] font-mono font-semibold uppercase tracking-[0.18em] ${
                    isLight ? "text-[#6d28d9]" : "text-[#c084fc]"
                  }`}
                >
                  Counterexample Compiler
                </span>
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-mono font-semibold tabular-nums ${chipSurface}`}
                >
                  <span className="h-1.5 w-1.5 rounded-full bg-[#a855f7]" aria-hidden="true" />
                  <span>v0.4.0</span>
                </span>
              </div>

              <h3 className={`text-xl sm:text-[22px] font-bold tracking-tight ${headingText}`}>
                SeamForge v0.4.0
              </h3>
              <p className={`mt-2 text-[14px] leading-relaxed ${mutedText}`}>
                Formal-to-physical counterexample compiler bridging machine-checked proofs and real physics solvers, backed by a 1.35M-shot qLDPC showdown and 46 signed verification receipts.
              </p>

              {/* Tabular-nums Metrics */}
              <div className="mt-4 grid grid-cols-3 gap-2 sm:gap-2.5">
                <div className={`rounded-xl border px-3 py-2.5 min-w-0 ${metricCellSurface}`}>
                  <p
                    className={`text-base sm:text-lg font-bold font-mono tabular-nums leading-tight ${
                      isLight ? "text-[#5b21b6]" : "text-[#c084fc]"
                    }`}
                  >
                    73+25
                  </p>
                  <p className={`mt-1 text-[11px] leading-snug ${subtleText}`}>
                    Lean 4.12 theorems
                  </p>
                </div>
                <div className={`rounded-xl border px-3 py-2.5 min-w-0 ${metricCellSurface}`}>
                  <p
                    className={`text-base sm:text-lg font-bold font-mono tabular-nums leading-tight ${
                      isLight ? "text-[#0369a1]" : "text-[#38bdf8]"
                    }`}
                  >
                    1.35M
                  </p>
                  <p className={`mt-1 text-[11px] leading-snug ${subtleText}`}>
                    Shot qLDPC showdown
                  </p>
                </div>
                <div className={`rounded-xl border px-3 py-2.5 min-w-0 ${metricCellSurface}`}>
                  <p
                    className={`text-base sm:text-lg font-bold font-mono tabular-nums leading-tight ${
                      isLight ? "text-emerald-700" : "text-emerald-400"
                    }`}
                  >
                    46
                  </p>
                  <p className={`mt-1 text-[11px] leading-snug ${subtleText}`}>
                    Ed25519+Merkle receipts
                  </p>
                </div>
              </div>

              {/* 5 Universal Drop-In CLI Auditors */}
              <div className="mt-4">
                <p className={`text-[10.5px] font-mono uppercase tracking-[0.14em] mb-2 ${subtleText}`}>
                  5 universal drop-in CLI auditors
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {SEAMFORGE_AUDITORS.map((cmd) => (
                    <code
                      key={cmd}
                      className={`rounded-lg border px-2.5 py-1 text-[11.5px] font-mono ${chipSurface}`}
                    >
                      {cmd}
                    </code>
                  ))}
                </div>
              </div>
            </div>

            <div className="mt-5 pt-4 border-t border-current/10 flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-3">
                <a
                  href="https://github.com/Dicoangelo/seamforge/releases/tag/v0.4.0"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-[12.5px] font-semibold text-white transition-transform duration-200 hover:-translate-y-0.5"
                  style={{
                    background: "linear-gradient(135deg, #7c3aed 0%, #a855f7 60%, #0284c7 100%)",
                    boxShadow: "0 10px 24px -10px rgba(168, 85, 247, 0.7)",
                  }}
                >
                  <span>Release v0.4.0</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </a>
                <a
                  href="https://github.com/Dicoangelo/seamforge"
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`inline-flex items-center gap-1 text-[12.5px] font-semibold transition-colors ${
                    isLight ? "text-[#4f46e5] hover:text-[#312e81]" : "text-[#bae6fd] hover:text-white"
                  }`}
                >
                  <span>Source Repo</span>
                  <ArrowUpRight className="w-3 h-3" />
                </a>
              </div>
              <span className={`text-[11px] font-mono ${subtleText}`}>Lean 4.12 · Ed25519</span>
            </div>
          </article>

          {/* FLAGSHIP 2: PinForge v1.6.0 */}
          <article className="ba-v5-card lg:col-span-5 flex flex-col justify-between p-5 sm:p-6 min-w-0">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                <span
                  className={`text-[10.5px] font-mono font-semibold uppercase tracking-[0.18em] ${
                    isLight ? "text-[#0369a1]" : "text-[#38bdf8]"
                  }`}
                >
                  qLDPC &amp; Inference Kernels
                </span>
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-mono font-semibold tabular-nums ${cyanChipSurface}`}
                >
                  <span className="h-1.5 w-1.5 rounded-full bg-[#38bdf8]" aria-hidden="true" />
                  <span>v1.6.0</span>
                </span>
              </div>

              <h3 className={`text-xl sm:text-[22px] font-bold tracking-tight ${headingText}`}>
                PinForge v1.6.0
              </h3>
              <p className={`mt-2 text-[14px] leading-relaxed ${mutedText}`}>
                CavityOSD C++17 qLDPC decoder compiled with <code className="text-[12.5px]">SEAMFORGE_V03_OPT</code> across <code className="text-[12.5px]">d_Z=d_X=6/10/11</code> codes, paired with a 7B Triton/MLX KV-cache engine.
              </p>

              {/* Tabular-nums Metrics */}
              <div className="mt-4 grid grid-cols-2 gap-2.5">
                <div className={`rounded-xl border px-3 py-2.5 min-w-0 ${metricCellSurface}`}>
                  <p
                    className={`text-base sm:text-lg font-bold font-mono tabular-nums leading-tight ${
                      isLight ? "text-[#0369a1]" : "text-[#38bdf8]"
                    }`}
                  >
                    6 / 10 / 11
                  </p>
                  <p className={`mt-1 text-[11px] leading-snug ${subtleText}`}>
                    d_Z = d_X qLDPC distances
                  </p>
                </div>
                <div className={`rounded-xl border px-3 py-2.5 min-w-0 ${metricCellSurface}`}>
                  <p
                    className={`text-base sm:text-lg font-bold font-mono tabular-nums leading-tight ${
                      isLight ? "text-[#5b21b6]" : "text-[#c084fc]"
                    }`}
                  >
                    7B KV-Cache
                  </p>
                  <p className={`mt-1 text-[11px] leading-snug ${subtleText}`}>
                    Triton / MLX kernels
                  </p>
                </div>
              </div>

              {/* Spec Chips */}
              <div className="mt-4 flex flex-wrap gap-1.5">
                {PINFORGE_SPECS.map((spec) => (
                  <span
                    key={spec}
                    className={`rounded-lg border px-2.5 py-1 text-[11px] font-mono tabular-nums ${cyanChipSurface}`}
                  >
                    {spec}
                  </span>
                ))}
              </div>
            </div>

            <div className="mt-5 pt-4 border-t border-current/10 flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-3">
                <a
                  href="https://github.com/Dicoangelo/pinforge/releases/tag/v1.6.0"
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-[12.5px] font-semibold transition-all duration-200 hover:-translate-y-0.5 ${
                    isLight
                      ? "bg-sky-600 border-sky-600 text-white hover:bg-sky-700"
                      : "bg-[#38bdf8]/15 border-[#38bdf8]/40 text-[#e0f2fe] hover:bg-[#38bdf8]/25"
                  }`}
                >
                  <span>Release v1.6.0</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </a>
                <a
                  href="https://github.com/Dicoangelo/pinforge"
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`inline-flex items-center gap-1 text-[12.5px] font-semibold transition-colors ${
                    isLight ? "text-[#4f46e5] hover:text-[#312e81]" : "text-[#c4b5fd] hover:text-white"
                  }`}
                >
                  <span>Source Repo</span>
                  <ArrowUpRight className="w-3 h-3" />
                </a>
              </div>
              <span className={`text-[11px] font-mono ${subtleText}`}>C++17 · MLX</span>
            </div>
          </article>

          {/* FLAGSHIP 3: The Convergence Horizon (Live Hydrated Readership) */}
          <article className="ba-v5-card lg:col-span-7 flex flex-col justify-between p-5 sm:p-6 min-w-0">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                <span
                  className={`text-[10.5px] font-mono font-semibold uppercase tracking-[0.18em] ${
                    isLight ? "text-[#6d28d9]" : "text-[#c084fc]"
                  }`}
                >
                  Frontier Dispatches
                </span>
                <span
                  aria-live="polite"
                  className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-mono tabular-nums ${
                    readership.status === "live"
                      ? isLight
                        ? "bg-emerald-50 border-emerald-200 text-emerald-800"
                        : "bg-emerald-500/15 border-emerald-400/35 text-emerald-300"
                      : isLight
                        ? "bg-slate-100 border-slate-200 text-slate-700"
                        : "bg-white/[0.05] border-white/[0.12] text-[#cbd5e1]"
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className={`h-1.5 w-1.5 rounded-full ${
                      readership.status === "live"
                        ? "bg-emerald-400 motion-safe:animate-pulse"
                        : "bg-[#a855f7]"
                    }`}
                  />
                  <span>
                    {readership.status === "live" ? "Live readership" : "Cached readership"} ·{" "}
                    {readership.totalViews.toLocaleString()} views
                  </span>
                </span>
              </div>

              <h3 className={`text-xl sm:text-[22px] font-bold tracking-tight ${headingText}`}>
                The Convergence Horizon
              </h3>
              <p className={`mt-2 text-[14px] leading-relaxed ${mutedText}`}>
                13 verified frontier dispatches mapping formal-to-physical verification boundaries, deterministic harnesses, and inference bottlenecks.
              </p>

              {/* Readership Telemetry Strip */}
              <div className="mt-4 grid grid-cols-3 gap-2 sm:gap-2.5">
                <div className={`rounded-xl border px-3 py-2.5 min-w-0 ${metricCellSurface}`}>
                  <p
                    className={`text-base sm:text-lg font-bold font-mono tabular-nums leading-tight ${
                      isLight ? "text-[#5b21b6]" : "text-[#c084fc]"
                    }`}
                  >
                    {VERIFIED_DISPATCH_COUNT}
                  </p>
                  <p className={`mt-1 text-[11px] leading-snug ${subtleText}`}>
                    Verified dispatches
                  </p>
                </div>
                <div className={`rounded-xl border px-3 py-2.5 min-w-0 ${metricCellSurface}`}>
                  <p
                    className={`text-base sm:text-lg font-bold font-mono tabular-nums leading-tight ${
                      isLight ? "text-[#0369a1]" : "text-[#38bdf8]"
                    }`}
                  >
                    {readership.totalViews.toLocaleString()}
                  </p>
                  <p className={`mt-1 text-[11px] leading-snug ${subtleText}`}>
                    Total reads
                  </p>
                </div>
                <div className={`rounded-xl border px-3 py-2.5 min-w-0 ${metricCellSurface}`}>
                  <p
                    className={`text-base sm:text-lg font-bold font-mono tabular-nums leading-tight ${
                      isLight ? "text-emerald-700" : "text-emerald-400"
                    }`}
                  >
                    {readership.articleViews.toLocaleString()}
                  </p>
                  <p className={`mt-1 text-[11px] leading-snug ${subtleText}`}>
                    Article reads
                  </p>
                </div>
              </div>

              {/* Recent Verified Dispatches */}
              <ul className="mt-4 space-y-2">
                {FEATURED_DISPATCHES.map((dispatch) => {
                  const views = readership.counts[dispatch.slug];
                  return (
                    <li key={dispatch.slug}>
                      <a
                        href={dispatch.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={`group flex items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5 text-[13px] transition-colors ${
                          isLight
                            ? "bg-white/90 border-gray-200/80 hover:border-indigo-400"
                            : "bg-white/[0.025] border-white/[0.07] hover:border-[#a855f7]/50 hover:bg-white/[0.05]"
                        }`}
                      >
                        <span className="flex items-center gap-2.5 min-w-0">
                          <span className={`text-[11px] font-mono tabular-nums shrink-0 ${subtleText}`}>
                            {dispatch.date}
                          </span>
                          <span className={`font-medium truncate ${headingText}`}>
                            {dispatch.title}
                          </span>
                        </span>
                        <span className="inline-flex items-center gap-1.5 shrink-0">
                          {typeof views === "number" && (
                            <span className={`text-[11px] font-mono tabular-nums ${subtleText}`}>
                              {views} {views === 1 ? "read" : "reads"}
                            </span>
                          )}
                          <ArrowUpRight className="w-3.5 h-3.5 opacity-60 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                        </span>
                      </a>
                    </li>
                  );
                })}
              </ul>
            </div>

            <div className="mt-5 pt-4 border-t border-current/10 flex flex-wrap items-center justify-between gap-3">
              <a
                href="https://horizon.metaventionsai.com/"
                target="_blank"
                rel="noopener noreferrer"
                className={`inline-flex items-center gap-1.5 text-[13px] font-semibold transition-colors ${
                  isLight ? "text-[#5b21b6] hover:text-[#3b0764]" : "text-[#c084fc] hover:text-white"
                }`}
              >
                <span>Explore all 13 dispatches</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </a>
              <span className={`text-[11px] font-mono ${subtleText}`}>horizon.metaventionsai.com</span>
            </div>
          </article>

          {/* FLAGSHIP 4: Harness Index & Control Plane */}
          <article className="ba-v5-card lg:col-span-5 flex flex-col justify-between p-5 sm:p-6 min-w-0">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                <span
                  className={`text-[10.5px] font-mono font-semibold uppercase tracking-[0.18em] ${
                    isLight ? "text-[#0369a1]" : "text-[#38bdf8]"
                  }`}
                >
                  Verification Workbench
                </span>
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-mono font-semibold tabular-nums ${cyanChipSurface}`}
                >
                  <span className="h-1.5 w-1.5 rounded-full bg-[#38bdf8]" aria-hidden="true" />
                  <span>v0.4.0 · 0 deps</span>
                </span>
              </div>

              <h3 className={`text-xl sm:text-[22px] font-bold tracking-tight ${headingText}`}>
                Harness Index v0.4.0
              </h3>
              <p className={`mt-2 text-[14px] leading-relaxed ${mutedText}`}>
                Zero-dependency Ed25519 + per-entry RFC 6962 Merkle-signed Model-7 agent harness graph with conflict-free stack recommendation, DAG validation, and 17 remote MCP tools + 3 prompts.
              </p>

              <div className="mt-4 grid grid-cols-2 gap-2.5">
                <div className={`rounded-xl border px-3 py-2.5 min-w-0 ${metricCellSurface}`}>
                  <p
                    className={`text-base sm:text-lg font-bold font-mono tabular-nums leading-tight ${
                      isLight ? "text-[#0369a1]" : "text-[#38bdf8]"
                    }`}
                  >
                    81 / 436
                  </p>
                  <p className={`mt-1 text-[11px] leading-snug ${subtleText}`}>
                    Specs &amp; typed edges
                  </p>
                </div>
                <div className={`rounded-xl border px-3 py-2.5 min-w-0 ${metricCellSurface}`}>
                  <p
                    className={`text-base sm:text-lg font-bold font-mono tabular-nums leading-tight ${
                      isLight ? "text-[#5b21b6]" : "text-[#c084fc]"
                    }`}
                  >
                    17 MCP
                  </p>
                  <p className={`mt-1 text-[11px] leading-snug ${subtleText}`}>
                    Tools + 3 prompts · 97/97 live
                  </p>
                </div>
              </div>

              {/* Ecosystem Direct Links */}
              <div className="mt-4 space-y-2">
                {[
                  {
                    label: "Harness Index",
                    meta: "index.metaventionsai.com",
                    href: "https://index.metaventionsai.com/",
                  },
                  {
                    label: "Convergence HQ",
                    meta: "hq.metaventionsai.com",
                    href: "https://hq.metaventionsai.com/",
                  },
                  {
                    label: "Metaventions AI",
                    meta: "www.metaventionsai.com",
                    href: "https://www.metaventionsai.com",
                  },
                ].map((node) => (
                  <a
                    key={node.href}
                    href={node.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`group flex items-center justify-between gap-2 rounded-xl border px-3.5 py-2.5 text-[13px] transition-colors ${
                      isLight
                        ? "bg-white/90 border-gray-200/80 hover:border-sky-400"
                        : "bg-white/[0.025] border-white/[0.07] hover:border-[#38bdf8]/50 hover:bg-white/[0.05]"
                    }`}
                  >
                    <span className={`font-semibold ${headingText}`}>{node.label}</span>
                    <span className="inline-flex items-center gap-1.5 min-w-0">
                      <span className={`text-[11px] font-mono truncate ${subtleText}`}>
                        {node.meta}
                      </span>
                      <ArrowUpRight className="w-3.5 h-3.5 shrink-0 opacity-60 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </span>
                  </a>
                ))}
              </div>
            </div>

            <div className="mt-5 pt-4 border-t border-current/10 flex items-center justify-between gap-3">
              <a
                href="https://index.metaventionsai.com/"
                target="_blank"
                rel="noopener noreferrer"
                className={`inline-flex items-center gap-1.5 text-[13px] font-semibold transition-colors ${
                  isLight ? "text-[#0369a1] hover:text-[#0c4a6e]" : "text-[#38bdf8] hover:text-white"
                }`}
              >
                <span>Open Harness Index</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </a>
              <span className={`text-[11px] font-mono ${subtleText}`}>Provenance</span>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}
