import type { Localized } from "@/data/human-side";

/**
 * Live Frame — personal moments strip. Sources are the owner-sent photos
 * stored under public/images/live-frame (converted to WebP, EXIF-oriented).
 * The two frames that only existed inside chat (night street, bright café
 * variant) are intentionally absent until the owner sends them as files.
 */
export interface LiveFramePhoto {
  src: string;
  width: number;
  height: number;
  alt: Localized;
  caption: Localized;
}

export const liveFramePhotos: readonly LiveFramePhoto[] = [
  {
    src: "/images/live-frame/cookies-cafe-front.webp",
    width: 1200,
    height: 1600,
    alt: { en: "Mohamed Abdallah in a white shirt on a city street at night", fr: "Mohamed Abdallah en t-shirt blanc dans une rue de nuit" },
    caption: { en: "City lights", fr: "Lumières de la ville" },
  },
  {
    src: "/images/live-frame/red-hoodie-night.webp",
    width: 1200,
    height: 1600,
    alt: { en: "Mohamed Abdallah in a red hoodie at night", fr: "Mohamed Abdallah en sweat rouge la nuit" },
    caption: { en: "Night out", fr: "Sortie nocturne" },
  },
  {
    src: "/images/live-frame/cookies-aside.webp",
    width: 1000,
    height: 1333,
    alt: { en: "Mohamed Abdallah seated at a café table in Suez", fr: "Mohamed Abdallah assis à une table de café à Suez" },
    caption: { en: "Café moments", fr: "Moments café" },
  },
  {
    src: "/images/live-frame/outdoor-hoodie.webp",
    width: 1000,
    height: 1333,
    alt: { en: "Mohamed Abdallah in a red hoodie outdoors", fr: "Mohamed Abdallah en sweat rouge en extérieur" },
    caption: { en: "Out after dark", fr: "Dehors la nuit" },
  },
  {
    src: "/images/live-frame/studio-portrait.webp",
    width: 900,
    height: 1200,
    alt: { en: "Mohamed Abdallah looking aside at a café table", fr: "Mohamed Abdallah regarde de côté à une table de café" },
    caption: { en: "Quiet moments", fr: "Moments calmes" },
  },
];
