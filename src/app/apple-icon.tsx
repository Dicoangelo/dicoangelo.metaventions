import { ImageResponse } from "next/og";

export const size = {
  width: 180,
  height: 180,
};
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: "#050508",
          backgroundImage:
            "radial-gradient(circle at 22% 16%, rgba(168, 85, 247, 0.52) 0%, transparent 62%), radial-gradient(circle at 82% 86%, rgba(56, 189, 248, 0.34) 0%, transparent 58%)",
          fontFamily: "sans-serif",
          position: "relative",
        }}
      >
        <div
          style={{
            color: "#ffffff",
            fontSize: 80,
            fontWeight: 800,
            letterSpacing: "-0.04em",
            lineHeight: 1,
          }}
        >
          DA
        </div>
        <div
          style={{
            marginTop: 14,
            width: 54,
            height: 5,
            borderRadius: 999,
            background: "linear-gradient(90deg, #6366f1 0%, #a855f7 55%, #38bdf8 100%)",
          }}
        />
      </div>
    ),
    { ...size }
  );
}
