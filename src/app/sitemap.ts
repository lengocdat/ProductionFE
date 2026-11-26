import type { MetadataRoute } from "next";
export default function sitemap(): MetadataRoute.Sitemap {
  const base = process.env.APP_PUBLIC_URL || "https://coduyen.net";
  return [
    { url: base, changeFrequency: "weekly", priority: 1 },
    { url: `${base}/money`, changeFrequency: "weekly", priority: 0.8 },
  ];
}
