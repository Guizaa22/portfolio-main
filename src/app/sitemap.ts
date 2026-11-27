import type { MetadataRoute } from "next";
import { profile } from "@/data/portfolio";

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = [
    { path: "", priority: 1 },
    { path: "/projects", priority: 0.9 },
    { path: "/experience", priority: 0.7 },
    { path: "/contact", priority: 0.6 },
    { path: "/feedback", priority: 0.3 },
  ];
  return pages.map(({ path, priority }) => ({
    url: `${profile.site}${path}`,
    lastModified: new Date(),
    changeFrequency: "monthly",
    priority,
  }));
}
