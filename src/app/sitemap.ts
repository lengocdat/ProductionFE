import type { MetadataRoute } from "next";
import { ROUTES } from "@/fair/data";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = process.env.APP_PUBLIC_URL || "https://coduyen.net";
  return [
    { url: base, changeFrequency: "weekly", priority: 1 },
    { url: `${base}/money`, changeFrequency: "weekly", priority: 0.8 },
    ...ROUTES.map(({ route }) => ({ url: `${base}/taxi/${route.slug}`, changeFrequency: "monthly" as const, priority: 0.7 })),
  ];
}
