"use client";

import { useState, useEffect, useCallback } from "react";
import { useTheme } from "./ThemeProvider";

interface Section {
  id: string;
  label: string;
}

const sections: Section[] = [
  { id: "hero", label: "Home" },
  { id: "ask", label: "Ask" },
  { id: "proof", label: "Proof" },
  { id: "arena", label: "Arena" },
  { id: "projects", label: "Work" },
  { id: "timeline", label: "Timeline" },
  { id: "skills", label: "Skills" },
  { id: "contact", label: "Contact" },
];

export default function SectionNav() {
  const { theme } = useTheme();
  const isLight = theme === "light";
  const [activeSection, setActiveSection] = useState("hero");
  const [isVisible, setIsVisible] = useState(false);
  const [hoveredSection, setHoveredSection] = useState<string | null>(null);
  const [focusedSection, setFocusedSection] = useState<string | null>(null);
  const [scrollProgress, setScrollProgress] = useState(0);

  // Track scroll position and active section
  useEffect(() => {
    const handleScroll = () => {
      const scrollY = window.scrollY;
      const windowHeight = window.innerHeight;
      const docHeight = document.documentElement.scrollHeight;

      // Calculate overall scroll progress
      const progress = scrollY / (docHeight - windowHeight);
      setScrollProgress(Math.min(progress, 1));

      // Show/hide based on scroll position
      setIsVisible(scrollY > windowHeight * 0.5);

      // Find active section
      let currentSection = "hero";
      for (const section of sections) {
        const element = document.getElementById(section.id);
        if (element) {
          const rect = element.getBoundingClientRect();
          if (rect.top <= windowHeight * 0.4) {
            currentSection = section.id;
          }
        }
      }
      setActiveSection(currentSection);
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll(); // Initial check

    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const scrollToSection = useCallback((id: string) => {
    if (id === "hero") {
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: "smooth" });
    }
  }, []);

  return (
    <div
      className={`
        hidden xl:block fixed right-3.5 top-1/2 -translate-y-1/2 z-40
        transition-all duration-500
        ${isVisible ? "opacity-100 translate-x-0" : "opacity-0 translate-x-4 pointer-events-none"}
      `}
    >
      {/* Progress line background */}
      <div
        className={`
          absolute left-1/2 -translate-x-1/2 top-0 bottom-0 w-px rounded-full
          ${isLight ? "bg-gray-200/90" : "bg-white/10"}
        `}
      />

      {/* Progress line fill */}
      <div
        className="absolute left-1/2 -translate-x-1/2 top-0 w-px rounded-full bg-gradient-to-b from-indigo-500 to-purple-500 transition-all duration-300"
        style={{ height: `${scrollProgress * 100}%` }}
      />

      {/* Section dots */}
      <div className="relative flex flex-col items-center gap-3.5">
        {sections.map((section, index) => {
          const isActive = section.id === activeSection;
          const isHovered = section.id === hoveredSection;
          const isFocused = section.id === focusedSection;
          const isPast = sections.findIndex((s) => s.id === activeSection) >= index;

          return (
            <div key={section.id} className="relative group flex items-center justify-center">
              {/* Tooltip - shown only on hover or keyboard focus so it never covers content */}
              <div
                className={`
                  absolute right-full mr-3 top-1/2 -translate-y-1/2
                  px-2.5 py-1 rounded-md whitespace-nowrap
                  text-xs font-medium shadow-md
                  transition-all duration-150
                  pointer-events-none
                  ${isHovered || isFocused
                    ? "opacity-100 translate-x-0"
                    : "opacity-0 translate-x-1.5"
                  }
                  ${isLight
                    ? "bg-gray-900 text-white"
                    : "bg-white text-gray-900"
                  }
                `}
              >
                {section.label}
                {/* Arrow */}
                <div
                  className={`
                    absolute left-full top-1/2 -translate-y-1/2
                    border-4 border-transparent
                    ${isLight
                      ? "border-l-gray-900"
                      : "border-l-white"
                    }
                  `}
                />
              </div>

              {/* Dot button */}
              <button
                type="button"
                onClick={() => scrollToSection(section.id)}
                onMouseEnter={() => setHoveredSection(section.id)}
                onMouseLeave={() => setHoveredSection(null)}
                onFocus={() => setFocusedSection(section.id)}
                onBlur={() => setFocusedSection(null)}
                className={`
                  relative rounded-full
                  transition-all duration-200
                  focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2
                  ${isActive
                    ? "w-2.5 h-2.5 bg-indigo-500 shadow-[0_0_10px_rgba(99,102,241,0.55)]"
                    : isPast
                    ? isLight
                      ? "w-2 h-2 bg-indigo-300 hover:bg-indigo-500"
                      : "w-2 h-2 bg-indigo-500/50 hover:bg-indigo-400"
                    : isLight
                    ? "w-2 h-2 bg-gray-300 hover:bg-gray-400"
                    : "w-2 h-2 bg-white/20 hover:bg-white/40"
                  }
                `}
                aria-label={`Go to ${section.label}`}
                aria-current={isActive ? "location" : undefined}
              />
            </div>
          );
        })}
      </div>

      {/* Scroll percentage */}
      <div
        className={`
          mt-5 text-center text-[10px] font-mono tabular-nums
          transition-opacity duration-300
          ${isLight ? "text-gray-400" : "text-gray-500"}
          ${scrollProgress > 0.05 ? "opacity-100" : "opacity-0"}
        `}
      >
        {Math.round(scrollProgress * 100)}%
      </div>
    </div>
  );
}
