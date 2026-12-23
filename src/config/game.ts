import { gameLocaleContent as enContent, type GameLocaleContent } from "./game.en";
import { gameLocaleContent as faContent } from "./game.fa";
import { gameLocaleContent as trContent } from "./game.tr";
import { gameLocaleContent as jaContent } from "./game.ja";
import { gameLocaleContent as ruContent } from "./game.ru";
import { siteConfig } from "./site";

export type GameLocale = "en" | "fa" | "tr" | "ja" | "ru";

const localeContents: Record<GameLocale, GameLocaleContent> = {
  en: enContent,
  fa: faContent,
  tr: trContent,
  ja: jaContent,
  ru: ruContent,
};

export function getLocaleContent(locale: string): GameLocaleContent {
  if (locale === "fa" || locale === "tr" || locale === "ja" || locale === "ru") {
    return localeContents[locale];
  }
  return localeContents.en;
}

// ---------------------------------------------------------------------------
// Non-translatable base data (ids, urls, images, files, dates, prices).
// All user-facing texts live in game.{locale}.ts and are merged by id/file.
// ---------------------------------------------------------------------------

const baseFeatures = [
  { id: "story-driven", icon: "book-open" },
  { id: "single-player", icon: "user" },
  { id: "offline", icon: "wifi-off" },
  { id: "exploration", icon: "compass" },
  { id: "puzzles", icon: "puzzle" },
  { id: "atmospheric-horror", icon: "eye" },
] as const;

const baseLocations = [
  {
    id: "the-path",
    image: "/images/locations/the-path.webp",
    mood: "oppressive",
  },
  {
    id: "the-cabin",
    image: "/images/locations/the-cabin.webp",
    mood: "uncanny",
  },
  {
    id: "the-tower",
    image: "/images/locations/the-tower.webp",
    mood: "vertigo",
  },
  {
    id: "the-subterrain",
    image: "/images/locations/the-subterrain.webp",
    mood: "claustrophobic",
  },
] as const;

const baseNews = [
  {
    id: "first-trailer",
    date: "2026-10-09",
    image: "/images/news/story-4.webp",
    slug: "first-trailer",
  },
  {
    id: "devlog-1",
    date: "2026-09-21",
    image: "/images/concept-art/concept-04.webp",
    slug: "devlog-1-concept",
  },
  {
    id: "publisher-announcement",
    date: "2026-09-05",
    image: "/images/concept-art/concept-05.webp",
    slug: "publisher-announcement",
  },
] as const;

const baseConceptArt = [
  { file: "concept-01.webp", width: 1344, height: 768 },
  { file: "concept-02.webp", width: 1024, height: 434 },
  { file: "concept-03.webp", width: 1344, height: 768 },
  { file: "concept-04.webp", width: 1344, height: 768 },
  { file: "concept-05.webp", width: 1024, height: 1024 },
  { file: "concept-06.webp", width: 1024, height: 1024 },
] as const;

const screenshotDimensions = [
  [1280, 565],
  [1280, 561],
  [1280, 554],
  [1100, 478],
  [1280, 569],
  [1280, 719],
  [1280, 719],
  [1280, 561],
  [1280, 562],
  [1097, 481],
  [1280, 639],
] as const;

const baseScreenshots = screenshotDimensions.map(([width, height], index) => {
  const file = `screenshot-${String(index + 1).padStart(2, "0")}.jpg`;
  const src = `/images/screenshots/${file}`;
  return {
    id: `scr-${index + 1}`,
    type: "image" as const,
    src,
    thumbnail: src,
    width,
    height,
  };
});

const basePressKit = {
  screenshots: screenshotDimensions.map((_, index) => ({
    file: `screenshot-${String(index + 1).padStart(2, "0")}.jpg`,
  })),
  trailers: [
    {
      file: "trailer.mp4",
      duration: "1:47",
      resolution: "1920x1080",
    },
  ],
  conceptArt: baseConceptArt.map(({ file }) => ({ file })),
  downloads: {
    screenshotsZip: "/press-kit/screenshots/the-wrong-guide-screenshots.zip",
    conceptArtZip: "/press-kit/concept-art/the-wrong-guide-concept-art.zip",
  },
} as const;

function pickText<T extends { id: string }>(items: readonly T[], id: string, fallback: readonly T[]): T {
  return items.find((item) => item.id === id) ?? fallback.find((item) => item.id === id)!;
}

type AssetText = { name: string; description: string };

/**
 * Returns the full game config with all user-facing texts in the
 * requested locale. Falls back to English for unknown locales.
 * Call this from server components and pass the needed slices to client components.
 */
export function getGameConfig(locale: string) {
  const content = getLocaleContent(locale);

  const features = baseFeatures.map((base) => ({
    ...base,
    ...pickText(content.features, base.id, enContent.features),
  }));

  const locations = baseLocations.map((base) => ({
    ...base,
    ...pickText(content.locations, base.id, enContent.locations),
  }));

  const news = baseNews.map((base) => ({
    ...base,
    ...pickText(content.news, base.id, enContent.news),
  }));

  const mediaCaptions = content.mediaCaptions as Record<
    string,
    { alt: string; caption: string } | undefined
  >;
  const screenshotMediaItems = baseScreenshots.map((base) => ({
    ...base,
    ...(mediaCaptions[base.id] ?? { alt: `Screenshot ${base.id}`, caption: `Screenshot ${base.id}` }),
  }));

  const conceptCaptions = content.pressKit.conceptCaptions as Record<string, string | undefined>;
  const conceptCaptionsEn = enContent.pressKit.conceptCaptions as Record<string, string | undefined>;
  const conceptMediaItems = baseConceptArt.map((base, index) => {
    const caption =
      conceptCaptions[base.file] ?? conceptCaptionsEn[base.file] ?? "Concept art";
    return {
      id: `ca-${index + 1}`,
      type: "image" as const,
      src: `/images/concept-art/${base.file}`,
      thumbnail: `/images/concept-art/${base.file}`,
      width: base.width,
      height: base.height,
      alt: caption,
      caption,
    };
  });

  const mediaItems = [...screenshotMediaItems, ...conceptMediaItems];

  const pressKitText = content.pressKit;
  const pressKitTextEn = enContent.pressKit;
  const assets = pressKitText.assets as Record<string, AssetText | undefined>;
  const assetsEn = pressKitTextEn.assets as Record<string, AssetText | undefined>;
  const screenshotCaptions = pressKitText.screenshotCaptions as Record<string, string | undefined>;
  const screenshotCaptionsEn = pressKitTextEn.screenshotCaptions as Record<string, string | undefined>;

  const pressKit = {
    screenshots: basePressKit.screenshots.map((item) => ({
      ...item,
      caption: screenshotCaptions[item.file] ?? screenshotCaptionsEn[item.file] ?? item.file,
    })),
    trailers: basePressKit.trailers.map((item) => ({
      ...item,
      ...(assets[item.file] ??
        assets["trailer-announce.mp4"] ??
        assetsEn["trailer-announce.mp4"] ?? {
          name: "Official Trailer",
          description: "Official reveal trailer",
        }),
    })),
    conceptArt: basePressKit.conceptArt.map((item) => ({
      ...item,
      caption: conceptCaptions[item.file] ?? conceptCaptionsEn[item.file] ?? item.file,
    })),
    downloads: basePressKit.downloads,
  };

  return {
    ...siteConfig,

    shortDescription: content.shortDescription,
    longDescription: content.longDescription,
    genre: content.genre,

    releaseStatus: content.releaseStatus,
    languages: content.languages,

    features,
    locations,
    coreDesign: content.coreDesign,
    moods: content.moods,
    steamFeatures: content.steamFeatures,
    news,
    categoryLabels: content.categoryLabels as Record<string, string>,
    faq: content.faq,
    mediaItems,
    pressKit,
    effects: content.effects,
  };
}

/** Default (English) config for server-side metadata and sitemap generation. */
export const gameConfig = getGameConfig("en");

export type GameConfig = typeof gameConfig;
