import type { Metadata } from "next";
import OriginalHome from "@/components/OriginalHome";
import { pageMetadata } from "@/lib/page-metadata";
import { jsonLd, lp4fmArticleJsonLd } from "@/lib/structured-data";

const base = pageMetadata(
  "/full",
  "Full Access Mode",
  "Dico Angelo's full portfolio: AI research including the NeurIPS 2026 LP4FM workshop paper, Metaventions AI projects, and revenue technology and GTM systems work."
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
