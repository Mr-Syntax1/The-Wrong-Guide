export const siteConfig = {
  title: "The Wrong Guide",
  developer: "BMS Studio",
  publisher: "Sourena Games",
  platforms: ["Steam (Windows)"],
  releaseDate: "2027",
  price: "$7.99",
  steamUrl: "https://store.steampowered.com",
  trailerUrl: "https://www.youtube.com/watch?v=DQ2pCBU4hPg",
  trailerYoutubeId: "DQ2pCBU4hPg",
  trailerPoster: "/images/icon-v2.webp",
  pressEmail: "mrsyntax22@gmail.com",
  social: {
    steam: "https://store.steampowered.com",
    discord: "https://discord.gg/tzygHRbmD",
    telegram: "https://t.me/TheBMSstudio",
  },
  ageRating: "Mature 17+",
} as const;

export const locationImages = [
  "/images/locations/the-path.webp",
  "/images/locations/the-cabin.webp",
  "/images/locations/the-tower.webp",
  "/images/locations/the-subterrain.webp",
] as const;
