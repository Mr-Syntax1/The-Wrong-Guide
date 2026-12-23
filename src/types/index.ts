export interface MediaItem {
  id: string;
  type: "image" | "video";
  src: string;
  alt: string;
  caption?: string;
  thumbnail?: string;
  width?: number;
  height?: number;
}
