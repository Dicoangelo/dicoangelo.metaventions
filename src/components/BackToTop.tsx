"use client";

import { useEffect, useState } from "react";

interface BackToTopProps {
  isLight: boolean;
}

export default function BackToTop({ isLight }: BackToTopProps) {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const toggleVisibility = () => {
      // Show button when page is scrolled down 400px
      if (window.scrollY > 400) {
        setIsVisible(true);
      } else {
        setIsVisible(false);
      }
    };

    window.addEventListener("scroll", toggleVisibility, { passive: true });
    return () => window.removeEventListener("scroll", toggleVisibility);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  if (!isVisible) return null;

  return (
    <button
      type="button"
      onClick={scrollToTop}
      className={`fixed bottom-5 left-5 z-40 hidden md:inline-flex items-center justify-center w-10 h-10 rounded-full border backdrop-blur-md transition-all duration-200 hover:-translate-y-0.5 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6366f1] ${
        isLight
          ? "bg-white/85 border-gray-200/90 text-gray-600 shadow-sm hover:border-[#6366f1]/40 hover:text-[#6366f1] hover:bg-white"
          : "bg-[#111116]/85 border-white/[0.10] text-[#a3a3a3] shadow-lg hover:border-[#818cf8]/40 hover:text-white"
      }`}
      aria-label="Back to top"
    >
      <svg
        aria-hidden="true"
        className="w-4 h-4"
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M5 10l7-7m0 0l7 7m-7-7v18"
        />
      </svg>
    </button>
  );
}
