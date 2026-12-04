"use client";

import Image from "next/image";
import { CURRENT_ROLE } from "@/lib/current-role";
import dynamic from "next/dynamic";
import { useTypingAnimation } from "@/hooks/useTypingAnimation";
import { useParallax } from "@/hooks/useParallax";
import { useTheme } from "@/components/ThemeProvider";
import { useReadingDepth } from "@/components/ReadingDepthProvider";
import { useVisitorContext, getWelcomeMessage } from "@/hooks/useVisitorContext";

// Lazy load 3D background with fallback gradient
const ThreeBackground = dynamic(() => import("./ThreeHeroBackground"), {
  ssr: false,
  loading: () => (
    <div className="absolute inset-0 bg-gradient-to-br from-[#0a0a1a] via-[#0f0a1a] to-[#1a0a1a]" />
  ),
});

const roles = [
  CURRENT_ROLE.title,
  "GTM Operations",
  "AI-Enabled Workflows",
  "Platform Adoption",
];

export default function Hero() {
  const { theme } = useTheme();
  const isLight = theme === "light";
  const typedRole = useTypingAnimation(roles, 80, 40, 2000);
  const visitorContext = useVisitorContext();
  const welcomeMessage = getWelcomeMessage(visitorContext);
  const { depth } = useReadingDepth();
  const showSummary = depth !== "skim";
  const showDeep = depth === "deep";

  // Parallax for background elements (10-20% speed differential)
  const backgroundParallax = useParallax({ speed: 0.1 });
  const overlayParallax = useParallax({ speed: 0.15 });

  return (
    <section id="hero" className="pt-20 pb-16 px-6 relative overflow-hidden min-h-[78vh] flex flex-col justify-center">
      {/* Hero Background Image (softly masked to remove hard edges/seams) */}
      <div
        className="absolute inset-0 -z-30 [mask-image:radial-gradient(ellipse_72%_64%_at_50%_46%,black_15%,transparent_100%)]"
        style={{
          backgroundImage: 'url(/hero-bg-v2.png)',
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          opacity: isLight ? 0.14 : 0.34,
        }}
      />

      {/* Animated 3D Background - slowest parallax layer */}
      <div
        className="absolute inset-0 -z-10 parallax-layer"
        style={backgroundParallax.style}
      >
        <ThreeBackground />
      </div>

      {/* Animated Background Gradient (Fallback/Overlay) - medium parallax layer */}
      <div
        className="absolute inset-0 -z-20 parallax-layer"
        style={overlayParallax.style}
      >
        <div className={`absolute inset-0 bg-gradient-to-br ${isLight
            ? 'from-blue-50 via-purple-50 to-pink-50'
            : 'from-[#0a0a1a] via-[#0f0a1a] to-[#1a0a1a]'
          } opacity-50`} />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_120%,rgba(99,102,241,0.1),transparent_50%)]" />
      </div>

      <div className="max-w-4xl mx-auto text-center relative">
        {/* Headshot with enhanced styling */}
        <div className="mb-8 animate-fade-in">
          <div className="relative w-32 h-32 mx-auto rounded-full overflow-hidden border-4 border-[#6366f1] glow shadow-2xl">
            <Image
              src="/headshot.jpg"
              alt="Dico Angelo - Revenue Technology Manager at EZRA"
              fill
              className="object-cover"
              priority
              sizes="128px"
              quality={95}
            />
          </div>
        </div>

        {/* Personalized Greeting */}
        {showSummary && (
          <p
            className={`mb-4 text-sm font-medium animate-fade-in ${
              isLight ? 'text-gray-500' : 'text-gray-400'
            }`}
          >
            {welcomeMessage}
          </p>
        )}

        {/* Status Badge */}
        {showSummary && (
          <div
            className={`mb-6 inline-flex items-center gap-2 px-4 py-2 rounded-full border text-sm animate-fade-in animate-delay-100 ${isLight ? 'bg-white border-gray-200 shadow-sm' : 'bg-[#141414] border-[#262626]'
              }`}
            role="status"
            aria-live="polite"
          >
            <span
              className="w-2 h-2 rounded-full bg-green-500 animate-pulse"
              aria-label="Current employer"
            />
            <span className={isLight ? 'text-gray-700 font-medium' : 'text-[#a3a3a3] font-medium'}>
              EZRA (Adecco Group) · Toronto
            </span>
          </div>
        )}

        {/* Main Heading with Typing Animation */}
        <h1 className="text-5xl md:text-7xl font-bold mb-6 leading-tight animate-fade-in animate-delay-200">
          <span className="block mb-2">Dico Angelo</span>
          <span className="gradient-text block min-h-[1.2em]">
            {typedRole}
            <span className="animate-pulse">|</span>
          </span>
        </h1>

        {/* Value Proposition — one-sentence positioning. Receipts live below. */}
        {showSummary && (
          <p
            className={`text-lg md:text-xl mb-8 max-w-2xl mx-auto leading-relaxed animate-fade-in animate-delay-300 ${
              isLight ? "text-gray-700" : "text-[#a3a3a3]"
            }`}
          >
            I connect platforms, improve workflows and support adoption.{" "}
            <span className="text-[#6366f1] font-semibold">Revenue technology for the people using it.</span>
          </p>
        )}

        {/* Primary lanes anchored to work, research, and real-world rooms */}
        <div className="grid gap-3 sm:grid-cols-3 max-w-3xl mx-auto mb-5 animate-fade-in animate-delay-400">
          <a
            href="#proof"
            className="group relative flex flex-col items-center justify-center rounded-2xl px-5 py-4 text-center text-white transition-all duration-200 hover:-translate-y-0.5 active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6366f1]"
            style={{
              background: "linear-gradient(135deg, #6366f1 0%, #7c3aed 100%)",
              boxShadow: "0 12px 28px -10px rgba(99, 102, 241, 0.65)",
            }}
            aria-label="Jump to experience in practice and revenue systems outcomes"
          >
            <span className="text-[15px] font-semibold tracking-tight">Work &amp; Outcomes</span>
            <span className="mt-1 inline-flex items-center gap-1 text-[12px] font-medium text-white/85">
              Revenue systems &amp; results
              <span aria-hidden="true" className="transition-transform duration-200 group-hover:translate-x-0.5">→</span>
            </span>
          </a>
          <a
            href="https://burstiness-research.metaventionsai.com"
            target="_blank"
            rel="noopener noreferrer"
            className={`group relative flex flex-col items-center justify-center rounded-2xl border px-5 py-4 text-center backdrop-blur-md transition-all duration-200 hover:-translate-y-0.5 active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6366f1] ${
              isLight
                ? "bg-white/85 border-gray-200/90 text-gray-900 shadow-[0_6px_20px_-10px_rgba(15,23,42,0.14)] hover:border-[#6366f1]/45 hover:bg-white hover:shadow-[0_12px_28px_-12px_rgba(99,102,241,0.22)]"
                : "bg-white/[0.045] border-white/[0.10] text-white hover:border-[#818cf8]/45 hover:bg-white/[0.075]"
            }`}
            aria-label="Explore NeurIPS 2026 LP4FM accepted research poster"
          >
            <span className="text-[15px] font-semibold tracking-tight">NeurIPS 2026 Research</span>
            <span className={`mt-1 inline-flex items-center gap-1 text-[12px] font-medium ${isLight ? "text-[#4f46e5]" : "text-[#a5b4fc]"}`}>
              LP4FM accepted poster
              <span aria-hidden="true" className="transition-transform duration-200 group-hover:translate-x-0.5">→</span>
            </span>
          </a>
          <a
            href="#arena"
            className={`group relative flex flex-col items-center justify-center rounded-2xl border px-5 py-4 text-center backdrop-blur-md transition-all duration-200 hover:-translate-y-0.5 active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6366f1] ${
              isLight
                ? "bg-white/85 border-gray-200/90 text-gray-900 shadow-[0_6px_20px_-10px_rgba(15,23,42,0.14)] hover:border-[#6366f1]/45 hover:bg-white hover:shadow-[0_12px_28px_-12px_rgba(99,102,241,0.22)]"
                : "bg-white/[0.045] border-white/[0.10] text-white hover:border-[#818cf8]/45 hover:bg-white/[0.075]"
            }`}
            aria-label="Jump to In the Arena events and communities"
          >
            <span className="text-[15px] font-semibold tracking-tight">In the Arena</span>
            <span className={`mt-1 inline-flex items-center gap-1 text-[12px] font-medium ${isLight ? "text-[#4f46e5]" : "text-[#a5b4fc]"}`}>
              240+ events, 10+ cities
              <span aria-hidden="true" className="transition-transform duration-200 group-hover:translate-x-0.5">→</span>
            </span>
          </a>
        </div>

        <div className="flex gap-2.5 justify-center mb-6 flex-wrap animate-fade-in animate-delay-400">
          <a
            href="https://github.com/Dicoangelo"
            target="_blank"
            rel="noopener noreferrer"
            className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2 text-[13.5px] font-medium backdrop-blur-sm transition-all duration-200 hover:-translate-y-0.5 ${
              isLight
                ? "bg-white/80 border-gray-200/90 text-gray-700 hover:border-gray-300 hover:text-gray-900 hover:bg-white"
                : "bg-white/[0.03] border-white/[0.09] text-[#d4d4d4] hover:border-white/[0.18] hover:text-white hover:bg-white/[0.06]"
            }`}
            aria-label="GitHub profile"
          >
            <svg aria-hidden="true" className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
              <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z" />
            </svg>
            <span>GitHub</span>
          </a>
          <a
            href="#resume"
            className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2 text-[13.5px] font-medium backdrop-blur-sm transition-all duration-200 hover:-translate-y-0.5 ${
              isLight
                ? "bg-white/80 border-gray-200/90 text-gray-700 hover:border-gray-300 hover:text-gray-900 hover:bg-white"
                : "bg-white/[0.03] border-white/[0.09] text-[#d4d4d4] hover:border-white/[0.18] hover:text-white hover:bg-white/[0.06]"
            }`}
            aria-label="Download resume"
          >
            <svg aria-hidden="true" className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            <span>Resume</span>
          </a>
        </div>

        {/* Quote */}
        {showDeep && (
          <p
            className={`text-sm italic animate-fade-in animate-delay-500 ${isLight ? 'text-gray-500' : 'text-[#525252]'
              }`}
          >
            &quot;I connect revenue technology, practical AI workflows and the teams that use them.&quot;
          </p>
        )}
      </div>
    </section>
  );
}
