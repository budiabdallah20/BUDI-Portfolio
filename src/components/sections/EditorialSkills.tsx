"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { ArrowUpRight, Search, X } from "lucide-react";
import { Dialog } from "radix-ui";
import TechnologyIcon from "@/components/TechnologyIcon";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { homeSectionHref, type HomeVisibility } from "@/config/home-visibility";
import { canonicalTechnology, skillMatchesTech } from "@/lib/skill-usage";
import { editorialSkills } from "@/data/editorial-skills";
import { projectAnchor, showcaseProjects } from "@/data/showcase-projects";
import type { RemoteContent } from "@/lib/content";
import ShowcaseSection from "./ShowcaseSection";
import { useSkillGalleryMotion } from "./skill-gallery-motion";
import "./dark-studio.css";
import "./skill-dossier.css";

const copy = {
  en: {
    label: "Skills",
    search: "Search technologies", clear: "Clear search", noResults: "No matching technologies.",
    count: "Used in projects", one: "project", many: "projects", details:"What I work on",
    proof:"Used in these projects", empty:"This technology is not listed in a published project yet.", close:"Close skill details",
    years:"Years of practice", frontend:"Front-end", backend:"Back-end & data", tools:"Design & tools", life:"Other",
  },
  fr: {
    label: "Compétences",
    search: "Rechercher une technologie", clear: "Effacer la recherche", noResults: "Aucune technologie correspondante.",
    count:"Utilisée dans les projets", one: "projet", many: "projets", details:"Ma pratique",
    proof:"Utilisée dans ces projets", empty:"Aucun projet publié ne mentionne encore cette compétence.", close:"Fermer la fiche",
    years:"Années de pratique", frontend:"Front-end", backend:"Back-end et données", tools:"Design et outils", life:"Autres",
  },
} as const;

export default function EditorialSkills({ content, visibility }: { content: RemoteContent | null; visibility?: HomeVisibility }) {
  const { lang } = useLanguage();
  const words = copy[lang];
  const projects = showcaseProjects(content, lang);
  const skills = editorialSkills(content, lang);
  const number = new Intl.NumberFormat(lang);
  const [query, setQuery] = useState("");
  const grid = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const term = query.trim().toLocaleLowerCase(lang);
  const normalized = canonicalTechnology(term);
  const matches = (skill: (typeof skills)[number]) => !term ||
    [skill.name, words[skill.cat]].some(value => value.toLocaleLowerCase(lang).includes(term)) ||
    !!normalized && skill.technology.includes(normalized);
  const visible = skills.filter(matches);
  useSkillGalleryMotion(grid, JSON.stringify(skills.map(skill => skill.anchor)));
  useEffect(() => {
    const revealTarget = () => {
      const target = document.getElementById(location.hash.slice(1));
      if (target?.closest("#skills") && target.closest("[hidden]")) setQuery("");
    };
    window.addEventListener("hashchange", revealTarget);
    return () => window.removeEventListener("hashchange", revealTarget);
  }, []);
  useEffect(() => {
    if (query) return;
    const target = document.getElementById(location.hash.slice(1));
    if (target && grid.current?.contains(target) && target.getBoundingClientRect().top < 0) {
      target.scrollIntoView({ behavior: "instant" });
    }
  }, [query]);
  return <ShowcaseSection id="skills" number="05" count={skills.length} label={words.label}
    title={lang === "fr" ? "Laboratoire d’ingénierie" : "Engineering lab"}>
    <div className="noir-skill-search" role="search" aria-label={words.search}>
      <Search size={18} aria-hidden="true" />
      <input ref={input} type="search" aria-label={words.search} placeholder={words.search}
        value={query} onChange={event => setQuery(event.target.value)} />
      {query && <button type="button" aria-label={words.clear} onClick={() => { setQuery(""); input.current?.focus(); }}>
        <X size={18} aria-hidden="true" />
      </button>}
    </div>
    <p className="sr-only" role="status">{visible.length} {words.label}</p>
    <div ref={grid} className="showcase-skill-grid obsidian-skills skills-glass-grid">
        {skills.map(skill => {
          const related = projects.filter(project => project.tech.some(tag => skillMatchesTech(skill.name, tag)));
          const usage = `${number.format(related.length)} ${related.length === 1 ? words.one : words.many}`;
          return <Dialog.Root key={skill.anchor}>
            <Dialog.Trigger asChild>
              <button type="button" id={skill.anchor} hidden={!matches(skill)} data-skill-card
                aria-labelledby={skill.anchor + "-name"} aria-describedby={skill.anchor + "-usage"}
                style={{ "--skill-accent": skill.accent } as CSSProperties}>
                <span className="noir-skill-glass">
                  <span className="showcase-skill-mark" data-tech={skill.name}><TechnologyIcon name={skill.name} src={skill.logo} /></span>
                  <span className="noir-skill-name" id={skill.anchor + "-name"}>{skill.name}</span>
                  <span className="noir-skill-usage" id={skill.anchor + "-usage"} data-in-use={related.length > 0}>{usage}</span>
                </span>
              </button>
            </Dialog.Trigger>
            <Dialog.Portal>
              <Dialog.Overlay className="skills-dossier-overlay" />
              <Dialog.Content className="skills-dossier" aria-describedby={undefined}>
                <header className="skills-dossier-header">
                  <div className="skills-mark" data-technology={skill.technology}><TechnologyIcon name={skill.name} src={skill.logo} /></div>
                  <div><Dialog.Title>{skill.name}</Dialog.Title></div>
                  <Dialog.Close asChild><button type="button" className="skills-close" aria-label={words.close}><X size={21} aria-hidden="true" /></button></Dialog.Close>
                </header>
                <div className="skills-dossier-body">
                  <div className="skills-dossier-metrics">
                    <div><span>{words.count}</span><strong>{number.format(related.length)}</strong></div>
                    {skill.years !== undefined && <div><span>{words.years}</span><strong>{number.format(skill.years)}</strong></div>}
                  </div>
                  {skill.detail && <div className="skills-dossier-story"><h3>{words.details}</h3><p>{skill.detail}</p></div>}
                  <div className="skills-dossier-projects">
                    <h3>{words.proof}</h3>
                    {related.length ? <ul>{related.map(project => <li key={project.key}>
                      <Dialog.Close asChild><a href={homeSectionHref("#"+projectAnchor(project.key), visibility, "projects")}>
                        <span><strong>{project.title}</strong><small>{project.category}{project.year ? " · " + project.year : ""}</small></span>
                        <ArrowUpRight size={17} aria-hidden="true" />
                      </a></Dialog.Close>
                    </li>)}</ul> : <p>{words.empty}</p>}
                  </div>
                </div>
              </Dialog.Content>
            </Dialog.Portal>
          </Dialog.Root>;
        })}
    </div>
    {!visible.length && <p className="noir-skills-empty">{words.noResults}</p>}
  </ShowcaseSection>;
}
