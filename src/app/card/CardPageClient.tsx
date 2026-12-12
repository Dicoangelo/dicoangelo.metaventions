"use client";

import { ThemeToggle, useTheme } from "@/components/ThemeProvider";
import QrCardView from "@/components/QrCardView";

export default function CardPageClient() {
  const { theme } = useTheme();
  const isLight = theme === "light";

  return (
    <main
      className={`min-h-screen relative flex flex-col items-center justify-center px-4 py-10 overflow-hidden transition-colors ${
        isLight ? "bg-[#fafafa] text-gray-900" : "bg-[#050508] text-white"
      }`}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background: isLight
            ? "radial-gradient(ellipse 70% 50% at 50% 0%, rgba(99,102,241,0.10), transparent 70%)"
            : "radial-gradient(ellipse 70% 50% at 50% 0%, rgba(124,58,237,0.20), transparent 70%), radial-gradient(ellipse 40% 35% at 85% 90%, rgba(56,189,248,0.10), transparent 65%)",
        }}
      />

      <div className="fixed top-4 right-4 z-20">
        <ThemeToggle />
      </div>

      <div className="relative z-10 w-full">
        <QrCardView mode="page" />
      </div>
    </main>
  );
}
