import type { Metadata } from "next";
import LandingHome from "@/components/LandingHome";
import { HOME_DESCRIPTION, HOME_TITLE, jsonLd, profilePageJsonLd } from "@/lib/structured-data";

export const metadata: Metadata = {
  title: { absolute: HOME_TITLE },
  description: HOME_DESCRIPTION,
  alternates: { canonical: "/" },
  openGraph: {
    title: HOME_TITLE,
    description: HOME_DESCRIPTION,
  },
  twitter: {
    title: HOME_TITLE,
    description: HOME_DESCRIPTION,
  },
};

export default function Home() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLd(profilePageJsonLd) }}
      />
      <LandingHome />
    </>
  );
}
