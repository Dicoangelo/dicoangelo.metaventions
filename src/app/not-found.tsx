import type { Metadata } from "next";
import NotFoundClient from "./not-found-client";

export const metadata: Metadata = {
  title: { absolute: "Page not found | Dico Angelo" },
  description: "The page you requested could not be found on Dico Angelo's site.",
  robots: { index: false },
  // Don't inherit the homepage canonical/OG URL on error pages.
  alternates: { canonical: null },
  openGraph: {
    title: "Page not found | Dico Angelo",
  },
  twitter: {
    title: "Page not found | Dico Angelo",
  },
};

export default function NotFound() {
  return <NotFoundClient />;
}
