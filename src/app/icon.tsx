import { ImageResponse } from "next/og";

export const size = {
  width: 64,
  height: 64,
};
export const contentType = "image/png";

export default function Icon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          borderRadius: 16,
          backgroundColor: "#050508",
          backgroundImage:
            "radial-gradient(circle at 25% 20%, rgba(168, 85, 247, 0.45) 0%, transparent 65%), radial-gradient(circle at 80% 85%, rgba(56, 189, 248, 0.28) 0%, transparent 60%)",
          border: "2px solid rgba(168, 85, 247, 0.55)",
          color: "#ffffff",
          fontSize: 28,
          fontWeight: 800,
          letterSpacing: "-0.04em",
          fontFamily: "sans-serif",
        }}
      >
        DA
      </div>
    ),
    { ...size }
  );
}
