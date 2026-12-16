"use client";

import React from "react";
import type { ToastItem } from "./types";

interface ToastStackProps {
  toasts: ToastItem[];
  onDismiss: (id: number) => void;
}

const TONE_STYLES: Record<
  ToastItem["tone"],
  { border: string; dot: string; title: string }
> = {
  success: {
    border: "border-teal-400/45",
    dot: "bg-[#00f5d4]",
    title: "text-[#00f5d4]",
  },
  info: {
    border: "border-sky-400/45",
    dot: "bg-sky-400",
    title: "text-sky-300",
  },
  warning: {
    border: "border-amber-400/45",
    dot: "bg-amber-400",
    title: "text-amber-300",
  },
};

export default function ToastStack({ toasts, onDismiss }: ToastStackProps) {
  return (
    <div
      aria-live="polite"
      aria-atomic="false"
      className="pointer-events-none fixed bottom-4 right-4 z-50 flex w-[calc(100vw-2rem)] max-w-sm flex-col gap-2"
    >
      {toasts.map((toast) => {
        const style = TONE_STYLES[toast.tone];
        return (
          <div
            key={toast.id}
            role="status"
            className={`pointer-events-auto flex items-start justify-between gap-3 rounded-xl border ${style.border} bg-[#10111b]/95 px-3.5 py-2.5 shadow-[0_12px_36px_rgba(0,0,0,0.6)] backdrop-blur-xl transition-all duration-200 motion-reduce:transition-none`}
          >
            <div className="flex min-w-0 items-start gap-2.5">
              <span
                aria-hidden="true"
                className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${style.dot}`}
              />
              <div className="min-w-0">
                <div className={`font-mono text-xs font-bold ${style.title}`}>
                  {toast.title}
                </div>
                {toast.detail && (
                  <div className="mt-0.5 break-words text-[11.5px] leading-snug text-zinc-300">
                    {toast.detail}
                  </div>
                )}
              </div>
            </div>
            <button
              type="button"
              onClick={() => onDismiss(toast.id)}
              aria-label={`Dismiss notification: ${toast.title}`}
              className="shrink-0 rounded-md px-1.5 py-0.5 font-mono text-[11px] text-zinc-400 transition hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-400"
            >
              x
            </button>
          </div>
        );
      })}
    </div>
  );
}
