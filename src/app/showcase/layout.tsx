import type { ReactNode } from "react";
import { pageMetadata } from "@/lib/page-metadata";

const base = pageMetadata("/showcase", "Selected AI Systems", "AI systems and research projects by Dico Angelo, founder of Metaventions AI, including PinForge-QuasiQuant and agent tooling.");

const SHOWCASE_TITLE = "Dico Angelo | AI Systems & Research Projects";

export const metadata = {
  ...base,
  title: { absolute: SHOWCASE_TITLE },
  openGraph: { ...base.openGraph, title: SHOWCASE_TITLE },
  twitter: { ...base.twitter, title: SHOWCASE_TITLE },
};

export default function ShowcaseLayout({ children }: { children: ReactNode }) {
  return children;
}
