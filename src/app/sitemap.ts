import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site-url";

const ROUTES: Array<{
  path: string;
  changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"];
  priority: number;
}> = [
  { path: "", changeFrequency: "weekly", priority: 1.0 },
  { path: "/full", changeFrequency: "weekly", priority: 0.9 },
  { path: "/showcase", changeFrequency: "monthly", priority: 0.8 },
  { path: "/card", changeFrequency: "monthly", priority: 0.7 },
  { path: "/ai-augmented", changeFrequency: "monthly", priority: 0.7 },
  { path: "/see-more", changeFrequency: "monthly", priority: 0.6 },
  { path: "/frontier-ops", changeFrequency: "monthly", priority: 0.6 },
];

export default function sitemap(): MetadataRoute.Sitemap {
  return ROUTES.map(({ path, changeFrequency, priority }) => ({
    url: `${SITE_URL}${path}`,
    changeFrequency,
    priority,
  }));
}
