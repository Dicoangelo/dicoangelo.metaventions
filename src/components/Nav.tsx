"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { ThemeToggle, useTheme } from "./ThemeProvider";
import ReadingDepthToggle, { ReadingDepthToggleMobile } from "./ReadingDepthToggle";

const desktopNavLinks = [
    { href: "#ask", label: "Ask", id: "ask" },
    { href: "#proof", label: "Proof", id: "proof" },
    { href: "#arena", label: "Arena", id: "arena" },
    { href: "#projects", label: "Work", id: "projects" },
    { href: "#timeline", label: "Timeline", id: "timeline" },
    { href: "#skills", label: "Skills", id: "skills" },
    { href: "#contact", label: "Contact", id: "contact" },
  ];

const navLinks = [
    { href: "#ask", label: "Ask", id: "ask" },
    { href: "#proof", label: "Proof", id: "proof" },
    { href: "#arena", label: "Arena", id: "arena" },
    { href: "#clients", label: "Clients", id: "clients" },
    { href: "#projects", label: "Work", id: "projects" },
    { href: "#resume", label: "Resume", id: "resume" },
    { href: "#timeline", label: "Timeline", id: "timeline" },
    { href: "#skills", label: "Skills", id: "skills" },
    { href: "#contact", label: "Contact", id: "contact" },
    { href: "/showcase", label: "Showcase", id: "showcase" },
  ];

function scrollBehavior(): ScrollBehavior {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches
    || document.documentElement.classList.contains("reduced-motion") ? "instant" : "smooth";
}

export default function Nav() {
  const { theme } = useTheme();
  const pathname = usePathname();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement>(null);

  // Adaptive navigation state
  const [isVisible, setIsVisible] = useState(true);
  const [isCompact, setIsCompact] = useState(false);
  const [activeSection, setActiveSection] = useState<string>("");
  const [isAtTop, setIsAtTop] = useState(true);

  const lastScrollY = useRef(0);
  const ticking = useRef(false);

  const isHomePage = pathname === "/";
  const currentSection = isHomePage ? activeSection : pathname.slice(1);

  useEffect(() => {
    if (!isMobileMenuOpen) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsMobileMenuOpen(false);
        menuButtonRef.current?.focus();
      }
    };
    document.addEventListener("keydown", closeOnEscape);
    return () => document.removeEventListener("keydown", closeOnEscape);
  }, [isMobileMenuOpen]);

  // Handle scroll behavior
  const handleScroll = useCallback(() => {
    const currentScrollY = window.scrollY;
    const heroHeight = window.innerHeight * 0.8;

    setIsAtTop(currentScrollY < 50);
    setIsCompact(currentScrollY > heroHeight);

    // Always keep nav visible — no hide-on-scroll
    setIsVisible(true);

    lastScrollY.current = currentScrollY;
    ticking.current = false;
  }, []);

  // Throttled scroll handler using RAF
  useEffect(() => {
    const onScroll = () => {
      if (!ticking.current) {
        window.requestAnimationFrame(handleScroll);
        ticking.current = true;
      }
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    const initialFrame = window.requestAnimationFrame(handleScroll);

    return () => {
      window.removeEventListener("scroll", onScroll);
      window.cancelAnimationFrame(initialFrame);
    };
  }, [handleScroll]);

  // Track active section using IntersectionObserver (home page only)
  useEffect(() => {
    if (!isHomePage) return;

    const sections = navLinks
      .filter((link) => link.href.startsWith("#"))
      .map((link) => document.getElementById(link.id))
      .filter(Boolean) as HTMLElement[];

    if (sections.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && entry.intersectionRatio >= 0.3) {
            setActiveSection(entry.target.id);
          }
        });
      },
      {
        rootMargin: "-20% 0px -60% 0px",
        threshold: [0.3],
      }
    );

    sections.forEach((section) => observer.observe(section));

    return () => {
      sections.forEach((section) => observer.unobserve(section));
    };
  }, [isHomePage]);

  // Smooth scroll to hash on page load (for /#section navigation)
  useEffect(() => {
    if (!isHomePage) return;
    const hash = window.location.hash;
    if (hash) {
      const id = hash.replace("#", "");
      // Small delay to let the page render before scrolling
      requestAnimationFrame(() => {
        const el = document.getElementById(id);
        if (el) {
          el.scrollIntoView({ behavior: scrollBehavior() });
          setActiveSection(id);
        }
      });
    }
  }, [isHomePage]);

  const handleLinkClick = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    setIsMobileMenuOpen(false);

    // Preserve native cross-page fragment navigation and modified clicks.
    if (!isHomePage || href.startsWith("/")) return;

    e.preventDefault();

    // Anchor links on home page — smooth scroll
    const targetId = href.replace("#", "");
    const element = document.getElementById(targetId);
    if (element) {
      element.scrollIntoView({ behavior: scrollBehavior() });
      setActiveSection(targetId);
      // Update URL without reload
      window.history.replaceState(window.history.state, "", href);
    }
  };

  const handleLogoClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    setIsMobileMenuOpen(false);
    if (!isHomePage) return; // let Next.js Link navigate to "/"
    e.preventDefault();
    window.scrollTo({ top: 0, behavior: scrollBehavior() });
    setActiveSection("");
    window.history.replaceState(window.history.state, "", "/");
  };

  return (
    <nav
      aria-label="Main navigation"
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        isVisible ? "translate-y-0" : "-translate-y-full"
      }`}
      style={{
        // Add subtle shadow when not at top
        boxShadow: isAtTop ? "none" : "0 1px 3px rgba(0, 0, 0, 0.1)",
      }}
    >
      {/* Background with blur and transparency */}
      <div
        className={`absolute inset-0 transition-all duration-300 ${
          theme === "light"
            ? "bg-white/90 border-b border-gray-200/80"
            : "bg-[#0a0a0a]/85 border-b border-[#262626]/80"
        }`}
        style={{
          backdropFilter: "blur(12px)",
          WebkitBackdropFilter: "blur(12px)",
        }}
      />

      {/* Content */}
      <div
        className={`relative max-w-6xl mx-auto px-4 sm:px-6 transition-all duration-300 ${
          isCompact ? "py-2.5" : "py-4"
        }`}
      >
        <div className="flex justify-between items-center gap-2">
          {/* Logo */}
          <Link
            href="/"
            aria-label="Dico Angelo, home"
            onClick={handleLogoClick}
            className={`group inline-flex shrink-0 items-center gap-2 whitespace-nowrap font-bold tracking-tight transition-all duration-300 hover:opacity-90 ${
              isCompact ? "text-[15px]" : "text-[15px] sm:text-[16px]"
            }`}
          >
            <span
              aria-hidden="true"
              className="inline-block w-2 h-2 shrink-0 rounded-full transition-transform duration-300 group-hover:scale-110"
              style={{
                background: "linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)",
                boxShadow: "0 0 12px rgba(99,102,241,0.6)",
              }}
            />
            <span>Dico Angelo</span>
          </Link>

          {/* Desktop Navigation */}
          <div
            className={`hidden lg:flex shrink-0 items-center gap-1 text-[13.5px] font-medium ${
              theme === "light" ? "text-gray-600" : "text-[#a3a3a3]"
            }`}
          >
            {desktopNavLinks.map((link) => {
              const isRoute = link.href.startsWith("/");
              const isActive = currentSection === link.id;
              const className = `relative shrink-0 whitespace-nowrap px-2.5 py-1.5 rounded-lg transition-all duration-200 ${
                isActive
                  ? theme === "light"
                    ? "text-[var(--accent)] bg-[var(--accent)]/10"
                    : "text-white bg-[var(--accent)]/20"
                  : theme === "light"
                  ? "hover:text-gray-900 hover:bg-gray-100/80"
                  : "hover:text-white hover:bg-white/[0.06]"
              }`;
              const dot = isActive && (
                <span className="absolute bottom-0.5 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-[var(--accent)]" />
              );

              return isRoute ? (
                <Link key={link.href} href={link.href} className={className}>
                  {link.label}
                  {dot}
                </Link>
              ) : (
                <a
                  key={link.href}
                  href={isHomePage ? link.href : `/${link.href}`}
                  aria-current={isActive ? "location" : undefined}
                  onClick={(e) => handleLinkClick(e, link.href)}
                  className={className}
                >
                  {link.label}
                  {dot}
                </a>
              );
            })}
            <div className="ml-2 pl-2.5 border-l border-[var(--border)] flex shrink-0 items-center gap-2">
              {isHomePage && (
                <button
                  type="button"
                  onClick={() => window.dispatchEvent(new CustomEvent("open-command-palette"))}
                  aria-label="Open command palette"
                  title="Quick jump (⌘K)"
                  className={`inline-flex items-center gap-1.5 h-8 px-2.5 rounded-lg border text-xs font-medium transition-colors ${
                    theme === "light"
                      ? "border-gray-200/90 bg-white/80 text-gray-500 hover:border-gray-300 hover:text-gray-800"
                      : "border-white/[0.09] bg-white/[0.03] text-[#8a8a8a] hover:border-white/[0.18] hover:text-white"
                  }`}
                >
                  <svg aria-hidden="true" className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                  <kbd className="font-mono text-[10px]">⌘K</kbd>
                </button>
              )}
              <ReadingDepthToggle />
              <ThemeToggle />
            </div>
          </div>

          {/* Mobile Menu Button */}
          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2 lg:hidden">
            {isHomePage && (
              <button
                type="button"
                onClick={() => window.dispatchEvent(new CustomEvent("open-command-palette"))}
                aria-label="Open quick jump search"
                className={`inline-flex items-center justify-center h-9 w-9 rounded-lg border transition-colors ${
                  theme === "light"
                    ? "border-gray-200/90 bg-white/80 text-gray-600 hover:bg-gray-100"
                    : "border-white/[0.09] bg-white/[0.03] text-[#a3a3a3] hover:bg-white/10"
                }`}
              >
                <svg aria-hidden="true" className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </button>
            )}
            <ReadingDepthToggleMobile />
            <div className="hidden md:block">
              <ReadingDepthToggle />
            </div>
            <ThemeToggle />
            <button
              ref={menuButtonRef}
              type="button"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className={`p-2.5 rounded-lg transition-all duration-200 ${
                theme === "light"
                  ? "hover:bg-gray-100 text-gray-600"
                  : "hover:bg-white/10 text-[#a3a3a3]"
              } ${isMobileMenuOpen ? "bg-[var(--accent)]/10 text-[var(--accent)]" : ""}`}
              aria-label={isMobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
              aria-controls="mobile-navigation-links"
              aria-expanded={isMobileMenuOpen}
            >
              <div className="w-5 h-5 relative">
                {/* Animated hamburger to X */}
                <span
                  className={`absolute left-0 w-5 h-0.5 bg-current transition-all duration-300 ${
                    isMobileMenuOpen ? "top-2 rotate-45" : "top-1"
                  }`}
                />
                <span
                  className={`absolute left-0 top-2 w-5 h-0.5 bg-current transition-all duration-300 ${
                    isMobileMenuOpen ? "opacity-0 scale-0" : "opacity-100 scale-100"
                  }`}
                />
                <span
                  className={`absolute left-0 w-5 h-0.5 bg-current transition-all duration-300 ${
                    isMobileMenuOpen ? "top-2 -rotate-45" : "top-3"
                  }`}
                />
              </div>
            </button>
          </div>
        </div>

        {/* Mobile Menu Dropdown */}
        <div
          id="mobile-navigation-links"
          inert={!isMobileMenuOpen}
          aria-hidden={!isMobileMenuOpen}
          className={`lg:hidden overflow-x-hidden transition-all duration-300 ease-out ${
            isMobileMenuOpen ? "max-h-[calc(100dvh-5rem)] overflow-y-auto opacity-100 mt-3 pt-3" : "max-h-0 overflow-y-hidden opacity-0"
          } ${theme === "light" ? "border-gray-200" : "border-[#262626]"} ${
            isMobileMenuOpen ? "border-t" : ""
          }`}
        >
          <div className="flex flex-col gap-1 pb-2">
            {navLinks.map((link, index) => {
              const isRoute = link.href.startsWith("/");
              const isActive = currentSection === link.id;
              const className = `whitespace-nowrap px-3 py-2.5 rounded-lg text-sm transition-all duration-200 ${
                isActive
                  ? theme === "light"
                    ? "bg-[var(--accent)]/10 text-[var(--accent)] font-medium"
                    : "bg-[var(--accent)]/20 text-white font-medium"
                  : theme === "light"
                  ? "text-gray-700 hover:bg-gray-100 hover:text-gray-900"
                  : "text-[#a3a3a3] hover:bg-white/5 hover:text-white"
              }`;
              const style = {
                transitionDelay: isMobileMenuOpen ? `${index * 30}ms` : "0ms",
                transform: isMobileMenuOpen ? "translateX(0)" : "translateX(-10px)",
                opacity: isMobileMenuOpen ? 1 : 0,
              };
              const content = (
                <span className="flex items-center gap-2">
                  {isActive && (
                    <span className="w-1.5 h-1.5 rounded-full bg-[var(--accent)]" />
                  )}
                  {link.label}
                </span>
              );

              return isRoute ? (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setIsMobileMenuOpen(false)}
                  className={className}
                  style={style}
                >
                  {content}
                </Link>
              ) : (
                <a
                  key={link.href}
                  href={isHomePage ? link.href : `/${link.href}`}
                  aria-current={isActive ? "location" : undefined}
                  onClick={(e) => handleLinkClick(e, link.href)}
                  className={className}
                  style={style}
                >
                  {content}
                </a>
              );
            })}
          </div>
        </div>
      </div>
    </nav>
  );
}
