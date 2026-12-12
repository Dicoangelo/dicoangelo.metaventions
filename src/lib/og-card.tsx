import { readFileSync } from "node:fs";
import path from "node:path";
import { ImageResponse } from "next/og";

export const OG_ALT = "Dico Angelo | Revenue Technology & GTM Operations";
export const OG_SIZE = {
  width: 1200,
  height: 630,
};
export const OG_CONTENT_TYPE = "image/png";

function getHeadshotDataUri(): string | null {
  try {
    const filePath = path.join(process.cwd(), "public", "headshot.jpg");
    const buffer = readFileSync(filePath);
    return `data:image/jpeg;base64,${buffer.toString("base64")}`;
  } catch {
    return null;
  }
}

export function renderOgCard() {
  const headshotSrc = getHeadshotDataUri();

  return new ImageResponse(
    (
      <div
        style={{
          height: "100%",
          width: "100%",
          display: "flex",
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "56px 68px",
          backgroundColor: "#050508",
          backgroundImage:
            "radial-gradient(circle at 20% 10%, rgba(124, 58, 237, 0.28) 0%, transparent 55%), radial-gradient(circle at 85% 85%, rgba(56, 189, 248, 0.16) 0%, transparent 50%)",
          position: "relative",
          fontFamily: "sans-serif",
        }}
      >
        {/* Top subtle hairline */}
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            height: 4,
            background: "linear-gradient(90deg, #6366f1 0%, #a855f7 55%, #38bdf8 100%)",
          }}
        />

        {/* Left Editorial Column */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            width: 710,
            height: 490,
          }}
        >
          {/* Status pill */}
          <div style={{ display: "flex", alignItems: "center" }}>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 10,
                padding: "8px 18px",
                borderRadius: 999,
                backgroundColor: "rgba(16, 17, 27, 0.92)",
                border: "1px solid rgba(255, 255, 255, 0.12)",
                color: "#d1d5db",
                fontSize: 18,
                fontWeight: 500,
              }}
            >
              <div
                style={{
                  width: 10,
                  height: 10,
                  borderRadius: "50%",
                  backgroundColor: "#10b981",
                }}
              />
              <span>EZRA (Adecco Group) · Toronto, Canada</span>
            </div>
          </div>

          {/* Display Name & Role */}
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            <div
              style={{
                fontSize: 72,
                fontWeight: 800,
                color: "#ffffff",
                letterSpacing: "-0.03em",
                lineHeight: 1.02,
              }}
            >
              Dico Angelo
            </div>
            <div
              style={{
                fontSize: 34,
                fontWeight: 600,
                color: "#c084fc",
                letterSpacing: "-0.015em",
                lineHeight: 1.15,
              }}
            >
              Revenue Technology &amp; GTM Operations
            </div>
            <div
              style={{
                fontSize: 21,
                color: "#9ca3af",
                lineHeight: 1.45,
                maxWidth: 670,
                marginTop: 4,
              }}
            >
              GTM systems &amp; AI workflows at EZRA, concurrent founder at Metaventions AI, and NeurIPS 2026 LP4FM poster co-author.
            </div>
          </div>

          {/* 4-Metric Strip */}
          <div
            style={{
              display: "flex",
              flexDirection: "row",
              gap: 14,
            }}
          >
            {[
              { value: "EZRA", label: "RevTech Mgr", color: "#10b981" },
              { value: "$800M+", label: "Shared Pipeline", color: "#818cf8" },
              { value: "NeurIPS '26", label: "LP4FM Poster", color: "#c084fc" },
              { value: "240+", label: "Industry Rooms", color: "#38bdf8" },
            ].map((stat) => (
              <div
                key={stat.label}
                style={{
                  display: "flex",
                  flexDirection: "column",
                  padding: "14px 18px",
                  borderRadius: 14,
                  backgroundColor: "rgba(16, 17, 27, 0.85)",
                  border: "1px solid rgba(255, 255, 255, 0.10)",
                  minWidth: 158,
                }}
              >
                <div style={{ fontSize: 24, fontWeight: 700, color: stat.color }}>
                  {stat.value}
                </div>
                <div style={{ fontSize: 14, color: "#9ca3af", marginTop: 4 }}>
                  {stat.label}
                </div>
              </div>
            ))}
          </div>

          {/* Footer URL */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 14,
              fontSize: 17,
              color: "#6b7280",
            }}
          >
            <span style={{ color: "#e5e7eb", fontWeight: 600 }}>dicoangelo.metaventionsai.com</span>
            <span>·</span>
            <span>2-Page Overview &amp; Full Access Mode</span>
          </div>
        </div>

        {/* Right Portrait Frame */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            width: 316,
            height: 430,
            padding: 10,
            borderRadius: 28,
            backgroundColor: "rgba(16, 17, 27, 0.9)",
            border: "1px solid rgba(168, 85, 247, 0.35)",
            boxShadow: "0 24px 60px rgba(0, 0, 0, 0.7)",
          }}
        >
          {headshotSrc ? (
            <img
              src={headshotSrc}
              alt="Dico Angelo"
              width={296}
              height={410}
              style={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
                objectPosition: "top",
                borderRadius: 20,
              }}
            />
          ) : (
            <div
              style={{
                width: "100%",
                height: "100%",
                borderRadius: 20,
                background: "linear-gradient(135deg, #6366f1 0%, #a855f7 100%)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "#ffffff",
                fontSize: 72,
                fontWeight: 700,
              }}
            >
              DA
            </div>
          )}
        </div>
      </div>
    ),
    {
      ...OG_SIZE,
    }
  );
}
