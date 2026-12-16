import { SKILLS } from "@/data/default-skills";
import type { Lang } from "@/i18n/dictionaries";
import type { RemoteContent } from "@/lib/content";
import { museumSkillAllowed } from "@/lib/museum-content";
import { canonicalTechnology } from "@/lib/skill-usage";

export const editorialSkillAnchor = (id: string) => "work-skill-" + encodeURIComponent(id).replaceAll("%", "_");

const additions = [
  { name: "Security Layers", technology: "securitylayers", cat: "backend", logo: "/icons/tech/security-layers.svg",
    detail: { en: "Project-specific safeguards for data, access, or local game state.", fr: "Protections adaptées aux données, aux accès ou à l’état local du jeu." } },
  { name: "React Native", technology: "reactnative", cat: "frontend", logo: "/icons/tech/react.svg",
    detail: { en: "Mobile interfaces and game screens in LAMMA.", fr: "Interfaces mobiles et écrans de jeu dans LAMMA." } },
  { name: "Expo", technology: "expo", cat: "tools", logo: "/icons/tech/expo.svg",
    detail: { en: "Application routing and the Android development workflow for LAMMA.", fr: "Navigation et développement Android pour LAMMA." } },
  {
    name: "Supabase", technology: "supabase", cat: "backend", logo: "/icons/tech/supabase-color.svg",
    detail: { en: "PostgreSQL data modeling, authentication and access policies.", fr: "Modélisation PostgreSQL, authentification et règles d’accès." },
  },
  {
    name: "Vercel", technology: "vercel", cat: "tools", logo: "/icons/tech/vercel-dark.svg",
    detail: { en: "Deploying Next.js applications and reviewing previews, builds and runtime logs.", fr: "Déploiement Next.js et lecture des aperçus, des builds et des journaux." },
  },
  {
    name: "Figma", technology: "figma", cat: "tools", logo: "/icons/tech/figma.svg",
    detail: { en: "Interface prototypes, reusable components and design-to-code handoff.", fr: "Prototypes, composants réutilisables et passage de la maquette au code." },
  },
  {
    name: "Canva", technology: "canva", cat: "tools", logo: "/icons/tech/canva.png",
    detail: { en: "Visual compositions, presentations and export-ready graphics.", fr: "Compositions visuelles, présentations et préparation des exports." },
  },
] as const;

const additions2026 = [
  ["VS Code", "vscode", "tools", "#2aa9f5", "Source editing and debugging.", "Édition et débogage du code."],
  ["Three.js", "three", "frontend", "#cedcff", "Rendering interactive 3D scenes in the browser.", "Rendu de scènes 3D interactives dans le navigateur."],
  ["GitHub Actions", "githubactions", "tools", "#48a2ff", "Automating repository checks and build workflows.", "Automatisation des vérifications et des builds."],
  ["npm", "npm", "tools", "#fe554e", "Dependency management and package scripts.", "Gestion des dépendances et des scripts."],
  ["Zod", "zod", "frontend", "#57aaff", "Validating data against typed schemas.", "Validation des données avec des schémas typés."],
  ["Sentry", "sentry", "tools", "#ab92f2", "Tracking application errors and tracing failures.", "Suivi des erreurs et diagnostic des incidents."],
  ["Vitest", "vitest", "tools", "#acd95a", "Running unit and integration tests.", "Exécution des tests unitaires et d’intégration."],
  ["Playwright", "playwright", "tools", "#49c369", "Testing browser flows and responsive layouts.", "Tests des parcours navigateur et des interfaces adaptatives."],
  ["PostgreSQL", "postgresql", "backend", "#70add8", "Relational data modeling and SQL queries.", "Modélisation relationnelle et requêtes SQL."],
  ["SQLite", "sqlite", "backend", "#48b6ed", "Embedded relational storage and local data.", "Stockage relationnel embarqué et données locales."],
  ["Zustand", "zustand", "frontend", "#d49e60", "Managing shared React application state.", "Gestion de l’état partagé dans React."],
  ["shadcn/ui", "shadcn", "frontend", "#dcd2ec", "Composing accessible interface components.", "Assemblage de composants d’interface accessibles."],
] as const;

const catalog = [
  ...additions,
  ...additions2026.map(([name, technology, cat, accent, en, fr]) => ({
    name, technology, cat, accent, logo: `/icons/tech/${technology === "githubactions" ? "github-actions" : technology}.svg`, detail: { en, fr },
  })),
];
const accentByTechnology: Readonly<Record<string, string>> = {
  react: "#61dafb", reactnative: "#61dafb", next: "#e6e6e6", typescript: "#3178c6", javascript: "#f7df1e",
  tailwind: "#38bdf8", css: "#9e9cf9", html: "#f18c62", gsap: "#0ae448",
  motion: "#c8b5fb", node: "#84cf73", "git-github": "#e6e6e6",
  supabase: "#3ecf8e", vercel: "#e6e6e6", figma: "#d594f8", canva: "#64d7d8",
  securitylayers: "#c8ff84",
  ...Object.fromEntries(additions2026.map(([, technology, , accent]) => [technology, accent])),
};
const accentFor = (technology: string) => accentByTechnology[technology] ?? "#d9af76";

export function editorialSkills(content: RemoteContent | null, locale: Lang) {
  const source = content?.skills ?? SKILLS;
  const configured = new Set(source.map(skill => canonicalTechnology(skill.name)));
  const seen = new Set<string>();
  const entries = source.filter(skill => (!("visible" in skill) || skill.visible !== false) && museumSkillAllowed(skill)).flatMap(skill => {
    const technology = canonicalTechnology(skill.name);
    if (seen.has(technology)) return [];
    seen.add(technology);
    const addition = catalog.find(item => item.technology === technology);
    const anchor = editorialSkillAnchor(technology);
    const sourceAnchor = "id" in skill ? editorialSkillAnchor(skill.id) : anchor;
    const detail = "detailEn" in skill
      ? locale === "fr" ? skill.detailFr || skill.detailEn : skill.detailEn
      : skill.detail[locale];

    return [{
      name: skill.name,
      logo: addition?.logo || skill.logo,
      technology,
      accent: accentFor(technology),
      cat: skill.cat,
      anchor,
      legacyAnchor: sourceAnchor !== anchor ? sourceAnchor : undefined,
      detail: detail || addition?.detail[locale] || "",
      level: Number.isFinite(skill.level) ? Math.max(0, Math.min(100, skill.level)) : undefined,
      years: "years" in skill && typeof skill.years === "number" && skill.years > 0 ? skill.years : undefined,
    }];
  });
  return [...entries, ...catalog.filter(skill => !configured.has(skill.technology)).map(skill => ({
    ...skill, accent: accentFor(skill.technology), anchor: editorialSkillAnchor(skill.technology), legacyAnchor: undefined,
    detail: skill.detail[locale], level: undefined, years: undefined,
  }))];
}
