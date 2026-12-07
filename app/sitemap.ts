import type { MetadataRoute } from "next";
import { indexable, pageKeys, pagePath, siteUrl } from "@/lib/business";

export default function sitemap(): MetadataRoute.Sitemap {
  return indexable
    ? pageKeys.map((page) => ({
        url: new URL(pagePath(page, "classic"), siteUrl).href,
      }))
    : [];
}
