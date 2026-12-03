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
  current?: boolean;
}

const NODES: Node[] = [
  {
    href: "https://www.metaventionsai.com",
    kicker: "Studio",
    title: "Metaventions AI",
    body: "Independent AI research studio and experimental systems.",
    accent: "#7B2CFF",
  },
  {
    href: "https://metaventions-convergence.vercel.app",
    kicker: "Lab",
    title: "Convergence Lab",
    body: "Convergence research and orchestration workspace.",
    accent: "#18E6FF",
  },
  {
    href: "https://grokbot-command-mcp.vercel.app",
    kicker: "Console",
    title: "Black Amethyst Command MCP",
    body: "Live studio telemetry for the 12-node agent fleet and MCP UI cards.",
    accent: "#FF3DF2",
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
        <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4">
          {NODES.map((n) => {
            const base = `group relative flex h-full flex-col overflow-hidden rounded-2xl border p-5 backdrop-blur-sm transition-all duration-300 ${
              isLight
                ? "bg-white/75 border-gray-200/80"
                : "bg-[#07060c]/60 border-white/[0.08]"
            }`;
            const inner = (
              <>
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-5 -top-px h-px"
                  style={{ background: `linear-gradient(90deg, transparent, ${n.accent}${n.current ? "ff" : "80"}, transparent)` }}
                />
                <span className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.16em] mb-2" style={{ color: n.accent }}>
                  {n.current && (
                    <span aria-hidden="true" className="relative flex w-2 h-2">
                      <span className="absolute inline-flex h-full w-full rounded-full opacity-60 animate-ping motion-reduce:animate-none" style={{ background: n.accent }} />
                      <span className="relative inline-flex w-2 h-2 rounded-full" style={{ background: n.accent }} />
                    </span>
                  )}
                  {n.kicker}
                </span>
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
