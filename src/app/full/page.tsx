import type { Metadata } from "next";
import OriginalHome from "@/components/OriginalHome";
import { pageMetadata } from "@/lib/page-metadata";
import { jsonLd, lp4fmArticleJsonLd } from "@/lib/structured-data";

const base = pageMetadata(
  "/full",
  "Full Access Mode",
  "Complete interactive portfolio for Dico Angelo: AI voice and chat guide, JD fit analyzer, 240+ catalogued events, full career timeline, projects, and technical deep dives."
);

const FULL_TITLE = "Dico Angelo | Full Portfolio, Research & Projects";

export const metadata: Metadata = {
  ...base,
  title: { absolute: FULL_TITLE },
  openGraph: { ...base.openGraph, title: FULL_TITLE },
  twitter: { ...base.twitter, title: FULL_TITLE },
};

export default function FullAccessPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLd(lp4fmArticleJsonLd) }}
      />
      <OriginalHome />
    </>
  );
}
