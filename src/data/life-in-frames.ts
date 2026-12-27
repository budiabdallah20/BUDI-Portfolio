import type { Lang } from "@/i18n/dictionaries";

export const lifeInFramesEnabled = false;

export type MemoryPhoto = {
  id: string;
  width: number;
  height: number;
  alt: Record<Lang, string>;
  caption?: Record<Lang, string>;
  thumbnail: string;
  full: string;
};

// Only assets explicitly approved by the owner belong in the production strip.
export const approvedMemoryPhotos: readonly MemoryPhoto[] = [];
