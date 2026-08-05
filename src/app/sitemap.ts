import type { MetadataRoute } from "next";

const SITE_URL = process.env.SITE_URL ?? "https://www.madypilates.com.ar";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: SITE_URL, changeFrequency: "weekly", priority: 1 },
    { url: `${SITE_URL}/reservar`, changeFrequency: "daily", priority: 0.9 },
  ];
}
