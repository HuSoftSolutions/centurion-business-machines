import type { MetadataRoute } from "next";
import { indexable, siteUrl } from "@/lib/business";

export default function robots(): MetadataRoute.Robots {
  return indexable
    ? {
        rules: { userAgent: "*", allow: "/", disallow: ["/api/", "/design/"] },
        sitemap: new URL("/sitemap.xml", siteUrl).href,
      }
    : { rules: { userAgent: "*", disallow: "/" } };
}
