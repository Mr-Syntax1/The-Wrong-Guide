import type { MetadataRoute } from "next";
import { gameConfig } from "@/config/game";
import { canonicalUrl } from "@/config/seo";
import { routing } from "@/i18n/routing";

const staticPaths = [
  "/",
  "/story",
  "/world",
  "/features",
  "/media",
  "/news",
  "/press-kit",
  "/privacy",
  "/terms",
];

export default function sitemap(): MetadataRoute.Sitemap {
  const routes: MetadataRoute.Sitemap = [];
  const lastModified = new Date();

  for (const locale of routing.locales) {
    for (const path of staticPaths) {
      const languages: Record<string, string> = {};
      for (const alternateLocale of routing.locales) {
        languages[alternateLocale] = canonicalUrl(alternateLocale, path);
      }
      languages["x-default"] = canonicalUrl(routing.defaultLocale, path);

      routes.push({
        url: canonicalUrl(locale, path),
        lastModified,
        changeFrequency: "weekly",
        priority: path === "/" ? 1 : 0.8,
        alternates: { languages },
      });
    }

    for (const post of gameConfig.news) {
      const path = `/news/${post.slug}`;
      const languages: Record<string, string> = {};
      for (const alternateLocale of routing.locales) {
        languages[alternateLocale] = canonicalUrl(alternateLocale, path);
      }
      languages["x-default"] = canonicalUrl(routing.defaultLocale, path);

      routes.push({
        url: canonicalUrl(locale, path),
        lastModified: new Date(post.date),
        changeFrequency: "monthly",
        priority: 0.6,
        alternates: { languages },
      });
    }
  }

  return routes;
}
