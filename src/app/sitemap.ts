import type { MetadataRoute } from "next";
import { siteUrl } from "@/config/site";

export default function sitemap(): MetadataRoute.Sitemap {
  if (!siteUrl) return [];
  return ["/", "/przewodnik"].map((path) => ({ url: new URL(path, siteUrl).href }));
}
