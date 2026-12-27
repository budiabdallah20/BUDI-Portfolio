import type { ReactNode } from "react";
import { LockKeyhole } from "lucide-react";

import { budiPortfolio } from "@/data/budi-portfolio";
import { raqibProject } from "@/data/raqib-project";
import { publicHttpsUrl } from "@/data/human-side";
import Logo from "@/components/Logo";
import { techLogo } from "@/data/techLogos";
import type { showcaseProjects } from "@/data/showcase-projects";
export type Project = ReturnType<typeof showcaseProjects>[number];
export const budiHero = budiPortfolio.gallery[0];
export const raqibHero = "/images/projects/death-raqib-desktop.webp";
export const raqibPhone = "/images/projects/death-raqib-mobile.webp";
export function isProjectMedia(source: string | undefined): source is string {
  return !!source && (/^\/(?![/\\])/u.test(source) || Boolean(publicHttpsUrl(source)));
}

export function projectMedia(project: Project) {
  if (project.raqib) return raqibHero;
  if (project.budi) return budiHero;
  if (project.lamma) return project.cover;
  return project.gallery.find(isProjectMedia) || project.cover;
}
const extraMarks: Record<string,string> = { Prisma:"/icons/tech/prisma.svg", Supabase:"/icons/tech/supabase.svg" };
export const portfolioFeatures = {
  en: ["English and French homepage with a live Cairo clock and responsive project showcase", "Project case studies, skills, public achievements and verified football results", "Ask BUDI answers questions from an approved local knowledge base and stores chat history in the browser", "Scannable QR contact card, CV, support and dated engineering measurements"],
  fr: ["Accueil en anglais et en français avec horloge du Caire et galerie adaptée à l’écran", "Études de cas, compétences, réalisations publiques et résultats de football confirmés", "Ask BUDI répond à partir de données approuvées et conserve l’historique dans le navigateur", "Carte de contact QR, CV, soutien et mesures techniques datées"],
};

const stories = {
  budi: {
    en: ["Present the decisions and evidence behind personal projects, with a short route from browsing work to making contact.", "Use a cinematic opening, anchored sections and project case studies that explain the work, its state and the technologies involved.", "Next.js renders the core pages and metadata on the server. Supabase supplies public content when available, with bundled fallbacks. The browser runs the clock, motion and the portfolio assistant.", "Load the scroll animation near the project section and retain a native gallery in reduced-motion mode. Keep chat history in the browser and render the contact card on a direct public route."],
    fr: ["Présenter les décisions et les éléments concrets derrière chaque projet, et faciliter la prise de contact.", "Associer une ouverture cinématique, une navigation par sections et des études de cas qui expliquent les projets, leur état et leurs technologies.", "Next.js rend les pages et les métadonnées sur le serveur. Supabase fournit les contenus publics quand il est disponible, avec des données intégrées de secours. Le navigateur gère l’horloge, les animations et l’assistant.", "Charger l’animation près de la galerie et garder une galerie native en mouvement réduit. Conserver l’historique de l’assistant dans le navigateur et fournir une page de contact directe."],
  },
  dental: {
    en: ["Booking, patient administration and billing are connected parts of a clinic’s work.", "Bring those workflows together while offering patients online booking.", "Patient booking and staff administration cover appointments, patient records and billing.", "Separate the patient-facing booking flow from the operational tools used by the practice."],
    fr: ["Les rendez-vous, la gestion des patients et la facturation sont liés dans le travail du cabinet.", "Relier ces parcours et proposer la réservation en ligne aux patients.", "La réservation et l’administration couvrent les rendez-vous, dossiers patients et la facturation.", "Distinguer la réservation côté patient des outils de gestion du cabinet."],
  },
};

export function storyFor(project: Project, lang: "en" | "fr") {
  if (project.budi) return stories.budi[lang];
  if (project.raqib) return raqibProject[lang].story;
  if (/dental/i.test(project.key + " " + project.title)) return stories.dental[lang];
}

function getDemo(project: Project, lang: "en" | "fr") {
  return project.budi ? `${budiPortfolio.url}/${lang}` : project.demo;
}

export function projectDisplayState(project: Project) {
  if (project.demoComingSoon) return "development";
  if (project.status !== "available") return project.status === "maintenance" ? "maintenance" : "development";
  return publicHttpsUrl(getDemo(project, "en")) ? "live" : "completed";
}

export function statusFor(project: Project, fr: boolean) {
  if (project.demoComingSoon) return fr ? "En développement" : "Under Development";
  const state = projectDisplayState(project);
  if (state === "live") return fr ? "En ligne" : "Live";
  if (state === "completed") return fr ? "Terminé" : "Completed";
  if (state === "maintenance") return fr ? "En maintenance" : "Maintenance";
  return fr ? "En développement" : "In development";
}

export function ProjectStatusBadge({ project, lang }: { project: Project; lang: "en" | "fr" | "ar" }) {
  return <span className="proof-status" data-state={project.status}
    data-display-state={projectDisplayState(project)}
    data-development={project.demoComingSoon || undefined}>
    {lang === "ar" ? "قيد التطوير" : statusFor(project, lang === "fr")}
  </span>;
}

function Badge({ children, brand }: { children: ReactNode; brand?: string }) {
  return <span className="studio-badge" data-brand={brand}>{children}</span>;
}

export function Technologies({ project, names = project.tech }: { project: Project; names?: readonly string[] }) {
  return <ul className="studio-badges" aria-label="Technologies">{names.map(name => {
    const mark = techLogo(name) || extraMarks[name];
    return <li key={name}><Badge brand={name}>{mark && <img src={mark} alt="" width={16} height={16} loading="lazy" />}{name}</Badge></li>;
  })}</ul>;
}

export function ProjectLogo({ project }: { project: Project }) {
  const src = project.raqib ? "/images/projects/raqib-official-wordmark.svg" :
    /dental/i.test(project.key + " " + project.title) ? "/images/projects/budi-dental.svg" : undefined;
  return project.budi ? <Logo className="studio-logo" variant="full" /> :
    src ? <span className="studio-logo" aria-hidden="true"><img src={src} alt="" width={63} height={31} loading="lazy" /></span> : null;
}

export function ProjectLinks({ project, lang }: { project: Project; lang: "en" | "fr" }) {
  const demo = publicHttpsUrl(getDemo(project, lang));
  const repo = publicHttpsUrl(project.repo);
  const repoLabel = lang === "fr"
    ? project.demoComingSoon ? "Dépôt GitHub" : "Voir le code"
    : project.demoComingSoon ? "GitHub Repository" : "View Repository";
  return (
    <div className="project-actions-cluster" role="group" aria-label={lang === "fr" ? "Actions du projet" : "Project actions"}>
      {project.demoComingSoon && <button type="button" className="project-action-pending" disabled
        aria-label={lang === "fr" ? "Démo en direct · Bientôt disponible" : "Live Demo · Coming Soon"}>
        <LockKeyhole size={15} aria-hidden="true" />
        {lang === "fr" ? "Bientôt disponible" : "Coming Soon"}
      </button>}
      {!project.demoComingSoon && demo && (
        <a
          className="project-action-demo"
          href={project.budi ? `/${lang}` : demo}
          target={project.budi ? undefined : "_blank"}
          rel="noopener noreferrer"
          aria-label={`${lang === "fr" ? "Démo en direct" : "Live Demo"} — ${project.title}`}
        >
          <span>{lang === "fr" ? "Démo en direct" : "Live Demo"}</span>

        </a>
      )}
      {repo && (
        <a
          className="project-action-repo"
          href={repo}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`${repoLabel} — ${project.title}`}
        >
          <svg aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" fill="currentColor" className="project-repo-glyph">
            <path fillRule="evenodd" clipRule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" />
          </svg>
          <span>{repoLabel}</span>

        </a>
      )}
    </div>
  );
}
