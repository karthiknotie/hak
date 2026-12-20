import type { MetadataRoute } from "next";
import { ALL_GAMES, SITE_URL } from "@/lib/games";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();

  const staticPages: MetadataRoute.Sitemap = [
    { url: SITE_URL, changeFrequency: "weekly", priority: 1 },
    { url: `${SITE_URL}/collaborate`, changeFrequency: "monthly", priority: 0.8 },
    { url: `${SITE_URL}/careers`, changeFrequency: "monthly", priority: 0.6 },
    { url: `${SITE_URL}/press`, changeFrequency: "monthly", priority: 0.5 },
    { url: `${SITE_URL}/privacy`, changeFrequency: "yearly", priority: 0.3 },
    { url: `${SITE_URL}/terms`, changeFrequency: "yearly", priority: 0.3 },
  ];

  // Every game in the catalogue gets a sitemap entry automatically;
  // released titles rank above ones still in development.
  const gamePages: MetadataRoute.Sitemap = ALL_GAMES.map((game) => ({
    url: `${SITE_URL}/games/${game.slug}`,
    changeFrequency: "monthly" as const,
    priority: game.status === "released" ? 0.8 : 0.6,
  }));

  return [...staticPages, ...gamePages].map((page) => ({ ...page, lastModified: now }));
}
