"use client";

import { MilestoneLabels } from "@/components/personal/Milestones";

import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import SectionIndexBackdrop from "@/components/home/SectionIndexBackdrop";

import Link from "next/link";
import { X } from "lucide-react";
import { useCinematicDialog } from "@/components/home/useCinematicDialog";
import { LammaDetails, LammaMedia } from "./LammaProject";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { showcaseProjects, projectAnchor, projectSlug } from "@/data/showcase-projects";
import type { Lang } from "@/i18n/dictionaries";
import type { RemoteContent } from "@/lib/content";
import { projectMedia, ProjectLinks, ProjectStatusBadge, type Project } from "./ProjectPresentation";
import { ProjectVisual } from "./ProjectVisual";
import { useCinematicReveals } from "@/components/home/useCinematicReveals";
import { techLogo } from "@/data/techLogos";
import ProofHeading from "./ProofHeading";
import "./proof-archive.css";

const copy = {
  en: {
    title: ["Ideas made", "real"],
    count: "Published projects", all: "All work", filters: "Filter projects by category", featured: "Featured project",
    study: "Read case study", preview: "Project preview", empty: "No published projects.", shown: "Projects shown", stack: "Technologies used",
  },
  fr: {
    title: ["Des idées", "concrètes"],
    count: "Projets publiés", all: "Tous les projets", filters: "Filtrer les projets par catégorie", featured: "Projet à la une",
    study: "Lire l’étude de cas", preview: "Aperçu du projet", empty: "Aucun projet publié.", shown: "Projets affichés", stack: "Technologies utilisées",
  },
};

function LammaActions({ project, lang }: { project: Project; lang: Lang }) {
  const modal = useCinematicDialog();
  const fr = lang === "fr";
  return <>
    <Button type="button" className="proof-primary" aria-haspopup="dialog" aria-controls="lamma-project-dialog"
      onClick={event => modal.show(event.currentTarget)}>{fr ? "Découvrir LAMMA" : "Explore LAMMA"}</Button>
    <dialog className="cinema-dialog lamma-project-dialog" id="lamma-project-dialog" aria-labelledby="lamma-project-title"
      data-lenis-prevent ref={modal.dialog} onClose={modal.restore} onPointerDown={modal.backdropStart} onClick={modal.backdropClick}>
      <div className="cinema-dialog-inner">
        <div className="cinema-dialog-bar">
          <h2 id="lamma-project-title">LAMMA · <bdi lang="ar">لَمّة</bdi></h2>
          <button type="button" data-dialog-focus aria-label={fr ? "Fermer le projet" : "Close project"} onClick={() => modal.close()}><X size={21} aria-hidden="true" /></button>
        </div>
        <LammaDetails project={project} lang={lang} />
        <Link href={`/${lang}/projects/lamma`} className="proof-primary" onClick={() => modal.close({ restoreFocus: false })}>
          {fr ? "Lire l’étude de cas" : "Read case study"}
        </Link>
      </div>
    </dialog>
  </>;
}

function ProjectCard({ project, featured, lang, hidden, ordinal }: {
  project: Project;
  featured: boolean;
  lang: Lang;
  hidden: boolean;
  ordinal: number;
}) {
  const anchor = projectAnchor(project.key);
  const words = copy[lang];
  const fr = lang === "fr";
  const href = `/${lang}/projects/${encodeURIComponent(projectSlug(project))}`;


  return (
    <article id={anchor} tabIndex={-1} hidden={hidden} aria-labelledby={anchor + "-title"}
      className="work-card proof-project" data-featured={featured} data-cinema-reveal="service" style={{ "--section-delay": `${Math.min(Math.max(ordinal - 1, 0), 3) * 120}ms` } as CSSProperties}>
      <div className="proof-project-media">
        {project.lamma ? <LammaMedia lang={lang} /> : <ProjectVisual source={projectMedia(project)} title={project.title} category={project.category}
          caption={`${words.preview} · ${project.title}`} phone={project.phone} wide={featured} />}
      </div>
      <div className="work-card-body proof-project-body">
        <div className="proof-project-meta">
          <span aria-hidden="true">{String(ordinal).padStart(2,"0")}</span>
          <span>{project.category}</span>
          {project.year && <span>{project.year}</span>}
          <ProjectStatusBadge project={project} lang={lang} />
          <MilestoneLabels slug={projectSlug(project)} lang={lang} />
        </div>
        <h3 id={anchor + "-title"}>{project.title}{project.lamma && <> · <bdi lang="ar">لَمّة</bdi></>}{project.sheikh && <> · <bdi lang="ar">الشيخ</bdi></>}</h3>
        <p className="work-summary">{project.summary}</p>
        {!!project.tech.length && <div className="work-stack-block">
          <p>{words.stack}</p>
          <ul className="work-stack" aria-label={words.stack}>
            {project.tech.slice(0,5).map(name => <li key={name}>{techLogo(name) && <img src={techLogo(name) ?? undefined} alt="" width={16} height={16} loading="lazy" />}{name}</li>)}
          </ul>
        </div>}
        <div className="work-card-actions">
          {project.lamma ? <LammaActions project={project} lang={lang} /> :
          <Button asChild className="proof-primary">
            <Link href={href} aria-label={`${words.study} · ${project.title}`}>
              {words.study}
            </Link>
          </Button>}
          <ProjectLinks project={project} lang={lang} />
        </div>
      </div>
    </article>
  );
}

export default function EditorialProjects({ content }: { content: RemoteContent | null }) {
  const { lang } = useLanguage();
  const words = copy[lang];
  const projects = useMemo(() => showcaseProjects(content, lang), [content, lang]);
  const featured = projects.find(project => project.lamma && project.featured) ||
    projects.find(project => project.featured && project.gallery.length) || projects.find(project => project.raqib);
  const ordered = featured ? [featured, ...projects.filter(project => project !== featured)] : projects;
  const [filter, setFilter] = useState<string | null>(null);
  const section = useRef<HTMLElement>(null);
  useCinematicReveals(section);
  const pendingTarget = useRef<HTMLElement | null>(null);
  const categories = new Map<string, number>();
  for (const { category } of projects) {
    if (category) categories.set(category, (categories.get(category) ?? 0) + 1);
  }
  const active = filter && categories.has(filter) ? filter : null;
  const visible = active ? ordered.filter(project => project.category === active) : ordered;
  const ordinals = new Map(visible.map((project, index) => [project.key, index + 1]));
  const visibleCount = visible.length;

  function selectCategory(category: string | null) {
    const target = projects.find(project => "#" + projectAnchor(project.key) === window.location.hash);
    if (category && target && target.category !== category) {
      const url = new URL(window.location.href);
      url.hash = "projects";
      window.history.replaceState(window.history.state, "", url);
    }
    setFilter(category);
  }

  useEffect(() => {
    const revealHashTarget = () => {
      const id = window.location.hash.slice(1);
      const target = document.getElementById(id);
      if (!target?.matches("#projects .work-card")) return;
      if (target.hidden) {
        pendingTarget.current = target;
        setFilter(null);
      }
    };
    window.addEventListener("hashchange", revealHashTarget);
    revealHashTarget();
    return () => window.removeEventListener("hashchange", revealHashTarget);
  }, []);

  useEffect(() => {
    const target = pendingTarget.current;
    if (!target || active || target.hidden) return;
    pendingTarget.current = null;
    if (window.location.hash === "#" + target.id) {
      target.scrollIntoView({ behavior: "instant" });
      target.focus({ preventScroll: true });
    }
  }, [active]);

  return (
    <section className="cinema-section proof-section" ref={section} id="projects" aria-labelledby="work-title">
    <SectionIndexBackdrop section="projects" />
      <div className="cinema-section-inner">
        <ProofHeading id="work-title" eyebrow={lang === "fr" ? "Projets choisis" : "Selected work"}
          lines={words.title} count={projects.length} countLabel={words.count} />
        <div className="work-exhibition">
          {categories.size > 1 && (
            <div className="work-filter-strip">
              <div className="work-filters" role="group" aria-label={words.filters}>
                <Button type="button" variant="ghost" aria-pressed={!active} onClick={() => selectCategory(null)}>
                  {words.all}<span>{projects.length}</span>
                </Button>
                {[...categories].map(([category, count]) => (
                  <Button key={category} type="button" variant="ghost" aria-pressed={active === category}
                    onClick={() => selectCategory(category)}>{category}<span>{count}</span></Button>
                ))}
              </div>
              <span className="sr-only" role="status">{words.shown} · {visibleCount}</span>
            </div>
          )}
          <div className="proof-project-grid">
            {ordered.map(project => (
              <ProjectCard key={project.key} project={project} featured={project === featured && !active}
                lang={lang} hidden={!ordinals.has(project.key)} ordinal={ordinals.get(project.key) ?? 0} />
            ))}
          </div>
          {!projects.length && <p className="work-empty">{words.empty}</p>}
        </div>
      </div>
    </section>
  );
}
