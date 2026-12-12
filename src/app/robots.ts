import type { MetadataRoute } from "next";
import { profile } from "@/data/portfolio";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/api/", "/feedback/admin"] }],
    sitemap: `${profile.site}/sitemap.xml`,
    host: profile.site,
  };
}
