"use client";

import { useMemo, useRef, useState, type CSSProperties } from "react";
import SectionIndexBackdrop from "@/components/home/SectionIndexBackdrop";
import { flushSync } from "react-dom";
import { Code2, GitBranch, Wrench, X } from "lucide-react";
import TechnologyIcon from "@/components/TechnologyIcon";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { homeSectionHref, type HomeVisibility } from "@/config/home-visibility";
import { atelierServices } from "@/data/atelier-services";
import { projectAnchor, projectSlug } from "@/data/showcase-projects";
import { studioServiceContactAnchor } from "@/data/studio-services";
import type { RemoteContent } from "@/lib/content";
import CinematicCount from "./CinematicCount";
import { cinematicServices } from "./cinematic-services-data";
import { useCinematicDialog } from "./useCinematicDialog";
import { useCinematicReveals } from "./useCinematicReveals";

const icons = { build: Code2, system: GitBranch, care: Wrench };
const audience = {
  build: { en: "New websites and web apps", fr: "Nouveaux sites et applications web" },
  system: { en: "Teams with fragmented workflows", fr: "Équipes aux processus dispersés" },
  care: { en: "Existing sites and applications", fr: "Sites et applications existants" },
} as const;
const copy = {
  en: {
    eyebrow: "Services", title: "What I build.", count: "Services", detail: "View details",
    close: "Close service details", deliver: "Scope and deliverables", process: "How the work runs",
    tech: "Related technologies", related: "Work and technology", scope: "Delivery", evidence: "Related project", caseStudy: "Read case study",
    viewProject: "View project",
  },
  fr: {
    eyebrow: "Services", title: "Ce que je crée.", count: "Services", detail: "Voir les détails",
    close: "Fermer la fiche du service", deliver: "Périmètre et livrables", process: "Méthode de travail",
    tech: "Technologies associées", related: "Projets et technologies", scope: "Réalisation", evidence: "Projet associé", caseStudy: "Lire l’étude de cas",
    viewProject: "Voir le projet",
  },
} as const;

type Entry = ReturnType<typeof cinematicServices>[number];

export default function CinematicServices({ content, visibility, email }: {
  content: RemoteContent | null; visibility: HomeVisibility; email: string;
}) {
  const { lang } = useLanguage();
  const text = copy[lang];
  const entries = useMemo(() => cinematicServices(content, lang), [content, lang]);
  const number = new Intl.NumberFormat(lang, { minimumIntegerDigits: 2 });
  const section = useRef<HTMLElement>(null);
  const [selected, setSelected] = useState<Entry["service"]["key"]>();
  const { dialog, show, close, restore, backdropStart, backdropClick } = useCinematicDialog();
  const active = entries.find(entry => entry.service.key === selected);
  const project = active?.project;
  const serviceCopy = active?.service[lang];
  const method = active && atelierServices[active.service.key][lang];
  useCinematicReveals(section);

  return <section ref={section} id="services" className="cinema-section cinema-services" aria-labelledby="services-heading">
    <SectionIndexBackdrop section="services" />
    <div className="cinema-section-inner">
      <header className="cinema-services-heading" data-cinema-reveal="heading">
        <div><p className="cinema-eyebrow">{text.eyebrow}</p>
          <h2 id="services-heading" className="cinema-section-title"><span className="cinema-section-line"><span>{text.title}</span></span></h2>
        </div>
        <p className="cinema-service-count"><strong><CinematicCount value={entries.length} onView /></strong><span>{text.count}</span></p>
      </header>

      <div className="cinema-service-grid">
        {entries.map((entry, index) => {
          const { service, skills } = entry;
          const localized = service[lang];
          const Icon = icons[service.key];
          return <div className="cinema-service-entry" data-cinema-reveal="service" key={service.key} style={{ "--section-delay": `${index * 105}ms` } as CSSProperties}>
            <article id={`service-${service.key}`} className="cinema-service-card" aria-labelledby={`service-${service.key}-title`}>
              <div className="cinema-service-meta"><span>{audience[service.key][lang]}</span><Icon size={28} strokeWidth={1.5} aria-hidden="true" /></div>
              <div><h3 id={`service-${service.key}-title`}>{localized.name}</h3><p>{localized.description}</p></div>
              <ul className="cinema-service-tech">
                {skills.map(skill => <li key={skill.name}><TechnologyIcon name={skill.name} src={skill.logo} size={18} fallback={false} />{skill.name}</li>)}
              </ul>
              <button id={`explore-${service.key}`} type="button" aria-haspopup="dialog" aria-controls="cinema-service-dialog"
                aria-label={`${text.detail} · ${localized.name}`} onClick={event => {
                  flushSync(() => setSelected(service.key));
                  show(event.currentTarget);
                }}>{text.detail}</button>
              <a className="cinema-service-contact" href={visibility.contact ? `#${studioServiceContactAnchor(service.key)}` :
                `mailto:${email}?subject=${encodeURIComponent(localized.name)}`}>{localized.action}</a>
            </article>
          </div>;
        })}
      </div>

      <dialog ref={dialog} id="cinema-service-dialog" className="cinema-dialog cinema-service-dialog" data-lenis-prevent aria-labelledby="cinema-service-title"
        onClose={restore} onPointerDown={backdropStart} onClick={backdropClick}>
        <div className="cinema-dialog-inner">
          <div className="cinema-dialog-bar">
            <p className="cinema-eyebrow">{active?.service.shot} / {serviceCopy?.label}</p>
            <button type="button" data-dialog-focus aria-label={text.close} onClick={() => close()}><X size={22} /></button>
          </div>
          {active && serviceCopy && method && <div className="cinema-service-detail" data-service-detail={active.service.key}>
            <header className="cinema-service-detail-intro">
              <h3 id="cinema-service-title">{serviceCopy.name}</h3>
              <p className="cinema-detail-lead">{serviceCopy.description}</p>
            </header>
            <div className="cinema-detail-grid">
              <div className="cinema-detail-column">
                <h4 className="cinema-detail-eyebrow">{text.scope}</h4>
                <section className="cinema-detail-panel">
                  <h5>{text.deliver}</h5>
                  <ul className="cinema-deliverables">{serviceCopy.points.map(point => <li key={point}>{point}</li>)}</ul>
                </section>
                <section className="cinema-detail-panel">
                  <h5>{text.process}</h5>
                  <ol className="cinema-service-process">{method.process.map(([title, description], index) =>
                    <li key={title}>
                      <span aria-hidden="true">{number.format(index + 1)}</span>
                      <div><strong>{title}</strong><p>{description}</p></div>
                    </li>)}</ol>
                </section>
              </div>
              {(project || active.skills.length > 0) && <aside className="cinema-detail-column" aria-label={text.related}>
                <h4 className="cinema-detail-eyebrow">{text.related}</h4>
                {project && <section className="cinema-detail-panel cinema-detail-project">
                  <h5>{text.evidence}</h5>
                  <strong>{project.title}</strong>
                  <p>{project.role || method.projectRole}</p>
                  <p>{method.evidence || project.summary}</p>
                  <div className="cinema-detail-links">
                    <a href={homeSectionHref(`#${projectAnchor(project.key)}`, visibility, "projects")} onClick={() => close({ restoreFocus: false })}>{text.viewProject}</a>
                    <a href={`/${lang}/projects/${encodeURIComponent(projectSlug(project))}`} onClick={() => close({ restoreFocus: false })}>{text.caseStudy}</a>
                  </div>
                </section>}
                {active.skills.length > 0 && <section className="cinema-detail-panel">
                  <h5>{text.tech}</h5>
                  <ul className="cinema-detail-skills">{active.skills.map(skill =>
                    <li key={skill.name}>{skill.anchor ? <a href={homeSectionHref(`#${skill.anchor}`, visibility, "skills")}
                      onClick={() => close({ restoreFocus: false })}><TechnologyIcon name={skill.name} src={skill.logo} size={19} fallback={false} />{skill.name}</a>
                      : <span><TechnologyIcon name={skill.name} src={skill.logo} size={19} fallback={false} />{skill.name}</span>}</li>)}</ul>
                </section>}
              </aside>}
            </div>
            <footer className="cinema-detail-footer">
              <a className="cinema-primary" href={homeSectionHref(`#${studioServiceContactAnchor(active.service.key)}`, visibility, "contact")}
                onClick={() => close({ restoreFocus: false })}>{serviceCopy.action}</a>
              <a className="cinema-detail-email" href={`mailto:${email}?subject=${encodeURIComponent(serviceCopy.name)}`} onClick={() => close()}>{email}</a>
            </footer>
          </div>}
        </div>
      </dialog>
    </div>
  </section>;
}
