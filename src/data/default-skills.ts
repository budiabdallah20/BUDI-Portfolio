type Category = "all" | "frontend" | "backend" | "tools" | "life";
type ProofKey = "daily" | "portfolio" | "client" | "learning";
type LevelKey = "expert" | "advanced" | "intermediate";

interface Skill {
  name: string;
  cat: Exclude<Category, "all">;
  level: number;
  levelKey: LevelKey;
  proof: ProofKey;
  logo: string;
  /** Library icon key — renders instead of the logo when set. */
  icon?: string;
  detail: { en: string; fr: string };
  years?: number;
  featured?: boolean;
  learningNow?: boolean;
  order?: number;
}


export const SKILLS: Skill[] = [
  { name: "React", cat: "frontend", level: 92, levelKey: "expert", proof: "daily", logo: "/icons/tech/react.svg", detail: { en: "Component architecture, hooks and state done right.", fr: "Architecture composants, hooks et state maîtrisés." } },
  { name: "Next.js", cat: "frontend", level: 90, levelKey: "expert", proof: "portfolio", logo: "/icons/tech/nextjs.svg", detail: { en: "App Router, SSR and SEO-friendly builds.", fr: "App Router, SSR et builds SEO-friendly." } },
  { name: "TypeScript", cat: "frontend", level: 86, levelKey: "expert", proof: "daily", logo: "/icons/tech/typescript.svg", detail: { en: "Strict types from API to UI.", fr: "Types stricts, de l'API à l'UI." } },
  { name: "JavaScript", cat: "frontend", level: 88, levelKey: "expert", proof: "daily", logo: "/icons/tech/javascript.svg", detail: { en: "Modern ES, async patterns, clean logic.", fr: "ES moderne, async et logique propre." } },
  { name: "Tailwind CSS", cat: "frontend", level: 90, levelKey: "expert", proof: "portfolio", logo: "/icons/tech/tailwind.svg", detail: { en: "Design systems at utility speed.", fr: "Design systems à vitesse utilitaire." } },
  { name: "HTML", cat: "frontend", level: 95, levelKey: "expert", proof: "daily", logo: "/icons/tech/html.svg", detail: { en: "Semantic, accessible markup.", fr: "Markup sémantique et accessible." } },
  { name: "CSS", cat: "frontend", level: 90, levelKey: "expert", proof: "daily", logo: "/icons/tech/css.svg", detail: { en: "Layouts, animations and polish.", fr: "Layouts, animations et finition." } },
  { name: "GSAP", cat: "frontend", level: 76, levelKey: "advanced", proof: "portfolio", logo: "/icons/tech/gsap.svg", detail: { en: "Scroll choreography that wows.", fr: "Chorégraphies scroll qui impressionnent." } },
  { name: "Framer Motion", cat: "frontend", level: 78, levelKey: "advanced", proof: "portfolio", logo: "/icons/tech/framer.svg", detail: { en: "Buttery UI physics and gestures.", fr: "Physique UI fluide et gestes." } },
  { name: "Node.js", cat: "backend", level: 72, levelKey: "advanced", proof: "client", logo: "/icons/tech/nodejs.svg", detail: { en: "APIs and tooling behind the scenes.", fr: "API et outillage en coulisses." } },
  { name: "Git & GitHub", cat: "tools", level: 84, levelKey: "advanced", proof: "daily", logo: "/icons/tech/git.svg", detail: { en: "Clean history, reviews, CI basics.", fr: "Historique propre, reviews et CI." } },
  { name: "Figma", cat: "tools", level: 68, levelKey: "intermediate", proof: "learning", logo: "/icons/tech/figma.svg", detail: { en: "From mockup to pixel-faithful code.", fr: "De la maquette au code fidèle." } },
];
