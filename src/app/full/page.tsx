import type { Metadata } from "next";
import OriginalHome from "@/components/OriginalHome";
import { pageMetadata } from "@/lib/page-metadata";

export const metadata: Metadata = pageMetadata(
  "/full",
  "Full Access Mode",
  "Complete interactive portfolio for Dico Angelo: AI voice and chat guide, JD fit analyzer, 240+ catalogued events, full career timeline, projects, and technical deep dives."
);

export default function FullAccessPage() {
  return <OriginalHome />;
}
