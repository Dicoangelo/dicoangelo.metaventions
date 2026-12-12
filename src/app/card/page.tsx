import type { Metadata } from "next";
import { pageMetadata } from "@/lib/page-metadata";
import CardPageClient from "./CardPageClient";

export const metadata: Metadata = pageMetadata(
  "/card",
  "Digital Business Card & QR",
  "Instant scannable QR card for Dico Angelo: Portfolio, 1-tap vCard contact download, December 2026 resume, and NeurIPS 2026 LP4FM Poster #114."
);

export default function CardPage() {
  return <CardPageClient />;
}
