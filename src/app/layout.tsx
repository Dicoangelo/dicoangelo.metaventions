import type { Metadata, Viewport } from "next";
import "./globals.css";
import { ThemeProvider } from "@/components/ThemeProvider";
import { ReadingDepthProvider } from "@/components/ReadingDepthProvider";
import { PROFILE_TITLE, PROFILE_DESCRIPTION } from "@/lib/professional-profile";
import { HOME_DESCRIPTION, jsonLd } from "@/lib/structured-data";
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

const websiteSchema = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  "@id": `${SITE_URL}/#website`,
  name: "Dico Angelo",
  url: `${SITE_URL}/`,
  description: HOME_DESCRIPTION,
  publisher: { "@id": `${SITE_URL}/#person` },
  inLanguage: "en-CA",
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

        {/* Structured Data: plain server-rendered tag so non-JS crawlers see it */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: jsonLd(websiteSchema) }}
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
