"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import SectionIndexBackdrop from "@/components/home/SectionIndexBackdrop";
import { flushSync } from "react-dom";
import { Search, X } from "lucide-react";
import TechnologyIcon from "@/components/TechnologyIcon";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { useCinematicDialog } from "@/components/home/useCinematicDialog";
import { useCinematicReveals } from "@/components/home/useCinematicReveals";
import { skillMatchesTech } from "@/lib/skill-usage";
import { editorialSkills } from "@/data/editorial-skills";
import Image from "next/image";
import Link from "next/link";
import { lamma } from "@/data/lamma-project";
import { projectCoverFor } from "@/data/project-covers";
import { skillContribution } from "@/data/skill-contributions";
import { projectSlug, showcaseProjects } from "@/data/showcase-projects";
import type { RemoteContent } from "@/lib/content";
import ProofHeading from "./ProofHeading";
import "./proof-archive.css";

export default function EditorialSkills({ content }: { content: RemoteContent | null }) {
  const { lang } = useLanguage();
  const fr = lang === "fr";
  const entries = useMemo(() => {
    const projects = [...new Map(showcaseProjects(content, lang).map(project => [projectSlug(project), project])).values()];
    const order = new Intl.Collator(lang, { sensitivity: "base", numeric: true });
    return editorialSkills(content, lang).map(skill => ({
      ...skill,
      projects: projects.filter(project => project.tech.some(tag => skillMatchesTech(skill.name, tag))),
    })).sort((a, b) => b.projects.length - a.projects.length || order.compare(a.name, b.name) || a.anchor.localeCompare(b.anchor, "en"));
  }, [content, lang]);
  const section = useRef<HTMLElement>(null);
  const [query, setQuery] = useState("");
  const [activeKey, setActiveKey] = useState<string>();
  const modal = useCinematicDialog();
  const active = entries.find(entry => entry.anchor === activeKey);
  const term = query.trim().toLocaleLowerCase(lang);
  const label = fr ? "Compétences" : "Skills";
  const closeLabel = fr ? "Fermer la fiche" : "Close skill details";
  const searchLabel = fr ? "Rechercher une technologie" : "Search technologies";
  const projectMetric = (value: number) => `${String(value).padStart(2, "0")} ${fr ? (value === 1 ? "projet" : "projets") : (value === 1 ? "project" : "projects")}`;
  const matches = (entry: typeof entries[number]) => entry.name.toLocaleLowerCase(lang).includes(term);
  const visible = entries.filter(matches);
  const canonicalAnchors = new Set(entries.map(skill => skill.anchor));
  useCinematicReveals(section);

  useEffect(() => {
    const reveal = () => {
      const target = document.getElementById(location.hash.slice(1));
      if (target?.closest("#skills") && target.closest("[hidden]")) setQuery("");
    };
    window.addEventListener("hashchange", reveal);
    return () => window.removeEventListener("hashchange", reveal);
  }, []);

  useEffect(() => {
    if (query) return;
    const target = document.getElementById(location.hash.slice(1));
    if (target?.closest("#skills") && !target.closest("[hidden]") && target.getBoundingClientRect().top < 0) {
      target.scrollIntoView({ behavior: "instant" });
    }
  }, [query]);

  return <section ref={section} id="skills" className="cinema-section proof-section" aria-labelledby="skills-heading">
    <SectionIndexBackdrop section="skills" />
    <div className="cinema-section-inner">
      <ProofHeading id="skills-heading" eyebrow={`${label}`} lines={fr ? ["Mes outils", "de travail"] : ["Tools of", "the trade"]}
        count={entries.length} countLabel={label} />
      {entries.length >= 10 && <label className="proof-search">
        <Search size={19} aria-hidden="true" /><span className="sr-only">{searchLabel}</span>
        <input type="search" placeholder={searchLabel} value={query} onChange={event => setQuery(event.target.value)} />
      </label>}
      <span className="sr-only" role="status">{visible.length} {label}</span>
      <ul className="proof-skill-grid">
        {entries.map((skill, index) => (
          <li key={skill.anchor} id={skill.legacyAnchor && !canonicalAnchors.has(skill.legacyAnchor) ? skill.legacyAnchor : undefined}
            hidden={!matches(skill)} data-cinema-reveal="service"
            style={{ "--section-delay": `${(index % 4) * 75}ms`, "--skill-brand": skill.accent } as React.CSSProperties}>
            <button type="button" id={skill.anchor} className="proof-skill-card" data-skill-card data-project-count={skill.projects.length}
              aria-haspopup="dialog" aria-controls="proof-skill-dialog"
              onClick={event => { flushSync(() => setActiveKey(skill.anchor)); modal.show(event.currentTarget); }}>
              <span className="proof-skill-logo" data-tech={skill.technology}><TechnologyIcon name={skill.name} src={skill.logo} /></span>
              <strong>{skill.name}</strong>
              {skill.projects.length > 0 && <span className="proof-skill-use">{projectMetric(skill.projects.length)}</span>}
            </button>
          </li>
        ))}
      </ul>
      {!visible.length && <p className="proof-empty">{fr ? "Aucune technologie correspondante." : "No matching technologies."}</p>}
      <dialog id="proof-skill-dialog" className="cinema-dialog proof-skill-dialog" aria-labelledby="proof-skill-title" data-lenis-prevent ref={modal.dialog}
        onClose={modal.restore} onPointerDown={modal.backdropStart} onClick={modal.backdropClick}>
        <div className="cinema-dialog-inner">
          <div className="cinema-dialog-bar">
            <div className="proof-skill-title">
              {active && <TechnologyIcon name={active.name} src={active.logo} size={36} />}
              <h3 id="proof-skill-title">{active?.name}</h3>
            </div>
            <button type="button" data-dialog-focus aria-label={closeLabel} onClick={() => modal.close()}><X size={21} aria-hidden="true" /></button>
          </div>
          {active && <div className="proof-skill-dialog-body">
            <p>{active.detail || (fr ? "Aucune description publiée pour cette compétence." : "A description has yet to be published for this skill.")}</p>
            <h4>{fr ? "Projets associés" : "Related work"} {active.projects.length > 0 && <span className="proof-skill-use">{projectMetric(active.projects.length)}</span>}</h4>
            {active.projects.length ? <ul className="proof-related">{active.projects.map(project => {
              const logo = project.lamma ? lamma.icon : project.raqib ? "/images/projects/raqib-wordmark.svg" : project.budi ? "/brand/budi-light.svg" : project.repo && projectCoverFor(project.repo);
              const contribution = skillContribution(project, active.name, lang);
              return <li key={project.key}>
                <div className="proof-related-mark" aria-hidden="true">
                  {logo ? <Image src={logo} alt="" width={44} height={44} /> : <span>{project.title.slice(0, 2).toUpperCase()}</span>}
                </div>
                <div>
                  <strong>{project.title}</strong>
                  <p><b>{fr ? "Contribution" : "How I used this skill"}</b> {contribution || (fr ? "Les détails de cette contribution seront ajoutés prochainement." : "Contribution details coming soon.")}</p>
                  <Link href={`/${lang}/projects/${encodeURIComponent(projectSlug(project))}`}
                    onClick={() => modal.close({ restoreFocus: false })}>{fr ? "Lire l’étude de cas" : "Read case study"}</Link>
                </div>
              </li>;
            })}</ul> : <p>{fr ? "Aucun projet documenté pour cette compétence." : "No documented projects for this skill."}</p>}
          </div>}
        </div>
      </dialog>
    </div>
  </section>;
}
