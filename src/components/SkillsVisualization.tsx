"use client";

import { useState, useEffect, useRef, useSyncExternalStore } from "react";
import { usePrefersReducedMotion } from "@/hooks/useReducedMotion";
import { useReadingDepth } from "./ReadingDepthProvider";

interface Skill {
  name: string;
  level: number; // Self-assessed familiarity, 0-100
  context?: string;
}

type SkillIconId = "ops" | "enterprise" | "community" | "research" | "workflows" | "agents";

interface SkillCategory {
  category: string;
  icon: SkillIconId;
  skills: Skill[];
}

function CategoryIcon({ id }: { id: SkillIconId }) {
  switch (id) {
    case "ops":
      return (
        <svg aria-hidden="true" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24">
          <path d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4" />
        </svg>
      );
    case "enterprise":
      return (
        <svg aria-hidden="true" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24">
          <path d="M3 21h18M5 21V7l8-4v18M19 21V11l-6-4M9 9v.01M9 12v.01M9 15v.01M9 18v.01" />
        </svg>
      );
    case "community":
      return (
        <svg aria-hidden="true" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24">
          <circle cx="12" cy="12" r="9" />
          <path d="M3.6 9h16.8M3.6 15h16.8M11.5 3a17 17 0 000 18M12.5 3a17 17 0 010 18" />
        </svg>
      );
    case "research":
      return (
        <svg aria-hidden="true" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24">
          <path d="M9 3h6M10 3v6.2L5.2 18a2 2 0 001.7 3h10.2a2 2 0 001.7-3L14 9.2V3" />
        </svg>
      );
    case "workflows":
      return (
        <svg aria-hidden="true" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24">
          <path d="M13 10V3L4 14h7v7l9-11h-7z" />
        </svg>
      );
    case "agents":
      return (
        <svg aria-hidden="true" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24">
          <rect x="6" y="6" width="12" height="12" rx="2" />
          <path d="M9 9h6v6H9zM9 2v4M15 2v4M9 18v4M15 18v4M2 9h4M2 15h4M18 9h4M18 15h4" />
        </svg>
      );
  }
}

interface SkillsVisualizationProps {
  isLight: boolean;
}

const skillCategories: SkillCategory[] = [
    {
      category: "Operations & Infrastructure",
      icon: "ops",
      skills: [
        { name: "Cloud Marketplace Operations", level: 95, context: "Partner operations" },
        { name: "GTM Automation & Workflow Design", level: 90, context: "Revenue technology" },
        { name: "Process Optimization", level: 92, context: "Operations practice" },
        { name: "Technical Program Management", level: 88, context: "Cross-team delivery" },
        { name: "Data Operations & Reporting", level: 85, context: "Operations reporting" },
      ],
    },
    {
      category: "Enterprise Tools",
      icon: "enterprise",
      skills: [
        { name: "Google Workspace", level: 95, context: "Workplace tools" },
        { name: "Microsoft 365 / Office Suite", level: 95, context: "Workplace tools" },
        { name: "AWS Cloud Marketplace", level: 95, context: "Partner operations" },
        { name: "Salesforce Administration", level: 88, context: "Operations support" },
        { name: "PRM (PartnerStack, Crossbeam, Reveal)", level: 85, context: "Partner systems" },
        { name: "Reporting (Salesforce, Looker Studio)", level: 82, context: "Operations reporting" },
      ],
    },
    {
      category: "Leadership & Community",
      icon: "community",
      skills: [
        { name: "Community Building & Networking", level: 92, context: "Community programs" },
        { name: "Youth & Professional Mentorship", level: 90, context: "Youth & professionals" },
        { name: "Cross-Functional Coordination", level: 90, context: "Operations practice" },
        { name: "Systems Thinking & Architecture", level: 92, context: "Systems design" },
        { name: "Workshops & Professional Discussions", level: 85, context: "Community events" },
      ],
    },
    {
      category: "Research & Knowledge Systems",
      icon: "research",
      skills: [
        { name: "Research Review & Synthesis", level: 95, context: "Independent study" },
        { name: "Self-Directed Learning & Meta-Learning", level: 95, context: "Ongoing practice" },
        { name: "Technical Writing & Documentation", level: 90, context: "Operations & builds" },
        { name: "Rapid Prototyping & Iterative Shipping", level: 88, context: "AI-assisted builds" },
        { name: "Open Source Publishing", level: 82, context: "Independent projects" },
      ],
    },
    {
      category: "Applied AI Workflows",
      icon: "workflows",
      skills: [
        { name: "Claude Code / Codex / Gemini CLI", level: 92, context: "Independent builds" },
        { name: "Prompt Design & Verification", level: 90, context: "AI-assisted builds" },
        { name: "MCP (Model Context Protocol)", level: 85, context: "Tool integrations" },
        { name: "LLM Evaluation Frameworks", level: 82, context: "Prototype testing" },
        { name: "Workflow Automation", level: 85, context: "AI-assisted builds" },
      ],
    },
    {
      category: "AI & Agentic Systems",
      icon: "agents",
      skills: [
        { name: "Prompt Engineering", level: 95, context: "Applied AI work" },
        { name: "Multi-Agent Orchestration", level: 85, context: "Independent builds" },
        { name: "Agentic Architectures", level: 85, context: "Independent builds" },
        { name: "LLM Integration & Routing", level: 82, context: "Independent builds" },
        { name: "RAG Systems (pgvector)", level: 78, context: "Independent builds" },
      ],
    },
  ];

function subscribeToDesktop(callback: () => void) {
  const media = window.matchMedia("(min-width: 768px)");
  media.addEventListener("change", callback);
  return () => media.removeEventListener("change", callback);
}

const getDesktopSnapshot = () => window.matchMedia("(min-width: 768px)").matches;
const getServerDesktopSnapshot = () => false;

export default function SkillsVisualization({ isLight }: SkillsVisualizationProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isInView, setIsInView] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [hasFocus, setHasFocus] = useState(false);
  const [isPageVisible, setIsPageVisible] = useState(true);
  const sectionRef = useRef<HTMLDivElement>(null);
  const isDesktop = useSyncExternalStore(subscribeToDesktop, getDesktopSnapshot, getServerDesktopSnapshot);
  const prefersReducedMotion = usePrefersReducedMotion();
  const { depth } = useReadingDepth();
  const showBars = depth !== "skim";
  const showExtras = depth === "deep";
  const isSkim = depth === "skim";
  const cardsPerView = isDesktop ? 2 : 1;
  const firstVisibleIndex = Math.floor(activeIndex / cardsPerView) * cardsPerView;
  const pageCount = Math.ceil(skillCategories.length / cardsPerView);
  const currentPage = Math.floor(firstVisibleIndex / cardsPerView);
  const isRotating = isInView && isPageVisible && !isPaused && !isHovered && !hasFocus && !prefersReducedMotion;
  const controlClass = `inline-flex h-11 min-w-11 items-center justify-center rounded-full border transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#6366f1] ${
    isLight
      ? "border-gray-200 bg-white text-gray-700 hover:border-[#6366f1]"
      : "border-[#6366f1]/20 bg-[#0f0f1f] text-[#ededed] hover:border-[#6366f1]"
  }`;

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => setIsInView(entry.isIntersecting),
      { threshold: 0.1 }
    );
    const section = sectionRef.current;
    if (section) observer.observe(section);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const updateVisibility = () => setIsPageVisible(document.visibilityState === "visible");
    updateVisibility();
    document.addEventListener("visibilitychange", updateVisibility);
    return () => document.removeEventListener("visibilitychange", updateVisibility);
  }, []);

  useEffect(() => {
    if (!isRotating) return;
    const timer = window.setInterval(() => {
      setActiveIndex((index) => (Math.floor(index / cardsPerView) * cardsPerView + cardsPerView) % skillCategories.length);
    }, 10000);
    return () => window.clearInterval(timer);
  }, [cardsPerView, isRotating]);

  const showPage = (page: number) => {
    const wrappedPage = (page + pageCount) % pageCount;
    setActiveIndex(wrappedPage * cardsPerView);
    setIsPaused(true);
  };

  return (
    <section
      ref={sectionRef}
      id="skills"
      className={`${isSkim ? 'py-10' : 'py-16'} px-6 ${isLight ? 'bg-gradient-to-br from-gray-50 to-blue-50' : 'bg-gradient-to-br from-[#0a0a0a] to-[#0f0a1a]'}`}
    >
      <div className="max-w-6xl mx-auto">
        <div className={`text-center ${isSkim ? 'mb-4' : 'mb-8'}`}>
          {!isSkim && (
            <span
              className={`inline-block text-[11px] font-semibold uppercase tracking-[0.2em] mb-4 ${
                isLight ? "text-[#6366f1]/80" : "text-[#818cf8]"
              }`}
            >
              Technical Expertise
            </span>
          )}

          <h2
            className={`text-3xl md:text-4xl font-bold tracking-tight ${isSkim ? '' : 'mb-3'} ${
              isLight ? "text-gray-900" : "text-white"
            }`}
          >
            Revenue operations, systems, and applied AI.
          </h2>
          {showBars && (
            <p
              className={`mt-3 max-w-2xl mx-auto text-[15px] leading-relaxed ${
                isLight ? "text-gray-600" : "text-[#a3a3a3]"
              }`}
            >
              Areas of practice across operations and AI-assisted work. Bars show self-assessed familiarity.
            </p>
          )}
        </div>

        <div
          role="region"
          aria-roledescription="carousel"
          aria-label="Areas of practice"
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
          onFocusCapture={() => setHasFocus(true)}
          onBlurCapture={(event) => {
            if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setHasFocus(false);
          }}
        >
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <p className={`text-sm ${isLight ? "text-gray-600" : "text-[#a3a3a3]"}`}>
              <span className="font-medium tabular-nums">
                {firstVisibleIndex + 1}{cardsPerView > 1 ? `–${firstVisibleIndex + cardsPerView}` : ""}
              </span> of {skillCategories.length} practice areas
            </p>
            <div className="flex items-center gap-2">
              {!prefersReducedMotion && (
                <button
                  type="button"
                  onClick={() => setIsPaused((paused) => !paused)}
                  className={`${controlClass} gap-2 px-4 text-xs font-medium`}
                  aria-label={isPaused ? "Resume practice area rotation" : "Pause practice area rotation"}
                >
                  <span aria-hidden="true">{isPaused ? "▶" : "Ⅱ"}</span>
                  {isPaused ? "Resume" : "Pause"}
                </button>
              )}
              <button type="button" className={controlClass} onClick={() => showPage(currentPage - 1)} aria-label="Previous practice areas">
                <span aria-hidden="true">←</span>
              </button>
              <button type="button" className={controlClass} onClick={() => showPage(currentPage + 1)} aria-label="Next practice areas">
                <span aria-hidden="true">→</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2" aria-live={isRotating ? "off" : "polite"} aria-atomic="false">
            {skillCategories.map((category, catIndex) => {
              const isActive = catIndex >= firstVisibleIndex && catIndex < firstVisibleIndex + cardsPerView;
              return (
                <article
                  key={category.category}
                  role="group"
                  aria-roledescription="slide"
                  aria-label={`${category.category}, ${catIndex + 1} of ${skillCategories.length}`}
                  aria-hidden={!isActive}
                  inert={!isActive}
                  className={`${isSkim ? "p-4" : "p-5 md:p-6"} min-w-0 rounded-2xl border backdrop-blur-sm ${prefersReducedMotion ? "" : "transition-opacity duration-500"} ${
                    isLight
                      ? "bg-white/85 border-gray-200/80 shadow-[0_12px_32px_-16px_rgba(15,23,42,0.12)]"
                      : "bg-white/[0.025] border-white/[0.08] shadow-[0_16px_40px_-20px_rgba(0,0,0,0.6)]"
                  } ${isActive ? "visible opacity-100" : "invisible pointer-events-none opacity-0"}`}
                  style={{ gridRow: 1, gridColumn: (catIndex % cardsPerView) + 1 }}
                >
                  <div className={`flex items-center gap-3 ${showBars ? "mb-5 min-h-10" : ""}`}>
                    <span
                      className={`inline-flex items-center justify-center w-9 h-9 rounded-xl shrink-0 ${
                        isLight
                          ? "bg-[#6366f1]/10 text-[#4f46e5]"
                          : "bg-[#6366f1]/15 text-[#a5b4fc]"
                      }`}
                      aria-hidden="true"
                    >
                      <CategoryIcon id={category.icon} />
                    </span>
                    <h3 className={`${isSkim ? "text-[15px]" : "text-[17px]"} font-bold tracking-tight leading-snug ${isLight ? "text-gray-900" : "text-white"}`}>
                      {category.category}
                    </h3>
                  </div>
                  {showBars && (
                    <div className="space-y-3">
                      {category.skills.map((skill) => (
                        <div key={skill.name}>
                          <div className="mb-1.5 flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5">
                            <span className={`text-sm font-medium ${isLight ? "text-gray-700" : "text-[#ededed]"}`}>{skill.name}</span>
                            <span className={`text-xs ${isLight ? "text-gray-600" : "text-[#a3a3a3]"}`}>{skill.context}</span>
                          </div>
                          <div
                            role="progressbar"
                            aria-label={`${skill.name}: self-assessed familiarity`}
                            aria-valuenow={skill.level}
                            aria-valuemin={0}
                            aria-valuemax={100}
                            className={`h-1.5 overflow-hidden rounded-full ${isLight ? "bg-gray-200" : "bg-[#1a1a1a]"}`}
                          >
                            <div className="h-full rounded-full bg-gradient-to-r from-[#6366f1] to-[#8b5cf6]" style={{ width: `${skill.level}%` }} />
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </article>
              );
            })}
          </div>

          <div className="mt-4 flex justify-center sm:gap-1" role="group" aria-label="Choose practice areas">
            {Array.from({ length: pageCount }, (_, page) => {
              const names = skillCategories.slice(page * cardsPerView, (page + 1) * cardsPerView).map((category) => category.category).join(" and ");
              return (
                <button
                  key={page}
                  type="button"
                  onClick={() => showPage(page)}
                  aria-label={`Show ${names}`}
                  aria-current={page === currentPage ? "true" : undefined}
                  className="flex h-11 w-11 items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6366f1]"
                >
                  <span className={`h-2 rounded-full ${prefersReducedMotion ? "" : "transition-all duration-300"} ${page === currentPage ? "w-6 bg-[#6366f1]" : `w-2 ${isLight ? "bg-gray-600" : "bg-[#a3a3a3]"}`}`} />
                </button>
              );
            })}
          </div>
        </div>

        {/* Certifications */}
        {showExtras && (
        <div className="mt-12 text-center">
          <h3 className={`text-lg font-semibold mb-4 ${isLight ? 'text-gray-700' : 'text-[#ededed]'}`}>
            Training & Accreditations
          </h3>
          <div className="flex flex-wrap justify-center gap-2.5">
            {[
              "AWS Partner: Business Accreditation",
              "AWS Partner: GenAI on AWS Essentials",
              "AWS Knowledge: Cloud Essentials",
              "Microsoft Copilot for Security",
              "Microsoft Azure AI Cloud Week",
              "Microsoft Marketplace Private Offer Best Practices",
              "Mastering Cloud Marketplaces: Partner Insight",
              "AI-First Product Leader (LinkedIn Learning)",
              "Project Management (Coursera)",
            ].map((item) => (
              <div
                key={item}
                className={`px-3.5 py-2 rounded-xl border text-[13px] ${
                  isLight ? "bg-white/80 border-gray-200/80 text-gray-700" : "bg-white/[0.03] border-white/[0.08] text-[#d4d4d4]"
                }`}
              >
                {item}
              </div>
            ))}
          </div>
        </div>
        )}

        {/* Achievements & Recognition */}
        {showExtras && (
        <div className="mt-8 text-center">
          <h3 className={`text-[15px] font-semibold mb-4 ${isLight ? 'text-gray-700' : 'text-[#ededed]'}`}>
            Achievements &amp; Recognition
          </h3>
          <div className="flex flex-wrap justify-center gap-2.5">
            <a
              href="https://openreview.net/forum?id=1E20ig92Zi"
              target="_blank"
              rel="noopener noreferrer"
              title="Can Prompting Reliably Close the Sentence-Length Dispersion Gap? (co-authored with Vittoria Lanzo)"
              className={`px-3.5 py-2 rounded-xl border text-[13px] underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#6366f1] ${
                isLight ? "bg-white/80 border-indigo-200 text-indigo-700" : "bg-[#6366f1]/10 border-[#6366f1]/30 text-[#c7d2fe]"
              }`}
            >
              NeurIPS 2026 · LP4FM Workshop · Accepted Poster · Co-author
            </a>
            {[
              "Microsoft Partner Awards (2024, 2025) · Team Contributor",
              "Catalyst 2026 Participant",
              "Contentsquare / Suger Case Study",
              "NeurIPS 2025 Attendee",
              "SpaceX Hyperloop 2019 Finalist",
              "Open-Source Tools",
              "Research-Informed Prototypes",
              "BBA Marketing, University of Windsor",
            ].map((item) => (
              <div
                key={item}
                className={`px-3.5 py-2 rounded-xl border text-[13px] ${
                  isLight ? "bg-white/80 border-gray-200/80 text-gray-700" : "bg-white/[0.03] border-white/[0.08] text-[#d4d4d4]"
                }`}
              >
                {item}
              </div>
            ))}
          </div>
        </div>
        )}
      </div>
    </section>
  );
}
