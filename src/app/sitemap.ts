import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site-url";

// lastmod = date of the last commit that changed each page's route or main content
// (checked with git log on 2026-12-31). Pages changed by the 2026-12-31 SEO fixes use that date;
// /card was not changed by them.
const ROUTES: Array<{
  path: string;
  lastModified: string;
  changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"];
  priority: number;
}> = [
  { path: "", lastModified: "2026-12-31", changeFrequency: "weekly", priority: 1.0 },
  { path: "/full", lastModified: "2026-12-31", changeFrequency: "weekly", priority: 0.9 },
  { path: "/showcase", lastModified: "2026-12-31", changeFrequency: "monthly", priority: 0.8 },
  { path: "/card", lastModified: "2026-12-12", changeFrequency: "monthly", priority: 0.7 },
  { path: "/ai-augmented", lastModified: "2026-12-31", changeFrequency: "monthly", priority: 0.7 },
  { path: "/see-more", lastModified: "2026-12-31", changeFrequency: "monthly", priority: 0.6 },
  { path: "/frontier-ops", lastModified: "2026-12-31", changeFrequency: "monthly", priority: 0.6 },
];

export default function sitemap(): MetadataRoute.Sitemap {
  return ROUTES.map(({ path, lastModified, changeFrequency, priority }) => ({
    url: `${SITE_URL}${path}`,
    lastModified,
    changeFrequency,
    priority,
  }));
}
