"use client";

import { useState, useEffect } from "react";

interface FloatingCTAProps {
  isLight: boolean;
}

export default function FloatingCTA({ isLight }: FloatingCTAProps) {
  const [isVisible, setIsVisible] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      // Show button after scrolling down 300px
      setIsVisible(window.scrollY > 300);
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const scrollToContact = () => {
    const contactSection = document.getElementById("contact");
    if (contactSection) {
      contactSection.scrollIntoView({ behavior: "smooth" });
    }
  };

  const scrollToResume = () => {
    const resumeSection = document.getElementById("resume");
    if (resumeSection) {
      resumeSection.scrollIntoView({ behavior: "smooth" });
    }
  };

  if (!isVisible) return null;

  const menuItemClass = `inline-flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl border text-[13px] font-medium backdrop-blur-md transition-all duration-150 ${
    isLight
      ? "bg-white/95 border-gray-200/90 text-gray-700 shadow-md hover:border-[#6366f1]/45 hover:text-[#4f46e5]"
      : "bg-[#121218]/95 border-white/[0.10] text-[#e5e5e5] shadow-xl hover:border-[#818cf8]/45 hover:text-white"
  }`;

  return (
    <div
      className="hidden sm:flex fixed right-5 z-40 flex-col items-end gap-2"
      style={{ bottom: "max(1.25rem, env(safe-area-inset-bottom, 0px))" }}
    >
      {/* Expanded menu */}
      {isExpanded && (
        <div
          className="flex flex-col gap-1.5 mb-1 animate-in slide-in-from-bottom-2 fade-in duration-150"
          role="menu"
          aria-label="Quick actions menu"
        >
          <button
            type="button"
            onClick={() => {
              setIsExpanded(false);
              scrollToResume();
            }}
            className={menuItemClass}
            role="menuitem"
            aria-label="Download resume - Opens resume section"
          >
            <svg aria-hidden="true" className="w-4 h-4 opacity-75" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            Download Resume
          </button>
          <button
            type="button"
            onClick={() => {
              setIsExpanded(false);
              scrollToContact();
            }}
            className={menuItemClass}
            role="menuitem"
            aria-label="Get in touch - Opens contact section"
          >
            <svg aria-hidden="true" className="w-4 h-4 opacity-75" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
            </svg>
            Get in Touch
          </button>
          <a
            href="https://www.linkedin.com/in/dico-angelo/"
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => setIsExpanded(false)}
            className={menuItemClass}
            role="menuitem"
            aria-label="Visit LinkedIn profile - Opens in new window"
          >
            <svg aria-hidden="true" className="w-4 h-4 opacity-75" fill="currentColor" viewBox="0 0 24 24">
              <path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z" />
            </svg>
            LinkedIn
          </a>
        </div>
      )}

      {/* Main button */}
      <button
        type="button"
        onClick={() => setIsExpanded(!isExpanded)}
        className={`inline-flex items-center justify-center w-11 h-11 rounded-full border backdrop-blur-md transition-all duration-200 hover:-translate-y-0.5 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6366f1] ${
          isExpanded
            ? "bg-[#6366f1] border-[#6366f1] text-white shadow-[0_10px_24px_-8px_rgba(99,102,241,0.65)]"
            : isLight
            ? "bg-white/90 border-gray-200/90 text-[#4f46e5] shadow-md hover:border-[#6366f1]/45 hover:bg-white"
            : "bg-[#121218]/90 border-white/[0.12] text-[#a5b4fc] shadow-lg hover:border-[#818cf8]/45 hover:text-white"
        }`}
        aria-label={isExpanded ? "Close menu" : "Open quick actions"}
        aria-expanded={isExpanded}
      >
        {isExpanded ? (
          <svg aria-hidden="true" className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        ) : (
          <svg aria-hidden="true" className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
          </svg>
        )}
      </button>
    </div>
  );
}
