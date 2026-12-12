"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useTheme } from "@/components/ThemeProvider";
import { QR_TARGETS, type QrTargetId } from "@/lib/qr-codes";
import { CURRENT_ROLE } from "@/lib/current-role";

interface QrCardViewProps {
  mode?: "page" | "modal";
  onClose?: () => void;
}

export default function QrCardView({ mode = "page", onClose }: QrCardViewProps) {
  const { theme } = useTheme();
  const isLight = theme === "light";
  const [selectedId, setSelectedId] = useState<QrTargetId>("portfolio");
  const [copied, setCopied] = useState(false);

  const activeTarget = QR_TARGETS.find((t) => t.id === selectedId) ?? QR_TARGETS[0];

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText("dicoangelo@metaventionsai.com");
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard API unavailable; mailto link remains directly clickable.
    }
  };

  return (
    <div
      className={`relative w-full max-w-md mx-auto overflow-hidden rounded-3xl border p-6 sm:p-7 backdrop-blur-xl ${
        isLight
          ? "bg-white border-gray-200/90 text-gray-900 shadow-[0_24px_60px_-24px_rgba(15,23,42,0.22)]"
          : "bg-[#0b0c14]/95 border-[#a855f7]/30 text-white shadow-[0_28px_70px_-24px_rgba(0,0,0,0.9)]"
      }`}
    >
      {/* Top Black Amethyst hairline */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-8 -top-px h-px"
        style={{
          background: "linear-gradient(90deg, transparent, #6366f1, #a855f7, #38bdf8, transparent)",
        }}
      />

      {/* Header row: portrait + identity + optional close */}
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3.5 min-w-0">
          <div className="relative w-12 h-12 shrink-0 rounded-2xl overflow-hidden border border-[#a855f7]/45">
            <Image
              src="/headshot.jpg"
              alt="Dico Angelo"
              fill
              sizes="48px"
              className="object-cover object-top"
            />
          </div>
          <div className="min-w-0">
            <h1 className="text-[17px] font-bold tracking-tight leading-tight truncate">
              Dico Angelo
            </h1>
            <p className={`text-[12px] leading-snug truncate ${isLight ? "text-gray-600" : "text-[#9ca3af]"}`}>
              {CURRENT_ROLE.title} · EZRA
            </p>
            <p className={`text-[11px] truncate ${isLight ? "text-[#4f46e5]" : "text-[#c084fc]"}`}>
              Metaventions AI · NeurIPS &apos;26 LP4FM
            </p>
          </div>
        </div>

        {mode === "modal" && onClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Close QR card"
            className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border text-sm transition-colors cursor-pointer ${
              isLight
                ? "border-gray-200 text-gray-500 hover:text-gray-900 hover:bg-gray-100"
                : "border-white/10 text-[#9ca3af] hover:text-white hover:bg-white/10"
            }`}
          >
            <svg aria-hidden="true" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
            </svg>
          </button>
        )}
      </div>

      {/* 3-Mode QR Switcher */}
      <div
        role="tablist"
        aria-label="QR code destination"
        className={`mt-5 grid grid-cols-3 gap-1.5 rounded-xl p-1 border ${
          isLight ? "bg-gray-100/90 border-gray-200/80" : "bg-white/[0.04] border-white/[0.08]"
        }`}
      >
        {QR_TARGETS.map((target) => {
          const isSelected = target.id === activeTarget.id;
          return (
            <button
              key={target.id}
              type="button"
              role="tab"
              aria-selected={isSelected}
              onClick={() => setSelectedId(target.id)}
              className={`px-2 py-2 rounded-lg text-[12px] font-semibold whitespace-nowrap transition-all cursor-pointer ${
                isSelected
                  ? isLight
                    ? "bg-white text-gray-950 shadow-xs"
                    : "bg-[#6366f1] text-white shadow-sm"
                  : isLight
                    ? "text-gray-600 hover:text-gray-950"
                    : "text-[#9ca3af] hover:text-white"
              }`}
            >
              {target.label}
            </button>
          );
        })}
      </div>

      {/* High-contrast white QR frame (guaranteed camera scannability in dark or light mode) */}
      <div className="mt-5 flex flex-col items-center">
        <div className="rounded-2xl bg-white p-4 shadow-md ring-1 ring-black/5">
          <svg
            role="img"
            aria-label={`QR code for ${activeTarget.label}: ${activeTarget.url}`}
            viewBox={`0 0 ${activeTarget.size} ${activeTarget.size}`}
            className="w-48 h-48 sm:w-52 sm:h-52 block"
            shapeRendering="crispEdges"
          >
            <rect width={activeTarget.size} height={activeTarget.size} fill="#ffffff" />
            <path d={activeTarget.path} fill="#050508" />
          </svg>
        </div>

        <p className={`mt-3 text-[13px] font-semibold ${isLight ? "text-gray-900" : "text-white"}`}>
          {activeTarget.subtitle}
        </p>
        <p className={`mt-0.5 text-[10.5px] sm:text-[11.5px] font-mono truncate max-w-full text-center ${isLight ? "text-gray-500" : "text-[#9ca3af]"}`}>
          {activeTarget.url.replace(/^https:\/\//, "")}
        </p>
      </div>

      {/* Instant Action Pills */}
      <div className="mt-5 grid grid-cols-2 gap-2.5">
        <a
          href="/dico-angelo.vcf"
          download
          className="inline-flex h-10 items-center justify-center gap-1.5 rounded-xl text-[12.5px] font-semibold text-white transition-all hover:-translate-y-0.5"
          style={{
            background: "linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)",
          }}
        >
          <span>Save Contact (.vcf)</span>
        </a>
        <a
          href="/Dico_Angelo_Resume.pdf"
          download
          className={`inline-flex h-10 items-center justify-center gap-1.5 rounded-xl border text-[12.5px] font-semibold transition-all hover:-translate-y-0.5 ${
            isLight
              ? "bg-white border-gray-200 text-gray-800 hover:border-gray-300"
              : "bg-white/[0.05] border-white/[0.12] text-white hover:border-white/[0.25]"
          }`}
        >
          <span>Resume PDF</span>
        </a>
        <button
          type="button"
          onClick={handleCopyEmail}
          className={`inline-flex h-10 items-center justify-center gap-1.5 rounded-xl border text-[12.5px] font-semibold transition-all cursor-pointer ${
            copied
              ? isLight
                ? "bg-emerald-50 border-emerald-300 text-emerald-700"
                : "bg-emerald-500/15 border-emerald-500/35 text-emerald-300"
              : isLight
                ? "bg-white border-gray-200 text-gray-700 hover:border-gray-300"
                : "bg-white/[0.04] border-white/[0.10] text-[#d1d5db] hover:text-white"
          }`}
        >
          <span>{copied ? "Email Copied" : "Copy Email"}</span>
        </button>
        <Link
          href="/full"
          onClick={onClose}
          className={`inline-flex h-10 items-center justify-center gap-1.5 rounded-xl border text-[12.5px] font-semibold transition-all ${
            isLight
              ? "bg-gray-900 border-gray-900 text-white hover:bg-gray-800"
              : "bg-white/[0.05] border-[#a855f7]/35 text-[#e9d5ff] hover:bg-[#a855f7]/15"
          }`}
        >
          <span>Full Access →</span>
        </Link>
      </div>

      {/* Footer navigation */}
      <div
        className={`mt-5 pt-4 border-t flex items-center justify-between text-[12px] ${
          isLight ? "border-gray-200/80 text-gray-500" : "border-white/[0.08] text-[#9ca3af]"
        }`}
      >
        {mode === "page" ? (
          <Link href="/" className={isLight ? "hover:text-gray-900" : "hover:text-white"}>
            ← 2-Page Overview
          </Link>
        ) : (
          <Link
            href="/card"
            onClick={onClose}
            className={isLight ? "hover:text-gray-900" : "hover:text-white"}
          >
            Open standalone /card →
          </Link>
        )}
        <a
          href="https://www.linkedin.com/in/dico-angelo/"
          target="_blank"
          rel="noopener noreferrer"
          className={isLight ? "hover:text-gray-900" : "hover:text-white"}
        >
          LinkedIn ↗
        </a>
      </div>
    </div>
  );
}
