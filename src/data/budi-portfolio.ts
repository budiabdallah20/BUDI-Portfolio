import { siteConfig } from "@/config/site";

const views = [
  ["hero","Cinematic homepage","Accueil cinématique"],
  ["loader","Opening sequence","Séquence d’ouverture"],
  ["about","About and academic journey","Présentation et parcours universitaire"],
  ["frames","Life in Frames filmstrip","La pellicule Instants en images"],
  ["services","Services and development workflow","Services et méthode de développement"],
  ["projects","Scroll-driven project gallery","Galerie de projets pilotée par le défilement"],
  ["skills","Technical skills","Compétences techniques"],
  ["achievements","Public achievements and learning tracks","Réalisations et parcours de formation"],
  ["assistant","Ask BUDI with project links","Ask BUDI et ses liens vers les projets"],
  ["mobile","Mobile homepage","Accueil sur mobile"],
] as const;

export const budiPortfolio = {
  repository: "https://github.com/budiabdallah20/BUDI-Portfolio",
  url: siteConfig.url,
  gallery: views.map(([view]) => `/images/projects/budi-portfolio/ascension-${view}.webp`),
  captions: views.map(([, en, fr]) => ({ en, fr })),
  en: {
    summary: "Mohamed Abdallah’s frontend engineering portfolio from Suez, Egypt. The site brings together interactive project case studies, documented academic and sporting milestones, and Ask BUDI, a local guide to the portfolio.",
    contribution: "Designed the cinematic red interface and built the Next.js routes, scroll-driven project gallery, local assistant, QR contact card and Supabase content workflow.",
    stack: "Next.js 16.4.5 · React 19.3 · TypeScript 6 · Tailwind CSS 4",
  },
  fr: {
    summary: "Le portfolio de Mohamed Abdallah, développeur frontend à Suez, en Égypte. Il présente ses études de cas interactives, son parcours universitaire et sportif, ainsi qu’Ask BUDI, le guide local du portfolio.",
    contribution: "Conception de l’interface rouge cinématique et réalisation des routes Next.js, de la galerie pilotée par le défilement, de l’assistant local, de la carte de contact QR et de la gestion des contenus dans Supabase.",
    stack: "Next.js 16.4.5 · React 19.3 · TypeScript 6 · Tailwind CSS 4",
  },
};
