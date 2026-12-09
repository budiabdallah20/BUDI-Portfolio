export const budiPortfolio = {
  repository: "https://github.com/budiabdallah20/BUDI-Portfolio",
  url: "https://budi-portfolio-dev.vercel.app",
  gallery: ["hero", "about", "projects", "skills"].map(view => `/images/projects/budi-portfolio/${view}.webp`),
  en: {
    summary: "BUDI stands for Build, Unify, Design and Innovate. Mohamed Abdallah’s personal engineering portfolio is built with purpose and passion, using a dark editorial interface to make the work easy to explore.",
    contribution: "Designed and built the bilingual React interface, Next.js App Router pages, API routes and Supabase-backed content workflow.",
    stack: "Next.js 16.4.5 · React 19.3 · TypeScript 6 · Tailwind CSS 4",
  },
  fr: {
    summary: "BUDI signifie Build, Unify, Design et Innovate. Mohamed Abdallah a conçu son portfolio d’ingénierie personnel avec intention et passion. Son interface éditoriale sombre facilite l’exploration des projets.",
    contribution: "Conception et réalisation de l’interface React bilingue, des pages Next.js App Router, des routes API et de la gestion du contenu avec Supabase.",
    stack: "Next.js 16.4.5 · React 19.3 · TypeScript 6 · Tailwind CSS 4",
  },
};
