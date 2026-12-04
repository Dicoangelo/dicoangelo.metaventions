"use client";

import dynamic from "next/dynamic";
import { AnimatedSection } from "@/components/AnimatedSection";
import { ChatSkeleton } from "@/components/LoadingSkeletons";
import { useReadingDepth } from "@/components/ReadingDepthProvider";

const Chat = dynamic(() => import("@/components/Chat"), {
  loading: () => <ChatSkeleton />,
});

interface AskSectionProps {
  isLight: boolean;
}

export function AskSection({ isLight }: AskSectionProps) {
  const { depth } = useReadingDepth();
  const showSummary = depth !== "skim";

  return (
    <AnimatedSection id="ask" className="py-20 px-6">

      <div className="max-w-6xl mx-auto">
        <div className={`text-center ${showSummary ? "mb-10" : "mb-6"}`}>
          <span
            className={`inline-block text-[11px] font-semibold uppercase tracking-[0.2em] mb-3 ${
              isLight ? "text-[#6366f1]/80" : "text-[#818cf8]"
            }`}
          >
            Interactive Guide
          </span>
          <h2 className={`text-3xl md:text-4xl font-bold tracking-tight ${isLight ? "text-gray-900" : "text-white"}`}>
            Ask Me Anything
          </h2>
          {showSummary && (
            <p className={`mt-3 max-w-xl mx-auto text-[15px] leading-relaxed ${isLight ? "text-gray-600" : "text-[#a3a3a3]"}`}>
              Ask about my current role, past experience, research, or events, by voice or text.
            </p>
          )}
        </div>
        <Chat />
      </div>
    </AnimatedSection>
  );
}
