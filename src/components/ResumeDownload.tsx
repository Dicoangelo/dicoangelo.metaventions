"use client";

import { useState } from "react";
import { useReadingDepth } from "./ReadingDepthProvider";

interface ResumeDownloadProps {
  isLight: boolean;
}

export default function ResumeDownload({ isLight }: ResumeDownloadProps) {
  const [downloading, setDownloading] = useState(false);
  const { depth } = useReadingDepth();
  const showSummary = depth !== "skim";
  const showDeep = depth === "deep";

  const handleDownload = async (format: 'pdf' | 'docx') => {
    setDownloading(true);

    // Track download (you can add analytics here)
    if (typeof window !== 'undefined' && (window as any).gtag) {
      (window as any).gtag('event', 'resume_download', {
        format: format,
        timestamp: new Date().toISOString()
      });
    }

    // Simulate download delay for UX
    await new Promise(resolve => setTimeout(resolve, 500));

    // Download the resume file
    const link = document.createElement('a');
    const filename = format === 'pdf'
      ? '/Dico_Angelo_Resume.pdf'
      : '/Dico_Angelo_Resume.docx';
    link.href = filename;
    link.download = `Dico_Angelo_Resume.${format}`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    setDownloading(false);
  };

  return (
    <section
      id="resume"
      className={`py-20 px-6 ${isLight ? 'bg-gradient-to-br from-blue-50 to-purple-50' : 'bg-gradient-to-br from-[#0a0a1a] to-[#1a0a1a]'}`}
    >
      <div className="max-w-4xl mx-auto">
        <div className={`p-8 md:p-12 rounded-2xl border-2 ${
          isLight
            ? 'bg-white border-blue-200 shadow-xl'
            : 'bg-[#0f0f1f] border-[#6366f1]/30 shadow-2xl'
        }`}>
          <div className="text-center mb-8">
            <span
              className={`inline-block text-[11px] font-semibold uppercase tracking-[0.2em] mb-4 ${
                isLight ? "text-[#6366f1]/80" : "text-[#818cf8]"
              }`}
            >
              Resume Available
            </span>

            <h2
              className={`text-3xl md:text-4xl font-bold tracking-tight mb-3 ${
                isLight ? "text-gray-900" : "text-white"
              }`}
            >
              Take it with you.
            </h2>
            {showSummary && (
              <p className={`text-[14px] leading-relaxed mb-2 ${isLight ? 'text-gray-600' : 'text-[#a3a3a3]'}`}>
                Revenue Technology · GTM Operations · AI-Assisted Automation
              </p>
            )}
            {showDeep && (
              <p className={`text-[12px] ${isLight ? 'text-gray-500' : 'text-[#737373]'}`}>
                Updated December 2026 · PDF and Word formats
              </p>
            )}
          </div>

          {/* Key Highlights */}
          {showSummary && (
          <div className="grid grid-cols-3 gap-2 md:gap-4 mb-8">
            <div className={`px-2 py-4 sm:p-4 rounded-lg text-center ${
              isLight ? 'bg-gray-50' : 'bg-[#1a1a1a]'
            }`}>
              <p className="text-lg sm:text-2xl font-bold text-[#6366f1] mb-1">$800M+</p>
              <p className={`text-xs ${isLight ? 'text-gray-600' : 'text-[#737373]'}`}>
                Shared pipeline TCV co-registered at Contentsquare
              </p>
            </div>
            <div className={`px-2 py-4 sm:p-4 rounded-lg text-center ${
              isLight ? 'bg-gray-50' : 'bg-[#1a1a1a]'
            }`}>
              <p className="text-lg sm:text-2xl font-bold text-[#6366f1] mb-1">2026</p>
              <p className={`text-xs ${isLight ? 'text-gray-600' : 'text-[#737373]'}`}>
                NeurIPS LP4FM workshop · Accepted poster co-author
              </p>
            </div>
            <div className={`px-2 py-4 sm:p-4 rounded-lg text-center ${
              isLight ? 'bg-gray-50' : 'bg-[#1a1a1a]'
            }`}>
              <p className="text-lg sm:text-2xl font-bold text-[#6366f1] mb-1">97%</p>
              <p className={`text-xs ${isLight ? 'text-gray-600' : 'text-[#737373]'}`}>
                Deal-Registration Approval at Contentsquare
              </p>
            </div>
          </div>
          )}

          {/* Download Buttons */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button
              onClick={() => handleDownload('pdf')}
              disabled={downloading}
              className="group px-8 py-4 bg-[#6366f1] hover:bg-[#5558e3] disabled:bg-gray-400 text-white rounded-xl font-semibold transition-all shadow-lg hover:shadow-xl hover:scale-105 flex items-center justify-center gap-2"
              aria-label="Download resume as PDF"
            >
              {downloading ? (
                <>
                  <svg aria-hidden="true" className="animate-spin w-5 h-5" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"/>
                  </svg>
                  <span>Downloading...</span>
                </>
              ) : (
                <>
                  <svg aria-hidden="true" className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                  <span>Download PDF</span>
                </>
              )}
            </button>

            <button
              onClick={() => handleDownload('docx')}
              disabled={downloading}
              className={`group px-8 py-4 border-2 rounded-xl font-semibold transition-all hover:scale-105 flex items-center justify-center gap-2 ${
                isLight
                  ? 'bg-white hover:bg-gray-50 border-gray-300 text-gray-800'
                  : 'bg-[#1a1a1a] hover:bg-[#2a2a2a] border-[#3a3a3a]'
              } disabled:opacity-50 disabled:cursor-not-allowed`}
              aria-label="Download resume as DOCX"
            >
              <svg aria-hidden="true" className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              <span>Download DOCX</span>
            </button>
          </div>

          {/* Quick Links */}
          {showDeep && (
          <div className="mt-8 pt-6 border-t border-[#262626] text-center">
            <p className={`text-sm mb-3 ${isLight ? 'text-gray-600' : 'text-[#737373]'}`}>
              Or view my work directly:
            </p>
            <div className="flex flex-wrap gap-3 justify-center">
              <a
                href="/RECRUITER_QUICK_FACTS.md"
                target="_blank"
                rel="noopener noreferrer"
                className={`text-sm px-4 py-2 rounded-lg border transition-colors ${
                  isLight
                    ? 'border-gray-200 hover:bg-gray-50'
                    : 'border-[#262626] hover:bg-[#1a1a1a]'
                }`}
              >
                Recruiter Quick Facts →
              </a>
              <a
                href="/TECHNICAL_DOSSIER.md"
                target="_blank"
                rel="noopener noreferrer"
                className={`text-sm px-4 py-2 rounded-lg border transition-colors ${
                  isLight
                    ? 'border-gray-200 hover:bg-gray-50'
                    : 'border-[#262626] hover:bg-[#1a1a1a]'
                }`}
              >
                Technical Overview →
              </a>
              <a
                href="https://github.com/Dicoangelo"
                target="_blank"
                rel="noopener noreferrer"
                className={`text-sm px-4 py-2 rounded-lg border transition-colors ${
                  isLight
                    ? 'border-gray-200 hover:bg-gray-50'
                    : 'border-[#262626] hover:bg-[#1a1a1a]'
                }`}
              >
                GitHub →
              </a>
              <a
                href="https://www.linkedin.com/in/dico-angelo/"
                target="_blank"
                rel="noopener noreferrer"
                className={`text-sm px-4 py-2 rounded-lg border transition-colors ${
                  isLight
                    ? 'border-gray-200 hover:bg-gray-50'
                    : 'border-[#262626] hover:bg-[#1a1a1a]'
                }`}
              >
                LinkedIn →
              </a>
              <a
                href="https://www.npmjs.com/org/metaventionsai"
                target="_blank"
                rel="noopener noreferrer"
                className={`text-sm px-4 py-2 rounded-lg border transition-colors ${
                  isLight
                    ? 'border-gray-200 hover:bg-gray-50'
                    : 'border-[#262626] hover:bg-[#1a1a1a]'
                }`}
              >
                npm Packages →
              </a>
            </div>
          </div>
          )}
        </div>
      </div>
    </section>
  );
}
