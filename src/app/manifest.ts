import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Dico Angelo | Revenue Technology & GTM Operations",
    short_name: "Dico Angelo",
    description:
      "Revenue Technology Manager at EZRA (Adecco Group), Founder at Metaventions AI, and NeurIPS 2026 LP4FM Poster #114 co-author.",
    start_url: "/card",
    scope: "/",
    display: "standalone",
    background_color: "#050508",
    theme_color: "#050508",
    icons: [
      {
        src: "/apple-icon",
        sizes: "180x180",
        type: "image/png",
      },
      {
        src: "/icon",
        sizes: "64x64",
        type: "image/png",
      },
    ],
    shortcuts: [
      {
        name: "QR Business Card",
        short_name: "QR Card",
        url: "/card",
      },
      {
        name: "2-Page Overview",
        short_name: "Overview",
        url: "/",
      },
      {
        name: "Full Access Mode",
        short_name: "Full Access",
        url: "/full",
      },
    ],
  };
}
