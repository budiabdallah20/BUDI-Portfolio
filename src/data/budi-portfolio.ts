export const budiPortfolio = {
  repository: "https://github.com/budiabdallah20/BUDI-Portfolio",
  url: "https://budi-portfolio-dev.vercel.app",
  gallery: ["hero", "about", "projects", "skills"].map(view => `/images/projects/budi-portfolio/${view}.webp`),
  en: {
    summary: "Mohamed Abdallah’s bilingual developer portfolio. An editorial interface connects services, skills, interactive case studies, a certificate archive and contact in one site.",
    contribution: "Next.js App Router, bilingual editorial UI, GSAP motion, accessible galleries and Supabase-backed content.",
    stack: "Next.js 16.4.5 · React 19.3 · TypeScript 6 · Tailwind CSS 4",
  },
  fr: {
    summary: "Le portfolio bilingue de Mohamed Abdallah. Une interface éditoriale réunit les services, les compétences, les études de cas interactives, les archives de certificats et les coordonnées.",
    contribution: "Next.js App Router, interface éditoriale bilingue, animations GSAP, galeries accessibles et contenu géré avec Supabase.",
    stack: "Next.js 16.4.5 · React 19.3 · TypeScript 6 · Tailwind CSS 4",
  },
};
