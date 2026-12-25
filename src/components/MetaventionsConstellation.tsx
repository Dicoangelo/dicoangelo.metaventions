"use client";

interface MetaventionsConstellationProps {
  isLight: boolean;
}

interface Node {
  href: string;
  kicker: string;
  title: string;
  body: string;
  accent: string;
  icon?: string;
  current?: boolean;
}

const NODES: Node[] = [
  {
    href: "https://www.metaventionsai.com",
    kicker: "Studio",
    title: "Metaventions AI",
    body: "Independent AI research studio and sovereign systems.",
    accent: "#7B2CFF",
    icon: "/media/black-amethyst-crest.webp",
  },
  {
    href: "https://hq.metaventionsai.com/",
    kicker: "Control Plane",
    title: "Convergence HQ",
    body: "Live control plane, 8-node swappable orchestrator, and verification telemetry.",
    accent: "#18E6FF",
    icon: "/media/icon-control-plane.webp",
  },
  {
    href: "https://horizon.metaventionsai.com/",
    kicker: "Dispatches",
    title: "The Convergence Horizon",
    body: "13 verified frontier dispatches on formal-to-physical seams and deterministic control planes.",
    accent: "#A855F7",
    icon: "/media/icon-horizon.webp",
  },
  {
    href: "https://index.metaventionsai.com/",
    kicker: "Workbench",
    title: "Harness Index",
    body: "Zero-dependency Ed25519 + Merkle-signed agent harness index (81 specs, 436 edges, 17 remote MCP tools).",
    accent: "#38BDF8",
  },
  {
    href: "https://dicoangelo.metaventionsai.com",
    kicker: "You are here",
    title: "Dico Angelo Portfolio",
    body: "Revenue technology, career record, research, and community presence.",
    accent: "#00FFC6",
    current: true,
  },
];

export function MetaventionsConstellation({ isLight }: MetaventionsConstellationProps) {
  return (
    <nav aria-labelledby="constellation-heading" className="relative pb-16 px-6">
      <div className="relative max-w-6xl mx-auto">
        <p
          id="constellation-heading"
          className={`mb-4 text-[11px] font-semibold uppercase tracking-[0.2em] ${
            isLight ? "text-[#6d28d9]" : "text-[#b794ff]"
          }`}
        >
          The Metaventions constellation
        </p>
        <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 md:gap-4">
          {NODES.map((n) => {
            const base = `ba-v5-card group relative flex h-full flex-col overflow-hidden p-5`;
            const inner = (
              <>
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-5 -top-px h-px"
                  style={{ background: `linear-gradient(90deg, transparent, ${n.accent}${n.current ? "ff" : "80"}, transparent)` }}
                />
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.16em]" style={{ color: n.accent }}>
                    {n.current && (
                      <span aria-hidden="true" className="relative flex w-2 h-2">
                        <span className="absolute inline-flex h-full w-full rounded-full opacity-60 animate-ping motion-reduce:animate-none" style={{ background: n.accent }} />
                        <span className="relative inline-flex w-2 h-2 rounded-full" style={{ background: n.accent }} />
                      </span>
                    )}
                    {n.kicker}
                  </span>
                  {n.icon && (
                    <img
                      src={n.icon}
                      alt=""
                      aria-hidden="true"
                      width={22}
                      height={22}
                      loading="lazy"
                      decoding="async"
                      className="h-[22px] w-[22px] rounded-md object-cover bg-[#050508] ring-1 ring-white/15 shrink-0"
                    />
                  )}
                </div>
                <span className={`text-[15px] font-bold tracking-tight leading-tight mb-1.5 ${isLight ? "text-gray-900" : "text-white"}`}>
                  {n.title}
                </span>
                <span className={`text-[12.5px] leading-snug ${isLight ? "text-gray-600" : "text-[#a3a3a3]"}`}>{n.body}</span>
              </>
            );
            return (
              <li key={n.href}>
                {n.current ? (
                  <div aria-current="page" className={`${base} ${isLight ? "ring-1 ring-[#00b894]/30" : "ring-1 ring-[#00FFC6]/25"}`}>
                    {inner}
                  </div>
                ) : (
                  <a
                    href={n.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`${base} hover:-translate-y-0.5 ${
                      isLight ? "hover:border-[#7B2CFF]/35" : "hover:border-white/20"
                    }`}
                  >
                    {inner}
                  </a>
                )}
              </li>
            );
          })}
        </ul>
      </div>
    </nav>
  );
}
