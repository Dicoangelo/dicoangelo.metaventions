"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ThemeToggle, useTheme } from "@/components/ThemeProvider";
import SkipToContent from "@/components/SkipToContent";
import QrCardView from "@/components/QrCardView";
import FounderAuraPortrait from "@/components/FounderAuraPortrait";
import ResearchDispatchesShowcase from "@/components/ResearchDispatchesShowcase";
import { CURRENT_ROLE } from "@/lib/current-role";

const FULL_ACCESS_HASHES = new Set([
  "ask",
  "analyze",
  "proof",
  "arena",
  "projects",
  "timeline",
  "skills",
  "clients",
  "testimonials",
  "resume",
  "deep-dive",
  "bridge",
  "in-the-field",
  "ucw-insights",
  "systems",
]);

const PROOF_TILES = [
  {
    value: "EZRA",
    label: "Revenue Technology Manager",
    sub: "Adecco Group · since Jun 2026",
    accent: "#10b981",
  },
  {
    value: "$800M+",
    label: "Shared Pipeline Registered",
    sub: "Contentsquare · 3-person team",
    accent: "#6366f1",
  },
  {
    value: "NeurIPS '26",
    label: "LP4FM Workshop Poster",
    sub: "Accepted co-author · Sydney",
    accent: "#a855f7",
  },
  {
    value: "240+",
    label: "Industry Events & Rooms",
    sub: "10+ cities · Toronto hub",
    accent: "#38bdf8",
  },
];

const CAREER_ROLES = [
  {
    period: "Jun 2026 - Present",
    company: CURRENT_ROLE.company,
    role: CURRENT_ROLE.title,
    location: CURRENT_ROLE.location,
    summary:
      "Manage revenue platforms, integrations, AI-enabled workflows, and seller enablement across EZRA's go-to-market stack.",
    current: true,
  },
  {
    period: "Nov 2025 - Present",
    company: "Metaventions AI",
    role: "Founder (Concurrent Independent Practice)",
    location: "Remote",
    summary:
      "Specify, direct, test, and deploy practical AI workflows and research systems including ResearchGravity, UCW, Career Board, and SBC Inspector.",
    current: false,
  },
  {
    period: "May 2023 - Nov 2025",
    company: "Contentsquare",
    role: "Sr. Partner Systems & Operations Specialist",
    location: "Paris / Remote",
    summary:
      "Ran partner systems, reporting, enablement, and 2,500+ cloud marketplace deal registrations (97% approval) on a three-person alliance team ($800M+ shared pipeline TCV; $30M+ marketplace program over 30 months).",
    current: false,
  },
  {
    period: "Jun 2020 - May 2023",
    company: "Rocket Mortgage Canada",
    role: "Product Operations Specialist",
    location: "Windsor, ON",
    summary:
      "Supported Salesforce workflows, reporting, onboarding, product rollouts, and quality evaluation processes for a 45-agent operation through the Edison Financial rebrand.",
    current: false,
  },
];

const HIGHLIGHTS = [
  {
    kicker: "Revenue Systems",
    title: "Connected GTM & Partner Ops",
    body: "Salesforce, AWS ACE, Microsoft Partner Center, Suger, PartnerStack, Crossbeam, and AI automation wired for real adoption rather than shelfware.",
    accent: "#6366f1",
    links: [
      { label: "Outcomes & attribution", href: "/full#proof", external: false },
      { label: "Resume (PDF)", href: "/Dico_Angelo_Resume.pdf", external: false, download: true },
    ],
  },
  {
    kicker: "Published Research",
    title: "NeurIPS 2026 · LP4FM Poster",
    body: "Co-authored \"Can Prompting Reliably Close the Sentence-Length Dispersion Gap?\" with Vittoria Lanzo. Accepted workshop poster evaluating 27,000 generations across 9 model families.",
    accent: "#a855f7",
    links: [
      { label: "Research & Rhythm Lab", href: "https://burstiness-research.metaventionsai.com", external: true },
      { label: "OpenReview", href: "https://openreview.net/forum?id=1E20ig92Zi", external: true },
      { label: "Hugging Face", href: "https://huggingface.co/datasets/burstiness-engine/sentence-length-dispersion", external: true },
    ],
  },
  {
    kicker: "Independent Studio",
    title: "Metaventions AI Builds",
    body: "Hands-on AI-assisted engineering from plain-English specification through review and deployment: ResearchGravity, Universal Cognitive Wallet, Career Board, and SBC Inspector.",
    accent: "#38bdf8",
    links: [
      { label: "Metaventions AI", href: "https://www.metaventionsai.com", external: true },
      { label: "HQ", href: "https://hq.metaventionsai.com/", external: true },
      { label: "Horizon", href: "https://horizon.metaventionsai.com/", external: true },
      { label: "GitHub", href: "https://github.com/Dicoangelo", external: true },
    ],
  },
];

const ROOM_PHOTOS = [
  {
    src: "/gallery/feature.webp",
    alt: "Dico at the Catalyst Summit ballroom table with partner peers",
    caption: "Catalyst Summit",
    meta: "Seattle · 2025",
    unoptimized: false,
    position: "object-center",
  },
  {
    src: "/gallery/photo-07.webp",
    alt: "Dico in front of AWS letters at AWS Summit Los Angeles",
    caption: "AWS Summit",
    meta: "Los Angeles · 2024",
    unoptimized: false,
    position: "object-[50%_40%]",
  },
  {
    src: "/gallery/photo-25.webp",
    alt: "Dico at the Cayman-Canada Summit in Toronto",
    caption: "Cayman-Canada Summit",
    meta: "Toronto · 2026",
    unoptimized: true,
    position: "object-[50%_32%]",
  },
  {
    src: "/gallery/photo-20.webp",
    alt: "Dico beside the Snowflake mascot at Snowflake World Tour",
    caption: "Snowflake World Tour",
    meta: "In the field",
    unoptimized: true,
    position: "object-[50%_34%]",
  },
  {
    src: "/gallery/photo-27.webp",
    alt: "Dico on the Toronto waterfront wearing a Blockchain Futurist Conference badge",
    caption: "Blockchain Futurist",
    meta: "Toronto · 2026",
    unoptimized: true,
    position: "object-[50%_68%]",
  },
];

const FULL_ACCESS_MODULES = [
  {
    title: "Ask Me Anything (AI + Voice)",
    detail: "Chat or speak directly with an interactive guide grounded in my verified profile.",
  },
  {
    title: "JD Fit Analyzer",
    detail: "Paste a role description to inspect mapped strengths and discussion areas.",
  },
  {
    title: "240+ Events & Field Gallery",
    detail: "Searchable multi-year event index, dual photo marquees, and full career timeline.",
  },
  {
    title: "Full Projects, Clients & Deep Dives",
    detail: "Complete builds, client showcases, skills matrix, and architecture pages.",
  },
];

const SOCIAL_LINKS = [
  { label: "LinkedIn", href: "https://www.linkedin.com/in/dico-angelo/" },
  { label: "GitHub", href: "https://github.com/Dicoangelo" },
  { label: "ORCID", href: "https://orcid.org/0009-0001-6291-7311" },
  { label: "X", href: "https://x.com/dicoangelo" },
  { label: "Metaventions AI", href: "https://www.metaventionsai.com" },
];

const NAV_SECTIONS = [
  { id: "research", label: "Research" },
  { id: "career", label: "Experience" },
  { id: "highlights", label: "Highlights" },
  { id: "contact", label: "Contact" },
] as const;

const ECOSYSTEM_LINKS = [
  { label: "Metaventions AI", mobileLabel: "Metaventions AI", href: "https://www.metaventionsai.com", dot: "#a855f7" },
  { label: "Convergence Horizon", mobileLabel: "Horizon (13)", href: "https://horizon.metaventionsai.com/", dot: "#c084fc" },
  { label: "Convergence HQ", mobileLabel: "Convergence HQ", href: "https://hq.metaventionsai.com/", dot: "#38bdf8" },
  { label: "Harness Index", mobileLabel: "Harness Index", href: "https://index.metaventionsai.com/", dot: "#22d3ee" },
] as const;

const IDENTITY_LINKS = [
  { label: "GitHub", meta: "@Dicoangelo", href: "https://github.com/Dicoangelo" },
  { label: "ORCID", meta: "0009-0001-6291-7311", href: "https://orcid.org/0009-0001-6291-7311" },
] as const;

function ArrowRight({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      viewBox="0 0 24 24"
    >
      <path strokeLinecap="round" strokeLinejoin="round" d="M5 12h14m-6-6 6 6-6 6" />
    </svg>
  );
}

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

export default function LandingHome() {
  const { theme } = useTheme();
  const isLight = theme === "light";
  const router = useRouter();
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [activeSection, setActiveSection] = useState<string>("");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activePhotoIndex, setActivePhotoIndex] = useState<number | null>(null);
  const [showQrModal, setShowQrModal] = useState(false);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText("dicoangelo@metaventionsai.com");
      setCopiedEmail(true);
      window.setTimeout(() => setCopiedEmail(false), 2000);
    } catch {
      // Clipboard API unavailable; mailto link remains directly clickable.
    }
  };

  // Preserve legacy deep links (e.g. /#ask, /#analyze, /#projects, /#timeline)
  // by routing them cleanly to Full Access Mode on load or hashchange.
  useEffect(() => {
    const syncLegacyHash = () => {
      const hash = window.location.hash.replace(/^#/, "");
      if (hash && FULL_ACCESS_HASHES.has(hash)) {
        router.replace(`/full#${hash}`);
      }
    };
    syncLegacyHash();
    window.addEventListener("hashchange", syncLegacyHash);
    return () => window.removeEventListener("hashchange", syncLegacyHash);
  }, [router]);

  // Smooth active scroll-spy for sticky navigation links
  useEffect(() => {
    if (typeof IntersectionObserver === "undefined") return;
    const ids = NAV_SECTIONS.map((section) => section.id);
    const nodes = ids.map((id) => document.getElementById(id)).filter(Boolean) as HTMLElement[];
    if (nodes.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id);
          }
        });
      },
      { rootMargin: "-14% 0px -64% 0px", threshold: 0.05 }
    );

    nodes.forEach((node) => observer.observe(node));
    return () => observer.disconnect();
  }, []);

  // Subtle prefers-reduced-motion-safe section settle animation on scroll
  useEffect(() => {
    if (typeof window === "undefined" || typeof IntersectionObserver === "undefined") return;
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const sections = Array.from(document.querySelectorAll<HTMLElement>(".ba-v5-section"));
    if (sections.length === 0) return;

    const revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("ba-v5-settled");
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.05 }
    );

    sections.forEach((section) => revealObserver.observe(section));
    return () => revealObserver.disconnect();
  }, []);

  // Escape closes mobile navigation drawer
  useEffect(() => {
    if (!mobileMenuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileMenuOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mobileMenuOpen]);

  // Keyboard controls for photo lightbox
  useEffect(() => {
    if (activePhotoIndex === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setActivePhotoIndex(null);
      } else if (e.key === "ArrowRight") {
        setActivePhotoIndex((prev) => (prev === null ? null : (prev + 1) % ROOM_PHOTOS.length));
      } else if (e.key === "ArrowLeft") {
        setActivePhotoIndex((prev) => (prev === null ? null : (prev - 1 + ROOM_PHOTOS.length) % ROOM_PHOTOS.length));
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activePhotoIndex]);

  // Escape closes QR Card modal
  useEffect(() => {
    if (!showQrModal) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setShowQrModal(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [showQrModal]);

  const surfaceBg = isLight ? "bg-[#fafafa] text-gray-900" : "bg-[#050508] text-[#f3f4f6]";
  const mutedText = isLight ? "text-gray-600" : "text-[#b8c0ce]";
  const subtleText = isLight ? "text-gray-600" : "text-[#9ca3af]";

  return (
    <div className={`min-h-screen relative overflow-x-clip transition-colors duration-200 ${surfaceBg}`}>
      <SkipToContent />

      {/* Subtle Black Amethyst v5 ambient top light (zero WebGL / particle clutter) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[620px]"
        style={{
          background: isLight
            ? "radial-gradient(ellipse 75% 55% at 50% -10%, rgba(109,40,217,0.10), transparent 70%), radial-gradient(ellipse 45% 40% at 85% 15%, rgba(2,132,199,0.08), transparent 65%)"
            : "radial-gradient(ellipse 72% 56% at 50% -10%, rgba(168,85,247,0.22), transparent 70%), radial-gradient(ellipse 48% 42% at 86% 14%, rgba(56,189,248,0.12), transparent 65%), radial-gradient(ellipse 36% 32% at 14% 22%, rgba(124,58,237,0.10), transparent 65%)",
        }}
      />

      {/* Sticky Black Amethyst v5 Scroll-Spy & Ecosystem Navbar */}
      <header
        className={`sticky top-0 z-40 border-b backdrop-blur-2xl transition-colors ${
          isLight
            ? "bg-white/88 border-gray-200/85"
            : "bg-[#050508]/86 border-white/[0.08]"
        }`}
      >
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <Link
            href="/"
            className="inline-flex min-h-10 items-center gap-2.5 font-bold tracking-tight text-[15px] sm:text-[16px] shrink-0"
          >
            <span
              aria-hidden="true"
              className="w-2.5 h-2.5 rounded-full"
              style={{
                background: "linear-gradient(135deg, #a855f7 0%, #38bdf8 100%)",
                boxShadow: "0 0 14px rgba(168,85,247,0.75)",
              }}
            />
            <span>Dico Angelo</span>
          </Link>

          <nav aria-label="Primary navigation" className="flex items-center gap-1 sm:gap-1.5">
            {NAV_SECTIONS.map((item) => {
              const isActive = activeSection === item.id;
              return (
                <a
                  key={item.id}
                  href={`#${item.id}`}
                  aria-current={isActive ? "location" : undefined}
                  className={`hidden md:inline-flex relative px-3 py-1.5 rounded-lg text-[13.5px] font-medium transition-all duration-200 ${
                    isActive
                      ? isLight
                        ? "text-[#5b21b6] bg-purple-50"
                        : "text-white bg-white/[0.09]"
                      : isLight
                        ? "text-gray-600 hover:text-gray-950 hover:bg-gray-100"
                        : "text-[#9ca3af] hover:text-white hover:bg-white/[0.06]"
                  }`}
                >
                  <span>{item.label}</span>
                  {isActive && (
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-2.5 -bottom-[1px] h-[2px] rounded-full"
                      style={{
                        background: "linear-gradient(90deg, #a855f7, #38bdf8)",
                      }}
                    />
                  )}
                </a>
              );
            })}

            <div className="mx-1 h-4 w-px bg-current opacity-15 hidden md:block" aria-hidden="true" />

            <ThemeToggle />

            <Link
              href="/full"
              className={`inline-flex min-h-10 items-center gap-1.5 px-3.5 py-2 rounded-xl text-[13px] font-semibold border transition-all duration-200 hover:-translate-y-0.5 shrink-0 ${
                isLight
                  ? "bg-gray-900 border-gray-900 text-white hover:bg-gray-800 shadow-sm"
                  : "bg-white/[0.06] border-[#a855f7]/35 text-white hover:border-[#38bdf8]/60 hover:bg-[#a855f7]/15"
              }`}
            >
              <span>Full Access</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-ecosystem-drawer"
              aria-label={mobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
              className={`md:hidden inline-flex h-10 w-10 items-center justify-center rounded-xl border transition-colors cursor-pointer shrink-0 ${
                isLight
                  ? "bg-white border-gray-200 text-gray-800 hover:bg-gray-100"
                  : "bg-white/[0.05] border-white/[0.12] text-[#e5e7eb] hover:bg-white/[0.10]"
              }`}
            >
              {mobileMenuOpen ? (
                <svg aria-hidden="true" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
                </svg>
              ) : (
                <svg aria-hidden="true" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M4 7h16M4 12h16M4 17h16" />
                </svg>
              )}
            </button>
          </nav>
        </div>

        {/* Integrated Desktop Ecosystem Utility Rail */}
        <div
          className={`hidden md:block border-t ${
            isLight ? "border-gray-200/75 bg-slate-50/75" : "border-white/[0.06] bg-[#090a12]/70"
          }`}
        >
          <div className="max-w-5xl mx-auto px-6 h-9 flex items-center justify-between gap-4 text-[11.5px]">
            <div className="flex items-center gap-4 min-w-0">
              <span className={`font-mono text-[10px] uppercase tracking-[0.18em] shrink-0 ${subtleText}`}>
                Ecosystem
              </span>
              <div className="flex items-center gap-3.5 min-w-0">
                {ECOSYSTEM_LINKS.map((item) => (
                  <a
                    key={item.href}
                    href={item.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`inline-flex items-center gap-1.5 font-medium transition-colors whitespace-nowrap ${
                      isLight
                        ? "text-gray-700 hover:text-[#5b21b6]"
                        : "text-[#cbd5e1] hover:text-white"
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className="h-1.5 w-1.5 rounded-full shrink-0"
                      style={{ backgroundColor: item.dot }}
                    />
                    <span>{item.label}</span>
                  </a>
                ))}
              </div>
            </div>

            <div className="flex items-center gap-3.5 shrink-0 font-mono tabular-nums">
              {IDENTITY_LINKS.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`inline-flex items-center gap-1 transition-colors whitespace-nowrap ${
                    isLight
                      ? "text-gray-600 hover:text-[#5b21b6]"
                      : "text-[#9ca3af] hover:text-[#bae6fd]"
                  }`}
                >
                  <span>{item.label}</span>
                  <span className="opacity-70">{item.meta}</span>
                  <ArrowUpRight className="w-2.5 h-2.5 opacity-60" />
                </a>
              ))}
            </div>
          </div>
        </div>

        {/* Mobile Navigation & Ecosystem Drawer */}
        {mobileMenuOpen && (
          <div
            id="mobile-ecosystem-drawer"
            className={`md:hidden border-t px-4 py-4 space-y-4 ${
              isLight
                ? "bg-white/95 border-gray-200/85"
                : "bg-[#090a12]/95 border-white/[0.08]"
            }`}
          >
            <div className="grid grid-cols-2 gap-2">
              {NAV_SECTIONS.map((item) => {
                const isActive = activeSection === item.id;
                return (
                  <a
                    key={item.id}
                    href={`#${item.id}`}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`flex min-h-11 items-center justify-between rounded-xl border px-3.5 text-[13.5px] font-semibold transition-colors ${
                      isActive
                        ? isLight
                          ? "bg-purple-50 border-purple-300 text-[#5b21b6]"
                          : "bg-[#a855f7]/15 border-[#a855f7]/45 text-white"
                        : isLight
                          ? "bg-slate-50 border-gray-200 text-gray-800"
                          : "bg-white/[0.03] border-white/[0.08] text-[#e5e7eb]"
                    }`}
                  >
                    <span>{item.label}</span>
                    <ArrowRight className="w-3.5 h-3.5 opacity-65" />
                  </a>
                );
              })}
            </div>

            <div>
              <p className={`text-[10.5px] font-mono uppercase tracking-[0.18em] mb-2 ${subtleText}`}>
                Metaventions Ecosystem &amp; Profiles
              </p>
              <div className="grid grid-cols-2 gap-2">
                {ECOSYSTEM_LINKS.map((item) => (
                  <a
                    key={item.href}
                    href={item.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => setMobileMenuOpen(false)}
                    className={`flex min-h-11 items-center gap-2 rounded-xl border px-3 text-[12.5px] font-medium transition-colors ${
                      isLight
                        ? "bg-white border-gray-200 text-gray-800"
                        : "bg-white/[0.03] border-white/[0.08] text-[#d1d5db]"
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className="h-1.5 w-1.5 rounded-full shrink-0"
                      style={{ backgroundColor: item.dot }}
                    />
                    <span className="truncate">{item.mobileLabel}</span>
                  </a>
                ))}
                {IDENTITY_LINKS.map((item) => (
                  <a
                    key={item.href}
                    href={item.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => setMobileMenuOpen(false)}
                    className={`flex min-h-11 items-center justify-between gap-1 rounded-xl border px-3 text-[12.5px] font-mono transition-colors ${
                      isLight
                        ? "bg-white border-gray-200 text-gray-800"
                        : "bg-white/[0.03] border-white/[0.08] text-[#bae6fd]"
                    }`}
                  >
                    <span className="truncate">{item.label}</span>
                    <ArrowUpRight className="w-3 h-3 shrink-0 opacity-70" />
                  </a>
                ))}
              </div>
            </div>
          </div>
        )}
      </header>

      <main id="main-content" tabIndex={-1} className="relative">
        {/* SECTION 1: Executive Hero + 4-Tile Proof Strip */}
        <section aria-labelledby="landing-hero-title" className="pt-8 sm:pt-14 pb-12 sm:pb-16 px-5 sm:px-6">
          <div className="max-w-5xl mx-auto">
            <div className="grid lg:grid-cols-12 gap-10 lg:gap-12 items-center">
              {/* Left Copy */}
              <div className="lg:col-span-7">
                <div
                  className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border text-[12.5px] font-medium mb-6 ${
                    isLight
                      ? "bg-white border-gray-200 text-gray-700 shadow-xs"
                      : "bg-[#10111B]/90 border-white/[0.09] text-[#d1d5db]"
                  }`}
                >
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" aria-hidden="true" />
                  <span>EZRA (Adecco Group) · Toronto, Canada</span>
                </div>

                <h1
                  id="landing-hero-title"
                  className="text-4xl sm:text-5xl lg:text-[56px] font-bold tracking-[-0.03em] leading-[1.06]"
                >
                  <span className="block">Dico Angelo</span>
                  <span
                    className={`block mt-2 text-2xl sm:text-3xl lg:text-[34px] font-semibold tracking-[-0.02em] bg-clip-text text-transparent bg-gradient-to-r ${
                      isLight
                        ? "from-[#4f46e5] via-[#7c3aed] to-[#9333ea]"
                        : "from-[#818cf8] via-[#c084fc] to-[#38bdf8]"
                    }`}
                  >
                    Revenue Technology &amp; GTM Operations
                  </span>
                </h1>

                <p className={`mt-6 text-[16px] sm:text-[17.5px] leading-[1.68] max-w-xl ${mutedText}`}>
                  I connect revenue platforms, build practical AI workflows, and help go-to-market teams actually adopt them.{" "}
                  <span className={isLight ? "text-gray-900 font-medium" : "text-white font-medium"}>
                    Revenue Technology Manager at EZRA
                  </span>
                  , concurrent founder at Metaventions AI, and NeurIPS 2026 workshop poster co-author.
                </p>

                {/* Primary Actions */}
                <div className="mt-8 flex flex-wrap items-center gap-3">
                  <a
                    href="#contact"
                    className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl text-[14px] font-semibold text-white transition-all duration-200 hover:-translate-y-0.5 active:scale-[0.99]"
                    style={{
                      background: "linear-gradient(135deg, #6366f1 0%, #7c3aed 100%)",
                      boxShadow: "0 12px 28px -10px rgba(99,102,241,0.65)",
                    }}
                  >
                    <span>Get in touch</span>
                    <ArrowRight className="w-4 h-4" />
                  </a>

                  <a
                    href="/Dico_Angelo_Resume.pdf"
                    download
                    className={`inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl border text-[14px] font-semibold transition-all duration-200 hover:-translate-y-0.5 ${
                      isLight
                        ? "bg-white border-gray-200/90 text-gray-800 hover:border-gray-300 shadow-xs"
                        : "bg-white/[0.04] border-white/[0.10] text-white hover:border-white/[0.22] hover:bg-white/[0.07]"
                    }`}
                  >
                    <svg aria-hidden="true" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M12 10v6m0 0-3-3m3 3 3-3m2 8H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5.586a1 1 0 0 1 .707.293l5.414 5.414a1 1 0 0 1 .293.707V19a2 2 0 0 1-2 2z" />
                    </svg>
                    <span>Resume PDF</span>
                  </a>

                  <Link
                    href="/full"
                    className={`inline-flex items-center gap-1.5 px-3 py-2 text-[13.5px] font-medium transition-colors ${
                      isLight
                        ? "text-[#4f46e5] hover:text-[#4338ca]"
                        : "text-[#c084fc] hover:text-white"
                    }`}
                  >
                    <span>Enter Full Access Mode</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>

                {/* Quiet Social Strip */}
                <div className={`mt-6 sm:mt-7 flex flex-wrap items-center gap-x-3.5 sm:gap-x-5 gap-y-2 text-[12.5px] sm:text-[13px] font-medium ${subtleText}`}>
                  {SOCIAL_LINKS.map((link) => (
                    <a
                      key={link.label}
                      href={link.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`inline-flex items-center gap-1 transition-colors ${
                        isLight ? "hover:text-gray-900" : "hover:text-white"
                      }`}
                    >
                      <span>{link.label}</span>
                      <ArrowUpRight className="w-3 h-3 opacity-60" />
                    </a>
                  ))}
                </div>
              </div>

              {/* Right Portrait Card (Living Obsidian Loop + Royal-Amethyst Aura) */}
              <div className="lg:col-span-5 flex justify-center lg:justify-end">
                <FounderAuraPortrait variant="card" isLight={isLight} />
              </div>
            </div>

            {/* 4-Tile Proof Bar (Obsidian Glass + 1px Amethyst-Cyan Specular Bezel) */}
            <div className="ba-v5-surface mt-12 sm:mt-14 grid grid-cols-2 lg:grid-cols-4 overflow-hidden">
              {PROOF_TILES.map((tile, idx) => (
                <div
                  key={tile.label}
                  className={`px-5 py-5 sm:px-6 sm:py-6 ${
                    idx % 2 === 1
                      ? isLight
                        ? "border-l border-gray-200/75"
                        : "border-l border-white/[0.06]"
                      : ""
                  } ${
                    idx >= 2
                      ? isLight
                        ? "border-t lg:border-t-0 lg:border-l border-gray-200/75"
                        : "border-t lg:border-t-0 lg:border-l border-white/[0.06]"
                      : ""
                  }`}
                >
                  <p
                    className="text-2xl sm:text-[28px] font-bold tracking-tight tabular-nums leading-none"
                    style={{
                      fontFamily: "var(--font-jetbrains-mono, 'SF Mono', ui-monospace, monospace)",
                      color: isLight && tile.accent === "#38bdf8" ? "#0284c7" : tile.accent,
                    }}
                  >
                    {tile.value}
                  </p>
                  <p className={`mt-2.5 text-[13px] font-semibold leading-snug ${isLight ? "text-gray-900" : "text-white"}`}>
                    {tile.label}
                  </p>
                  <p className={`mt-1 text-[11.5px] leading-snug ${subtleText}`}>
                    {tile.sub}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* SECTION 2: Flagship Open-Source Research & Dispatches */}
        <ResearchDispatchesShowcase isLight={isLight} />

        {/* SECTION 3: Concise Career Ledger */}
        <section
          id="career"
          aria-labelledby="career-heading"
          className={`ba-v5-section py-11 sm:py-14 px-4 sm:px-6 border-t ${
            isLight ? "border-gray-200/80" : "border-white/[0.06]"
          }`}
        >
          <div className="max-w-5xl mx-auto">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
              <div>
                <p
                  className={`text-[11px] font-semibold uppercase tracking-[0.2em] mb-2.5 ${
                    isLight ? "text-[#4f46e5]" : "text-[#a855f7]"
                  }`}
                >
                  Experience
                </p>
                <h2 id="career-heading" className="text-2xl sm:text-3xl font-bold tracking-tight">
                  Where I have built and operated.
                </h2>
              </div>
              <Link
                href="/full#timeline"
                className={`inline-flex items-center gap-1.5 text-[13px] font-medium transition-colors ${
                  isLight ? "text-gray-600 hover:text-[#4f46e5]" : "text-[#9ca3af] hover:text-white"
                }`}
              >
                <span>Full interactive timeline</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div
              className={`ba-v5-surface divide-y overflow-hidden ${
                isLight
                  ? "divide-gray-200/80"
                  : "divide-white/[0.07]"
              }`}
            >
              {CAREER_ROLES.map((item) => (
                <article
                  key={`${item.company}-${item.period}`}
                  className="p-5 sm:p-6 grid md:grid-cols-12 gap-2.5 md:gap-6 items-baseline"
                >
                  <div className="md:col-span-3">
                    <p
                      className={`text-[12px] font-mono tabular-nums ${subtleText}`}
                    >
                      {item.period}
                    </p>
                    <p className={`text-[11.5px] mt-0.5 ${subtleText}`}>
                      {item.location}
                    </p>
                  </div>
                  <div className="md:col-span-9">
                    <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
                      <h3 className={`text-[16px] font-bold tracking-tight ${isLight ? "text-gray-900" : "text-white"}`}>
                        {item.company}
                      </h3>
                      <span aria-hidden="true" className={subtleText}>·</span>
                      <span className={`text-[14px] font-medium ${isLight ? "text-[#4f46e5]" : "text-[#a5b4fc]"}`}>
                        {item.role}
                      </span>
                      {item.current && (
                        <span
                          className={`text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full ${
                            isLight
                              ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                              : "bg-emerald-500/15 text-emerald-300 border border-emerald-500/25"
                          }`}
                        >
                          Current
                        </span>
                      )}
                    </div>
                    <p className={`mt-2 text-[14px] leading-relaxed ${mutedText}`}>
                      {item.summary}
                    </p>
                  </div>
                </article>
              ))}
            </div>

            <p className={`mt-4 text-[12.5px] leading-relaxed ${subtleText}`}>
              Community &amp; Education: Founding Director, Up2Youth ($255K Ontario Youth Opportunities Fund grant, 2019-2022) · Volunteer Mentor, Mass Fintech Hub (2026) · BBA, University of Windsor (Odette School of Business).
            </p>
          </div>
        </section>

        {/* SECTION 4: 3 Curated Highlights + Compact 5-Photo Strip */}
        <section
          id="highlights"
          aria-labelledby="highlights-heading"
          className={`ba-v5-section py-11 sm:py-14 px-4 sm:px-6 border-t ${
            isLight ? "border-gray-200/80" : "border-white/[0.06]"
          }`}
        >
          <div className="max-w-5xl mx-auto">
            <div className="mb-10">
              <p
                className={`text-[11px] font-semibold uppercase tracking-[0.2em] mb-2.5 ${
                  isLight ? "text-[#4f46e5]" : "text-[#a855f7]"
                }`}
              >
                Highlights
              </p>
              <h2 id="highlights-heading" className="text-2xl sm:text-3xl font-bold tracking-tight">
                Systems, research, and real-world rooms.
              </h2>
            </div>

            {/* 3 Pillar Cards */}
            <div className="grid md:grid-cols-3 gap-4">
              {HIGHLIGHTS.map((card) => (
                <article
                  key={card.title}
                  className="ba-v5-card flex flex-col p-6 min-w-0"
                >
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-6 -top-px h-px"
                    style={{
                      background: `linear-gradient(90deg, transparent, ${card.accent}99, transparent)`,
                    }}
                  />
                  <span
                    className="text-[10.5px] font-semibold uppercase tracking-[0.18em]"
                    style={{ color: isLight && card.accent === "#38bdf8" ? "#0284c7" : card.accent }}
                  >
                    {card.kicker}
                  </span>
                  <h3 className={`mt-2 text-[17px] font-bold tracking-tight ${isLight ? "text-gray-900" : "text-white"}`}>
                    {card.title}
                  </h3>
                  <p className={`mt-2.5 text-[13.5px] leading-relaxed flex-1 ${mutedText}`}>
                    {card.body}
                  </p>
                  <div className="mt-5 pt-4 border-t border-current/10 flex flex-wrap items-center gap-x-3 sm:gap-x-4 gap-y-2">
                    {card.links.map((link) =>
                      link.external ? (
                        <a
                          key={link.label}
                          href={link.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={`inline-flex items-center gap-1 text-[12.5px] font-semibold transition-colors ${
                            isLight ? "text-[#4f46e5] hover:text-[#3730a3]" : "text-[#c4b5fd] hover:text-white"
                          }`}
                        >
                          <span>{link.label}</span>
                          <ArrowUpRight className="w-3 h-3" />
                        </a>
                      ) : link.download ? (
                        <a
                          key={link.label}
                          href={link.href}
                          download
                          className={`inline-flex items-center gap-1 text-[12.5px] font-semibold transition-colors ${
                            isLight ? "text-[#4f46e5] hover:text-[#3730a3]" : "text-[#c4b5fd] hover:text-white"
                          }`}
                        >
                          <span>{link.label}</span>
                        </a>
                      ) : (
                        <Link
                          key={link.label}
                          href={link.href}
                          className={`inline-flex items-center gap-1 text-[12.5px] font-semibold transition-colors ${
                            isLight ? "text-[#4f46e5] hover:text-[#3730a3]" : "text-[#c4b5fd] hover:text-white"
                          }`}
                        >
                          <span>{link.label}</span>
                          <ArrowRight className="w-3 h-3" />
                        </Link>
                      )
                    )}
                  </div>
                </article>
              ))}
            </div>

            {/* Compact 5-Photo Strip ("In the Room") */}
            <div className="mt-10">
              <div className="flex items-center justify-between gap-4 mb-3.5">
                <p className={`text-[11.5px] font-semibold uppercase tracking-[0.16em] ${subtleText}`}>
                  In the room · 240+ catalogued events across 10+ cities
                </p>
                <Link
                  href="/full#arena"
                  className={`inline-flex items-center gap-1 text-[12.5px] font-medium transition-colors shrink-0 ${
                    isLight ? "text-[#4f46e5] hover:text-[#3730a3]" : "text-[#c084fc] hover:text-white"
                  }`}
                >
                  <span>Full gallery &amp; log</span>
                  <ArrowRight className="w-3 h-3" />
                </Link>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
                {ROOM_PHOTOS.map((photo, index) => (
                  <button
                    key={photo.src}
                    type="button"
                    onClick={() => setActivePhotoIndex(index)}
                    aria-label={`Inspect photo: ${photo.caption}, ${photo.meta}`}
                    className={`group relative aspect-[4/3] overflow-hidden rounded-xl border text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#a855f7] ${
                      index === 4 ? "col-span-2 sm:col-span-1" : ""
                    } ${isLight ? "border-gray-200/80 bg-gray-100 hover:border-indigo-300" : "border-white/[0.08] bg-[#10111B] hover:border-[#a855f7]/50"}`}
                  >
                    <Image
                      src={photo.src}
                      alt={photo.alt}
                      fill
                      unoptimized={photo.unoptimized}
                      sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 200px"
                      className={`object-cover ${photo.position} transition-transform duration-500 group-hover:scale-105`}
                    />
                    <div
                      aria-hidden="true"
                      className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-black/88 via-black/45 to-transparent"
                    />
                    <div className="absolute inset-x-2.5 bottom-2 text-white">
                      <p className="text-[11px] sm:text-[11.5px] font-semibold leading-tight truncate">{photo.caption}</p>
                      <p className="text-[10px] text-white/80 truncate">{photo.meta}</p>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 5: Signature "Enter Full Access Mode" Portal */}
        <section
          id="full-access"
          aria-labelledby="full-access-heading"
          className="ba-v5-section py-10 sm:py-14 px-4 sm:px-6"
        >
          <div className="max-w-5xl mx-auto">
            <div
              className={`relative overflow-hidden rounded-3xl border p-7 sm:p-10 md:p-12 ${
                isLight
                  ? "bg-gradient-to-br from-white via-[#f5f3ff] to-[#eef2ff] border-indigo-200/90 shadow-[0_24px_60px_-24px_rgba(79,70,229,0.22)]"
                  : "bg-gradient-to-br from-[#10111B] via-[#0d0b18] to-[#08070f] border-[#a855f7]/30 shadow-[0_28px_70px_-24px_rgba(124,58,237,0.35)]"
              }`}
            >
              {/* Top amethyst hairline glow */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-10 -top-px h-px"
                style={{
                  background: "linear-gradient(90deg, transparent, #6366f1, #a855f7, #38bdf8, transparent)",
                }}
              />
              {/* Ambient internal glow */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -right-24 -top-24 w-80 h-80 rounded-full blur-3xl opacity-30"
                style={{
                  background: "radial-gradient(circle, rgba(168,85,247,0.45), transparent 70%)",
                }}
              />

              <div className="relative">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-[11px] font-mono uppercase tracking-[0.18em] mb-4 border border-[#a855f7]/35 bg-[#a855f7]/10 text-[#a855f7]">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#a855f7]" aria-hidden="true" />
                  <span>Full Access Mode</span>
                </div>

                <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
                  <div className="max-w-2xl">
                    <h2
                      id="full-access-heading"
                      className={`text-2xl sm:text-4xl font-bold tracking-tight ${
                        isLight ? "text-gray-950" : "text-white"
                      }`}
                    >
                      Want the complete interactive portfolio?
                    </h2>
                    <p className={`mt-3 text-[15px] sm:text-[16px] leading-relaxed ${mutedText}`}>
                      This overview keeps things crisp. Enter Full Access Mode to explore every project, live AI voice and chat guide, JD fit analyzer, full event archive, and technical deep dive.
                    </p>
                  </div>

                  <Link
                    href="/full"
                    className="group shrink-0 inline-flex items-center justify-center gap-2.5 px-7 py-4 rounded-2xl text-[15px] font-semibold text-white transition-all duration-200 hover:-translate-y-0.5 active:scale-[0.99]"
                    style={{
                      background: "linear-gradient(135deg, #6366f1 0%, #8b5cf6 55%, #a855f7 100%)",
                      boxShadow: "0 16px 36px -12px rgba(124,58,237,0.7)",
                    }}
                  >
                    <span>Enter Full Access Mode</span>
                    <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1" />
                  </Link>
                </div>

                {/* 4 Preview Tiles of What's Inside */}
                <div className="mt-8 grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
                  {FULL_ACCESS_MODULES.map((mod) => (
                    <div
                      key={mod.title}
                      className={`rounded-2xl border p-4 ${
                        isLight
                          ? "bg-white/80 border-indigo-100"
                          : "bg-white/[0.03] border-white/[0.07]"
                      }`}
                    >
                      <p className={`text-[13px] font-semibold ${isLight ? "text-gray-900" : "text-white"}`}>
                        {mod.title}
                      </p>
                      <p className={`mt-1 text-[12px] leading-relaxed ${subtleText}`}>
                        {mod.detail}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 6: Compact Direct Contact */}
        <section
          id="contact"
          aria-labelledby="contact-heading"
          className={`ba-v5-section py-11 sm:py-14 px-4 sm:px-6 border-t ${
            isLight ? "border-gray-200/80" : "border-white/[0.06]"
          }`}
        >
          <div className="max-w-5xl mx-auto">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-8">
              <div className="max-w-lg">
                <p
                  className={`text-[11px] font-semibold uppercase tracking-[0.2em] mb-2 ${
                    isLight ? "text-[#4f46e5]" : "text-[#a855f7]"
                  }`}
                >
                  Contact
                </p>
                <h2 id="contact-heading" className="text-2xl sm:text-3xl font-bold tracking-tight">
                  Let&apos;s connect.
                </h2>
                <p className={`mt-2.5 text-[14.5px] leading-relaxed ${mutedText}`}>
                  For conversations on revenue technology, GTM operations, AI enablement, or research collaboration.
                </p>
              </div>

              <div className="flex flex-col sm:flex-row flex-wrap gap-2.5">
                <a
                  href="mailto:dicoangelo@metaventionsai.com"
                  className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl text-[13.5px] font-semibold text-white transition-all duration-200 hover:-translate-y-0.5"
                  style={{
                    background: "linear-gradient(135deg, #6366f1 0%, #5558e3 100%)",
                    boxShadow: "0 10px 24px -10px rgba(99,102,241,0.55)",
                  }}
                >
                  <span>dicoangelo@metaventionsai.com</span>
                </a>
                <button
                  type="button"
                  onClick={handleCopyEmail}
                  aria-label="Copy email address dicoangelo@metaventionsai.com"
                  className={`inline-flex items-center justify-center gap-1.5 px-4 py-3 rounded-xl border text-[13px] font-semibold transition-all duration-200 hover:-translate-y-0.5 cursor-pointer ${
                    copiedEmail
                      ? isLight
                        ? "bg-emerald-50 border-emerald-300 text-emerald-700"
                        : "bg-emerald-500/15 border-emerald-500/35 text-emerald-300"
                      : isLight
                        ? "bg-white border-gray-200 text-gray-700 hover:border-gray-300"
                        : "bg-white/[0.04] border-white/[0.10] text-[#d1d5db] hover:border-white/[0.22] hover:text-white"
                  }`}
                >
                  {copiedEmail ? (
                    <>
                      <svg aria-hidden="true" className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth={2.2} viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" d="m5 13 4 4L19 7" />
                      </svg>
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <svg aria-hidden="true" className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth={1.8} viewBox="0 0 24 24">
                        <rect width="14" height="14" x="8" y="8" rx="2" ry="2" />
                        <path strokeLinecap="round" strokeLinejoin="round" d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" />
                      </svg>
                      <span>Copy</span>
                    </>
                  )}
                </button>
                <a
                  href="mailto:dico.angelo97@gmail.com"
                  className={`inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl border text-[13.5px] font-semibold transition-all duration-200 hover:-translate-y-0.5 ${
                    isLight
                      ? "bg-white border-gray-200 text-gray-800 hover:border-gray-300"
                      : "bg-white/[0.04] border-white/[0.10] text-white hover:border-white/[0.22]"
                  }`}
                >
                  <span>dico.angelo97@gmail.com</span>
                </a>
              </div>
            </div>

            <div className={`mt-6 flex flex-wrap items-center justify-between gap-4 text-[13px] ${subtleText}`}>
              <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
                {SOCIAL_LINKS.map((link) => (
                  <a
                    key={link.label}
                    href={link.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`transition-colors ${isLight ? "hover:text-gray-900" : "hover:text-white"}`}
                  >
                    {link.label}
                  </a>
                ))}
                <a
                  href="/Dico_Angelo_Resume.pdf"
                  download
                  className={`transition-colors ${isLight ? "hover:text-gray-900" : "hover:text-white"}`}
                >
                  Resume PDF
                </a>
                <a
                  href="/Dico_Angelo_Resume.docx"
                  download
                  className={`transition-colors ${isLight ? "hover:text-gray-900" : "hover:text-white"}`}
                >
                  Word (.docx)
                </a>
                <a
                  href="/dico-angelo.vcf"
                  download
                  className={`transition-colors ${isLight ? "hover:text-gray-900" : "hover:text-white"}`}
                >
                  Save Contact (.vcf)
                </a>
                <button
                  type="button"
                  onClick={() => setShowQrModal(true)}
                  className={`transition-colors cursor-pointer ${isLight ? "hover:text-gray-900" : "hover:text-white"}`}
                >
                  QR Card
                </button>
              </div>

              <Link
                href="/full#contact"
                className={`inline-flex items-center gap-1 font-medium transition-colors ${
                  isLight ? "text-[#4f46e5] hover:text-[#3730a3]" : "text-[#c084fc] hover:text-white"
                }`}
              >
                <span>Or open the message form in Full Access</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </section>
      </main>

      {/* Minimal Footer */}
      <footer
        className={`border-t py-8 px-5 sm:px-6 text-[12.5px] ${
          isLight ? "border-gray-200/80 text-gray-600" : "border-white/[0.06] text-[#9ca3af]"
        }`}
      >
        <div className="max-w-5xl mx-auto flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <p suppressHydrationWarning>&copy; {new Date().getFullYear()} Dico Angelo · Canadian citizen · Toronto, Canada</p>
          <div className="flex flex-wrap items-center gap-4">
            <Link href="/full" className={isLight ? "hover:text-gray-900" : "hover:text-white"}>
              Full Access Mode
            </Link>
            <Link href="/card" className={isLight ? "hover:text-gray-900" : "hover:text-white"}>
              QR Card
            </Link>
            <Link href="/showcase" className={isLight ? "hover:text-gray-900" : "hover:text-white"}>
              Showcase
            </Link>
            <Link href="/ai-augmented" className={isLight ? "hover:text-gray-900" : "hover:text-white"}>
              Working with AI
            </Link>
            <Link href="/see-more" className={isLight ? "hover:text-gray-900" : "hover:text-white"}>
              Technical Infrastructure
            </Link>
            <Link href="/frontier-ops" className={isLight ? "hover:text-gray-900" : "hover:text-white"}>
              Frontier Ops Self-Assessment
            </Link>
            <a
              href="https://index.metaventionsai.com/"
              target="_blank"
              rel="noopener noreferrer"
              className={isLight ? "hover:text-gray-900" : "hover:text-white"}
            >
              Harness Index
            </a>
            <a
              href="/llms.txt"
              className={isLight ? "hover:text-gray-900" : "hover:text-white"}
            >
              llms.txt
            </a>
            <a
              href="https://www.metaventionsai.com"
              target="_blank"
              rel="noopener noreferrer"
              className={`inline-flex items-center gap-1.5 ${isLight ? "hover:text-gray-900" : "hover:text-white"}`}
            >
              <img
                src="/media/black-amethyst-crest.webp"
                alt=""
                aria-hidden="true"
                width={16}
                height={16}
                loading="lazy"
                decoding="async"
                className="h-4 w-4 rounded-full object-cover ring-1 ring-[#a855f7]/35"
              />
              <span>Metaventions AI</span>
            </a>
          </div>
        </div>
      </footer>

      {/* Lightweight Photo Lightbox Modal */}
      {activePhotoIndex !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={ROOM_PHOTOS[activePhotoIndex].caption}
          onClick={() => setActivePhotoIndex(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-md p-4 sm:p-6 print:hidden"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-3xl overflow-hidden rounded-2xl border border-white/15 bg-[#0b0c14] shadow-2xl"
          >
            <div className="relative aspect-[16/10] w-full bg-black">
              <Image
                src={ROOM_PHOTOS[activePhotoIndex].src}
                alt={ROOM_PHOTOS[activePhotoIndex].alt}
                fill
                unoptimized={ROOM_PHOTOS[activePhotoIndex].unoptimized}
                sizes="(max-width: 768px) 95vw, 768px"
                className="object-contain"
              />
            </div>
            <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 border-t border-white/10 text-white">
              <div>
                <p className="text-[15px] font-semibold">{ROOM_PHOTOS[activePhotoIndex].caption}</p>
                <p className="text-[12.5px] text-[#9ca3af]">
                  {ROOM_PHOTOS[activePhotoIndex].meta} · {activePhotoIndex + 1} of {ROOM_PHOTOS.length}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    setActivePhotoIndex((prev) => (prev === null ? 0 : (prev - 1 + ROOM_PHOTOS.length) % ROOM_PHOTOS.length))
                  }
                  aria-label="Previous photo"
                  className="inline-flex h-9 items-center justify-center whitespace-nowrap px-3 rounded-lg border border-white/15 text-[12.5px] text-white/80 hover:text-white hover:border-white/30 cursor-pointer"
                >
                  Prev
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setActivePhotoIndex((prev) => (prev === null ? 0 : (prev + 1) % ROOM_PHOTOS.length))
                  }
                  aria-label="Next photo"
                  className="inline-flex h-9 items-center justify-center whitespace-nowrap px-3 rounded-lg border border-white/15 text-[12.5px] text-white/80 hover:text-white hover:border-white/30 cursor-pointer"
                >
                  Next
                </button>
                <Link
                  href="/full#in-the-field"
                  onClick={() => setActivePhotoIndex(null)}
                  className="inline-flex h-9 items-center justify-center whitespace-nowrap px-3.5 rounded-lg bg-[#6366f1] hover:bg-[#5558e3] text-[12.5px] font-semibold text-white"
                >
                  Full Gallery
                </Link>
                <button
                  type="button"
                  onClick={() => setActivePhotoIndex(null)}
                  aria-label="Close photo preview"
                  className="inline-flex h-9 items-center justify-center whitespace-nowrap px-3 rounded-lg border border-white/15 text-[12.5px] text-white/80 hover:text-white hover:border-white/30 cursor-pointer"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
      {/* QR Conference Card Modal */}
      {showQrModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Dico Angelo QR Card"
          onClick={() => setShowQrModal(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4 print:hidden"
        >
          <div onClick={(e) => e.stopPropagation()} className="w-full max-w-md">
            <QrCardView mode="modal" onClose={() => setShowQrModal(false)} />
          </div>
        </div>
      )}
    </div>
  );
}
