import type { AdminProject } from "@/components/admin/store";

const base = "/images/projects/lamma";

export const lamma = {
  id: "proj-lamma",
  summaryAr: "لَمّة هي لعبة اجتماعية مصرية تفاعلية، صُممت لتجمع الأصدقاء والعائلات في تجربة مليئة بالتحديات والمنافسة والضحك، من خلال مجموعة متنوعة من الألعاب التي تجمع بين الهوية المصرية والتصميم العصري.",
  descriptionAr: "طوّرت هذا المشروع بشغف وحب لصناعة الألعاب، واهتمام كبير بتجربة المستخدم والتفاعل والتفاصيل البصرية.",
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
    { ar: "جاسوس", en: "Spy", fr: "Espion", modeEn: "Free-for-all", modeFr: "Chacun pour soi" },
    { ar: "تخمين", en: "Hint Guessing", fr: "Devinettes", modeEn: "Free-for-all or two teams", modeFr: "En solo ou à deux équipes" },
    { ar: "أفلام", en: "Films & Series", fr: "Films et séries", modeEn: "Two teams", modeFr: "Deux équipes" },
  ],
} as const;

export const lammaProject: AdminProject = {
  id: lamma.id, title: "LAMMA", titleFr: "LAMMA",
  desc: "An Egyptian social party game built to bring friends and families together through challenges and local competition. Three playable games combine Egyptian Arabic, expressive visuals and modern game mechanics on a shared device.",
  descFr: "Un jeu de groupe égyptien conçu pour réunir proches et amis autour de défis et de compétitions locales. Trois jeux jouables mêlent arabe égyptien, univers visuel et mécaniques modernes sur un seul appareil.",
  category: "Social Party Game", status: "in-progress", visible: true, featured: true,
  tech: ["TypeScript", "React Native", "Expo", "Hermes", "Metro", "AsyncStorage", "Zustand", "Zod", "Git", "GitHub"],
  image: lamma.cover, gallery: lamma.gallery.map(item => item.src),
  roleEn: "Mobile UX, Arabic RTL interface, game state machines, offline content and session recovery.",
  roleFr: "UX mobile, interface arabe de droite à gauche, moteurs de jeu, contenu hors connexion et reprise de partie.",
  year: "2026", github: "https://github.com/budiabdallah20/lamma", demo: "", period: "", opensource: true, timelineEn: "", timelineFr: "",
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
