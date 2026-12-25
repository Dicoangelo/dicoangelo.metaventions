"use client";

import { useEffect } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import Nav from "@/components/Nav";
import Hero from "@/components/Hero";
import FloatingCTA from "@/components/FloatingCTA";
import Footer from "@/components/Footer";
import SkipToContent from "@/components/SkipToContent";
import ScrollProgress from "@/components/ScrollProgress";
import BackToTop from "@/components/BackToTop";
import KeyboardShortcutsHelp from "@/components/KeyboardShortcutsHelp";
import { useTheme } from "@/components/ThemeProvider";
import { useNavigationShortcuts } from "@/hooks/useKeyboardShortcuts";

// Section components
import TLDRBanner from "@/components/TLDRBanner";
import HeroProofBar from "@/components/HeroProofBar";
import { AskSection } from "@/components/sections/AskSection";
import { ProofSection } from "@/components/sections/ProofSection";
import { MidCTA } from "@/components/sections/MidCTA";
import { ArenaSection } from "@/components/sections/ArenaSection";
import { ContactSection } from "@/components/sections/ContactSection";
import { BridgeSection } from "@/components/sections/BridgeSection";
import { ClientShowcase } from "@/components/sections/ClientShowcase";
import { InTheFieldSection } from "@/components/sections/InTheFieldSection";
import { DeepDivePivot } from "@/components/sections/DeepDivePivot";
import { MetaventionsConstellation } from "@/components/MetaventionsConstellation";
import ResearchDispatchesShowcase from "@/components/ResearchDispatchesShowcase";

// Loading skeletons
import { JDAnalyzerSkeleton } from "@/components/LoadingSkeletons";

// Lazy load heavy components below the fold
const JDAnalyzer = dynamic(() => import("@/components/JDAnalyzer"), {
  loading: () => <JDAnalyzerSkeleton />,
});

const Testimonials = dynamic(() => import("@/components/Testimonials"), {
  ssr: true, // Keep SSR for SEO
});

const ProjectShowcase = dynamic(() => import("@/components/ProjectShowcase"), {
  ssr: true,
});

const ResumeDownload = dynamic(() => import("@/components/ResumeDownload"), {
  ssr: true,
});

const SkillsVisualization = dynamic(() => import("@/components/SkillsVisualization"), {
  ssr: true,
});

const CareerTimeline = dynamic(() => import("@/components/CareerTimeline"), {
  ssr: true,
});

const LogoWall = dynamic(() => import("@/components/LogoWall"), {
  ssr: true,
});

const CommandPalette = dynamic(() => import("@/components/CommandPalette"), {
  ssr: false, // Client-side only for keyboard events
});

const SectionNav = dynamic(() => import("@/components/SectionNav"), {
  ssr: false, // Client-side only
});

// Lazy load ambient particles (heavy animation component)
const AmbientParticles = dynamic(() => import("@/components/AmbientParticles"), {
  ssr: false, // Client-side only
});


export default function OriginalHome() {
  const { theme } = useTheme();
  const isLight = theme === "light";
  // Enable keyboard shortcuts
  useNavigationShortcuts();

  useEffect(() => {
    let frame = 0;
    let observer: ResizeObserver | undefined;
    const restoreSection = () => {
      cancelAnimationFrame(frame);
      observer?.disconnect();
      frame = requestAnimationFrame(() => {
        const fragment = window.location.hash.slice(1);
        const id = fragment === "ucw-insights" || fragment === "systems" ? "projects" : fragment === "top" ? "in-the-field" : fragment;
        const target = id ? document.getElementById(id) : null;
        if (!target) return;
        const align = () => {
          const bounds = target.getBoundingClientRect();
          if (!bounds.width && !bounds.height) return;
          target.scrollIntoView({ behavior: "instant", block: "start" });
          observer?.disconnect();
        };
        observer = new ResizeObserver(align);
        observer.observe(target);
        align();
      });
    };
    restoreSection();
    window.addEventListener("hashchange", restoreSection);
    window.addEventListener("load", restoreSection);
    window.addEventListener("pageshow", restoreSection);
    return () => {
      cancelAnimationFrame(frame);
      observer?.disconnect();
      window.removeEventListener("hashchange", restoreSection);
      window.removeEventListener("load", restoreSection);
      window.removeEventListener("pageshow", restoreSection);
    };
  }, []);

  return (
    <main id="main-content" tabIndex={-1} role="main" className="min-h-screen">
      {/* Skip to content link for keyboard navigation */}
      <SkipToContent />

      {/* Keyboard shortcuts help modal */}
      <KeyboardShortcutsHelp isLight={isLight} />

      {/* Scroll progress indicator */}
      <ScrollProgress />

      {/* Command Palette (⌘K) */}
      <CommandPalette />

      {/* Section Side Navigation */}
      <SectionNav />

      {/* Ambient particle background */}
      <AmbientParticles
        count={60}
        maxSpeed={0.25}
        connectionDistance={100}
        mouseAttraction={0.0001}
        showConnections={true}
        zIndex={-1}
      />

      {/* Navigation */}
      <Nav />

      {/* Full Access Mode banner with quick return to clean 1-2 page overview */}
      <div
        className={`pt-24 pb-2 px-4 sm:px-6 ${
          isLight ? "bg-white" : "bg-[#050505]"
        }`}
      >
        <div
          className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-3 rounded-2xl border px-4 sm:px-5 py-2.5 text-[12.5px] backdrop-blur-md transition-colors"
          style={{
            background: isLight ? "rgba(248, 250, 252, 0.9)" : "rgba(16, 17, 27, 0.78)",
            borderColor: isLight ? "rgba(99, 102, 241, 0.22)" : "rgba(168, 85, 247, 0.28)",
          }}
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="inline-flex h-2 w-2 shrink-0 rounded-full bg-[#a855f7]" aria-hidden="true" />
            <span className={`font-semibold shrink-0 ${isLight ? "text-gray-900" : "text-white"}`}>
              Full Access Mode
            </span>
            <span className={`hidden md:inline truncate ${isLight ? "text-gray-500" : "text-[#9ca3af]"}`}>
              Complete interactive portfolio, AI voice guide, JD analyzer, and full archive.
            </span>
          </div>
          <Link
            href="/"
            className={`inline-flex shrink-0 whitespace-nowrap items-center gap-1.5 font-semibold transition-colors ${
              isLight ? "text-[#4f46e5] hover:text-[#3730a3]" : "text-[#c4b5fd] hover:text-white"
            }`}
          >
            <svg aria-hidden="true" className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M19 12H5m6 6-6-6 6-6" />
            </svg>
            <span>Back to 2-page overview</span>
          </Link>
        </div>
      </div>

      {/* People and community first */}
      <InTheFieldSection isLight={isLight} compactTop={true} />

      {/* Hero */}
      <Hero />

      {/* 4-tile proof bar — lives directly under hero, above the fold */}
      <HeroProofBar />

      {/* TLDR Banner — one-line positioning + CTA */}
      <TLDRBanner />

      {/* Ask Me Anything — promoted to position 2 (right under the front block) */}
      <AskSection isLight={isLight} />

      {/* Bridge Section - Partner + AI dual language positioning */}
      <BridgeSection isLight={isLight} />

      <ProofSection isLight={isLight} />

      {/* In the Arena - promoted as real-world alignment anchor */}
      <ArenaSection isLight={isLight} />

      {/* Mid-page repeat CTA */}
      <MidCTA isLight={isLight} />

      {/* Logo Wall */}
      <LogoWall animated={true} />

      {/* Testimonials Section */}
      <Testimonials isLight={isLight} />

      {/* Client Projects */}
      <ClientShowcase isLight={isLight} />

      {/* Open-Source Research & Dispatches */}
      <ResearchDispatchesShowcase isLight={isLight} />

      {/* Project Showcase Section */}
      <ProjectShowcase isLight={isLight} />

      {/* Resume Download Section */}
      <ResumeDownload isLight={isLight} />

      {/* Interactive Career Timeline */}
      <CareerTimeline isLight={isLight} />

      {/* Skills Visualization */}
      <SkillsVisualization isLight={isLight} />

      {/* Deep-dive subpages for visitors who want technical & AI explorations */}
      <DeepDivePivot isLight={isLight} />

      {/* JD Fit Analyzer */}
      <section id="analyze" className="relative py-20 px-6">
        {/* Ambient brand wash */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2 h-[55%] blur-3xl opacity-40"
          style={{
            background: isLight
              ? "radial-gradient(ellipse 50% 60% at 50% 50%, rgba(99,102,241,0.08), transparent 70%)"
              : "radial-gradient(ellipse 50% 60% at 50% 50%, rgba(99,102,241,0.14), transparent 70%)",
          }}
        />

        <div className="relative max-w-4xl mx-auto">
          <div className="text-center mb-10">
            <span
              className={`inline-block text-[11px] font-semibold uppercase tracking-[0.2em] mb-4 ${
                isLight ? 'text-[#6366f1]/80' : 'text-[#818cf8]'
              }`}
            >
              JD Fit Analyzer
            </span>
            <h2
              className={`text-3xl md:text-4xl font-bold tracking-tight ${
                isLight ? 'text-gray-900' : 'text-white'
              }`}
            >
              Paste a JD, get the match.
            </h2>
            <p
              className={`mt-4 max-w-xl mx-auto text-[14px] leading-relaxed ${
                isLight ? 'text-gray-600' : 'text-[#a3a3a3]'
              }`}
            >
              Compares a job description with my verified career profile. AI estimates highlight relevant experience and areas to discuss.
            </p>
          </div>

          {/* Analyzer Component */}
          <JDAnalyzer />
        </div>
      </section>

      <ContactSection isLight={isLight} />

      {/* Studio & Ecosystem Constellation Strip */}
      <MetaventionsConstellation isLight={isLight} />

      {/* Footer */}
      <Footer isLight={isLight} />

      {/* Floating CTA */}
      <FloatingCTA isLight={isLight} />

      {/* Back to Top */}
      <BackToTop isLight={isLight} />
    </main>
  );
}
