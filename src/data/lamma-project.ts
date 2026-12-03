import type { AdminProject } from "@/components/admin/store";

const base = "/images/projects/lamma";

export const lamma = {
  id: "proj-lamma",
  icon: base + "/icon.png",
  wordmark: base + "/wordmark.png",
  cover: base + "/catalog.webp",
  gallery: [
    { src: base + "/loading.webp", en: "Opening sequence", fr: "Écran de lancement" },
    { src: base + "/poster.webp", en: "Main poster", fr: "Affiche d’accueil" },
    { src: base + "/catalog.webp", en: "Game catalog", fr: "Catalogue de jeux" },
    { src: base + "/setup.webp", en: "Match mode setup", fr: "Choix du mode de partie" },
    { src: base + "/players.webp", en: "Local roster setup", fr: "Configuration des joueurs locaux" },
    { src: base + "/spy.webp", en: "Spy clue round", fr: "Manche d’indices du jeu Espion" },
    { src: base + "/guess.webp", en: "Progressive Hint Guessing", fr: "Devinettes à indices progressifs" },
    { src: base + "/acting.webp", en: "Film and series acting turn", fr: "Tour de mime Films et séries" },
    { src: base + "/results.webp", en: "Match results and rematch", fr: "Résultats et revanche" },
  ],
  download: { apkUrl: undefined as string | undefined },
  games: [
    { ar: "مين المندس؟", en: "Spy", fr: "Espion", modeEn: "Free-for-all", modeFr: "Chacun pour soi" },
    { ar: "الهبّاد الكبير", en: "Hint Guessing", fr: "Devinettes", modeEn: "Free-for-all or two teams", modeFr: "En solo ou à deux équipes" },
    { ar: "أفلام ومسلسلات", en: "Films & Series", fr: "Films et séries", modeEn: "Two teams", modeFr: "Deux équipes" },
  ],
} as const;

export const lammaProject: AdminProject = {
  id: lamma.id, title: "LAMMA", titleFr: "LAMMA",
  desc: "An offline-first party game collection for friends and families sharing one device. Three playable games use Egyptian Arabic, right-to-left layouts and a local match engine.",
  descFr: "Une collection de jeux de groupe hors connexion pour jouer à plusieurs sur un seul appareil. Trois jeux jouables avec une interface de droite à gauche en arabe égyptien et un moteur de partie local.",
  category: "Mobile App / Social Gaming", status: "in-progress", visible: true, featured: true,
  tech: ["React Native", "Expo", "Expo Router", "TypeScript", "Hermes", "Metro", "AsyncStorage", "Zustand", "Zod", "React Native Reanimated", "Jest"],
  image: lamma.cover, gallery: lamma.gallery.map(item => item.src),
  roleEn: "Mobile UX, Arabic RTL interface, game state machines, offline content and session recovery.",
  roleFr: "UX mobile, interface arabe de droite à gauche, moteurs de jeu, contenu hors connexion et reprise de partie.",
  year: "2026", github: "", demo: "", period: "", opensource: false, timelineEn: "", timelineFr: "",
  briefEn: [], briefFr: [], sponsored: false, demoEmbed: "", impactEn: "", impactFr: "", clientName: "", clientLogo: "",
  teamSize: 1, tags: [], progress: 0, version: "", changelog: [], seoSlug: "lamma", seoDesc: "",
};

export function lammaApkUrl(value?: string): string | undefined {
  if (!value) return;
  try {
    const url = new URL(value);
    if (url.protocol === "https:" && !url.username && !url.password && /\.apk$/i.test(url.pathname)) return url.href;
  } catch { /* Invalid release destinations keep the action disabled. */ }
}
