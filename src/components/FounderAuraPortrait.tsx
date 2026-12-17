"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { usePrefersReducedMotion } from "@/hooks/useReducedMotion";

const OBSIDIAN_VIDEO_SRC = "/media/dico-obsidian-loop.mp4";
const OBSIDIAN_POSTER_SRC = "/media/dico-obsidian-poster.webp";

interface FounderAuraPortraitProps {
  variant?: "card" | "avatar";
  isLight?: boolean;
  alt?: string;
}

export default function FounderAuraPortrait({
  variant = "card",
  isLight = false,
  alt = "Dico Angelo, Revenue Technology Manager at EZRA",
}: FounderAuraPortraitProps) {
  const prefersReducedMotion = usePrefersReducedMotion();
  const videoRef = useRef<HTMLVideoElement>(null);
  const [userOverride, setUserOverride] = useState<"play" | "pause" | null>(null);
  const [videoReady, setVideoReady] = useState(false);
  const [videoFailed, setVideoFailed] = useState(false);

  const isAuraPlaying =
    userOverride === null ? !prefersReducedMotion : userOverride === "play";

  useEffect(() => {
    const video = videoRef.current;
    if (!video || videoFailed) return;

    if (video.readyState >= 2) {
      setVideoReady(true);
    }

    if (isAuraPlaying) {
      const playPromise = video.play();
      if (playPromise && typeof playPromise.then === "function") {
        playPromise
          .then(() => {
            setVideoReady(true);
          })
          .catch(() => {
            // Autoplay blocked or low-power mode: still portrait stays crisp underneath
          });
      }
    } else {
      video.pause();
    }
  }, [isAuraPlaying, videoFailed]);

  const handleToggleMotion = () => {
    setUserOverride(isAuraPlaying ? "pause" : "play");
  };

  if (variant === "avatar") {
    return (
      <div className="relative mx-auto h-36 w-36">
        {/* Soft Royal-Amethyst Obsidian Aura Halo */}
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute -inset-3 rounded-full blur-xl transition-opacity duration-700 ${
            isAuraPlaying ? "founder-aura-halo" : "opacity-60"
          }`}
          style={{
            background: isLight
              ? "radial-gradient(circle, rgba(123,44,255,0.28) 0%, rgba(168,85,247,0.14) 55%, transparent 78%)"
              : "radial-gradient(circle, rgba(123,44,255,0.48) 0%, rgba(168,85,247,0.24) 55%, transparent 78%)",
          }}
        />
        <div className="relative h-full w-full overflow-hidden rounded-full border-2 border-[#a855f7]/70 bg-[#050508] shadow-[0_0_40px_rgba(123,44,255,0.42)]">
          {/* Zero-CLS Still Portrait Base Layer */}
          <Image
            src={OBSIDIAN_POSTER_SRC}
            alt={alt}
            fill
            priority
            sizes="144px"
            quality={95}
            className="object-cover object-top select-none"
          />

          {/* Living Obsidian Video Loop Layer */}
          {!videoFailed && (
            <video
              ref={videoRef}
              src={OBSIDIAN_VIDEO_SRC}
              poster={OBSIDIAN_POSTER_SRC}
              autoPlay={isAuraPlaying}
              loop
              muted
              playsInline
              preload="auto"
              aria-hidden="true"
              onLoadedData={() => setVideoReady(true)}
              onCanPlay={() => setVideoReady(true)}
              onPlaying={() => setVideoReady(true)}
              onError={() => setVideoFailed(true)}
              className={`pointer-events-none absolute inset-0 h-full w-full object-cover object-top select-none transition-opacity duration-700 ${
                isAuraPlaying && videoReady ? "opacity-100" : "opacity-0"
              }`}
            />
          )}

          {/* Subtle Inner Amethyst Edge Vignette */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 rounded-full"
            style={{
              background:
                "radial-gradient(circle at 50% 45%, transparent 56%, rgba(123,44,255,0.26) 86%, rgba(5,5,8,0.62) 100%)",
            }}
          />
        </div>
      </div>
    );
  }

  return (
    <div className="relative w-full max-w-[384px]">
      {/* Refined Radial Royal-Amethyst / Obsidian Backdrop Aura */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute -inset-4 sm:-inset-5 rounded-[34px] blur-2xl transition-opacity duration-700 ${
          isAuraPlaying ? "founder-aura-halo" : "opacity-55"
        }`}
        style={{
          background: isLight
            ? "radial-gradient(ellipse 76% 74% at 50% 48%, rgba(123,44,255,0.24) 0%, rgba(168,85,247,0.14) 48%, rgba(56,189,248,0.06) 74%, transparent 100%)"
            : "radial-gradient(ellipse 78% 76% at 50% 48%, rgba(123,44,255,0.44) 0%, rgba(168,85,247,0.24) 48%, rgba(56,189,248,0.09) 74%, transparent 100%)",
        }}
      />

      {/* Obsidian Glass Portrait Bezel */}
      <div
        className={`relative rounded-3xl border p-2.5 backdrop-blur-md transition-colors ${
          isLight
            ? "bg-white/95 border-purple-200/90 shadow-[0_20px_52px_-22px_rgba(123,44,255,0.28)]"
            : "bg-[#0c0d16]/88 border-[#a855f7]/25 shadow-[0_24px_64px_-24px_rgba(123,44,255,0.42),0_20px_50px_-28px_rgba(0,0,0,0.9)]"
        }`}
      >
        {/* Top Amethyst Optical Hairline */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-8 -top-px h-px"
          style={{
            background:
              "linear-gradient(90deg, transparent, rgba(168,85,247,0.9), rgba(56,189,248,0.45), transparent)",
          }}
        />

        {/* Portrait Stage: Crisp Still Base + Layered Obsidian Aura Video Loop */}
        <div className="relative aspect-[11/10] w-full overflow-hidden rounded-2xl bg-[#050508]">
          {/* Base Layer: Instant Zero-CLS Still Portrait */}
          <Image
            src={OBSIDIAN_POSTER_SRC}
            alt={alt}
            fill
            priority
            sizes="(max-width: 1024px) 384px, 384px"
            quality={95}
            className="object-cover object-top select-none"
          />

          {/* Motion Layer: Living Obsidian Purple Aura Video Loop */}
          {!videoFailed && (
            <video
              ref={videoRef}
              src={OBSIDIAN_VIDEO_SRC}
              poster={OBSIDIAN_POSTER_SRC}
              autoPlay={isAuraPlaying}
              loop
              muted
              playsInline
              preload="auto"
              aria-hidden="true"
              onLoadedData={() => setVideoReady(true)}
              onCanPlay={() => setVideoReady(true)}
              onPlaying={() => setVideoReady(true)}
              onError={() => setVideoFailed(true)}
              className={`pointer-events-none absolute inset-0 h-full w-full object-cover object-top select-none transition-opacity duration-700 ${
                isAuraPlaying && videoReady ? "opacity-100" : "opacity-0"
              }`}
            />
          )}

          {/* Perimeter Royal-Amethyst Rim Sheen + Silky Edge Vignette (Center Un-tinted) */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                "radial-gradient(ellipse 84% 78% at 50% 42%, transparent 48%, rgba(123,44,255,0.22) 82%, rgba(5,5,8,0.68) 100%)",
            }}
          />

          {/* Bottom Scrim for Caption Legibility */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#050508]/92 via-[#050508]/35 to-transparent"
          />

          {/* Subtle Inner Glass Ring */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 rounded-2xl ring-1 ring-inset ring-white/10"
          />

          {/* Restrained Aura Motion Toggle Pill */}
          {!videoFailed && (
            <button
              type="button"
              onClick={handleToggleMotion}
              aria-pressed={isAuraPlaying}
              aria-label={isAuraPlaying ? "Pause portrait aura loop" : "Play portrait aura loop"}
              title={isAuraPlaying ? "Switch to still portrait" : "Play obsidian aura loop"}
              className="print:hidden absolute top-3 right-3 inline-flex items-center gap-1.5 rounded-full bg-[#050508]/65 px-2.5 py-1 text-[10px] font-mono uppercase tracking-[0.12em] text-[#e9d5ff] border border-white/15 backdrop-blur-md transition-colors hover:border-[#a855f7]/65 hover:bg-[#050508]/85 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#a855f7] cursor-pointer"
            >
              <span
                aria-hidden="true"
                className={`h-1.5 w-1.5 rounded-full ${
                  isAuraPlaying
                    ? "bg-[#a855f7] shadow-[0_0_8px_rgba(168,85,247,0.9)] motion-safe:animate-pulse"
                    : "bg-white/45"
                }`}
              />
              <span>{isAuraPlaying ? "Aura" : "Still"}</span>
            </button>
          )}

          {/* Editorial Portrait Caption */}
          <div className="absolute inset-x-3.5 bottom-3.5 flex items-end justify-between gap-2 text-white">
            <div>
              <p className="text-[13px] font-semibold leading-tight">Dico Angelo</p>
              <p className="text-[11px] text-white/75 mt-0.5">Toronto, Canada · BBA</p>
            </div>
            <span className="px-2.5 py-1 rounded-full text-[10px] font-mono uppercase tracking-wider bg-black/55 border border-white/15 backdrop-blur-md text-[#e9d5ff]">
              RevTech · AI
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
