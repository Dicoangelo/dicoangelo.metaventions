import type { Metadata, Viewport } from "next";
import Script from "next/script";
import "./globals.css";
import { ThemeProvider } from "@/components/ThemeProvider";
import { ReadingDepthProvider } from "@/components/ReadingDepthProvider";
import { CURRENT_ROLE } from "@/lib/current-role";
import { PROFILE_TITLE, PROFILE_DESCRIPTION } from "@/lib/professional-profile";
import { SITE_URL } from "@/lib/site-url";

// Viewport configuration for optimal mobile experience
export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#fafafa" },
    { media: "(prefers-color-scheme: dark)", color: "#050508" },
  ],
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: PROFILE_TITLE,
  description: PROFILE_DESCRIPTION,
  keywords: ["Revenue Technology", "GTM Operations", "RevOps", "Platform Adoption", "Workflow Automation", "AI Enablement", "Cloud Marketplace Operations"],
  authors: [{ name: "Dico Angelo", url: SITE_URL }],
  creator: "Dico Angelo",
  openGraph: {
    title: PROFILE_TITLE,
    description: PROFILE_DESCRIPTION,
    type: "website",
    url: SITE_URL,
    siteName: "Dico Angelo",
    locale: "en_CA",
  },
  twitter: {
    card: "summary_large_image",
    title: PROFILE_TITLE,
    description: PROFILE_DESCRIPTION,
  },
  appleWebApp: {
    capable: true,
    title: "Dico Angelo",
    statusBarStyle: "black-translucent",
  },
  robots: { index: true, follow: true },
};

const personSchema = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: "Dico Angelo",
  jobTitle: CURRENT_ROLE.title,
  description: PROFILE_DESCRIPTION,
  url: SITE_URL,
  email: ["dicoangelo@metaventionsai.com", "dico.angelo97@gmail.com"],
  nationality: "Canadian",
  identifier: {
    "@type": "PropertyValue",
    propertyID: "ORCID",
    value: "0009-0001-6291-7311",
    url: "https://orcid.org/0009-0001-6291-7311",
  },
  sameAs: [
    "https://orcid.org/0009-0001-6291-7311",
    "https://github.com/Dicoangelo",
    "https://www.linkedin.com/in/dico-angelo/",
    "https://x.com/dicoangelo",
    "https://www.metaventionsai.com",
    "https://horizon.metaventionsai.com/",
    "https://hq.metaventionsai.com/",
    "https://index.metaventionsai.com/",
    "https://openreview.net/forum?id=1E20ig92Zi",
    "https://huggingface.co/datasets/burstiness-engine/sentence-length-dispersion",
  ],
  knowsAbout: [
    "Revenue Technology",
    "GTM Operations",
    "Formal Verification",
    "Counterexample Compilation",
    "qLDPC Decoding",
    "Empirical LLM Evaluation",
    "Multi-Agent Systems",
    "AI Operations",
    "Cloud Marketplace Operations",
    "GTM Infrastructure",
    "Prompt Engineering",
    "AI-Assisted Development",
    "Claude Code",
    "Codex",
    "Gemini CLI",
    "MCP Model Context Protocol",
    "RAG",
    "LLM Evaluation",
    "Agentic Architectures",
    "Salesforce",
    "AWS",
    "Partner Operations",
  ],
  knowsLanguage: ["en-US", "en-CA"],
  alumniOf: {
    "@type": "EducationalOrganization",
    name: "University of Windsor - Odette School of Business",
    sameAs: "https://www.uwindsor.ca"
  },
  worksFor: {
    "@type": "Organization",
    name: CURRENT_ROLE.company,
  },
  hasCredential: [
    {
      "@type": "EducationalOccupationalCredential",
      credentialCategory: "accreditation",
      name: "AWS Partner: Business Accreditation",
    }
  ]
};

const websiteSchema = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: "Dico Angelo - Portfolio",
  url: SITE_URL,
  description: PROFILE_DESCRIPTION,
  author: {
    "@type": "Person",
    name: "Dico Angelo"
  },
  inLanguage: "en-US"
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        {/* ===== PROGRESSIVE LOADING OPTIMIZATIONS ===== */}

        {/* Preconnect to critical origins for faster resource loading */}
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />

        {/* DNS prefetch for third-party services */}
        <link rel="dns-prefetch" href="https://vitals.vercel-insights.com" />

        {/* Preload critical above-fold obsidian portrait poster */}
        <link
          rel="preload"
          href="/media/dico-obsidian-poster.webp"
          as="image"
          type="image/webp"
          fetchPriority="high"
        />

        {/* Font display swap for system fonts fallback */}
        <style
          dangerouslySetInnerHTML={{
            __html: `
              /* Critical CSS for above-fold content */
              :root {
                --background: #050508;
                --foreground: #f3f4f6;
                --accent: #a855f7;
              }
              [data-theme="light"] {
                --background: #fafafa;
                --foreground: #171717;
                --accent: #5b21b6;
              }
              body {
                background: var(--background);
                color: var(--foreground);
                font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
              }
              /* Prevent layout shift from nav */
              nav { min-height: 64px; }
              /* Prevent FOUC */
              .no-fouc { opacity: 0; }
              .fouc-ready { opacity: 1; transition: opacity 0.1s; }
            `,
          }}
        />

        {/* Structured Data */}
        <Script
          id="structured-data-person"
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(personSchema) }}
        />
        <Script
          id="structured-data-website"
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteSchema) }}
        />
      </head>
      <body className="antialiased">
        <ThemeProvider>
          <ReadingDepthProvider>
            {children}
          </ReadingDepthProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
