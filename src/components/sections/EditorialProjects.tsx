"use client";

import { useEffect, useMemo, useRef, useState } from "react";

import Link from "next/link";
import type { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowUpRight, X } from "lucide-react";
import { useCinematicDialog } from "@/components/home/useCinematicDialog";
import { LammaDetails, LammaMedia } from "./LammaProject";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { showcaseProjects, projectAnchor, projectSlug } from "@/data/showcase-projects";
import { profile } from "@/data/portfolio";
import type { Lang } from "@/i18n/dictionaries";
import type { RemoteContent } from "@/lib/content";
import { isProjectMedia, projectDisplayState, projectMedia, ProjectLinks, ProjectStatusBadge, raqibPhone, statusFor, type Project } from "./ProjectPresentation";
import { ProjectVisual } from "./ProjectVisual";
import "./proof-archive.css";
import "./project-index.css";
import "./work-rail.css";

const copy = {
  en: {
    title: ["My", "Work"], subtitle: "Case studies, live demos and work in progress.",
    projects: "Projects", liveDemo: "Live demo",
    study: "Read case study", preview: "Project preview", views: "Project screenshots", empty: "No projects to show.", stack: "Technologies used",
    endTitle: "Want to see more?", endCta: "Let's talk",
  },
  fr: {
    title: ["Mes", "projets"], subtitle: "Études de cas, démos en ligne et projets en cours.",
    projects: "Projets", liveDemo: "Démo en ligne",
    study: "Lire l’étude de cas", preview: "Aperçu du projet", views: "Captures du projet", empty: "Aucun projet à afficher.", stack: "Technologies utilisées",
    endTitle: "Envie d’en voir plus ?", endCta: "Discutons",
  },
};

function LammaActions({ project, lang }: { project: Project; lang: Lang }) {
  const modal = useCinematicDialog();
  const [showDetails, setShowDetails] = useState(false);
  const fr = lang === "fr";
  return <>
    <Button type="button" className="proof-primary" aria-haspopup="dialog" aria-controls="lamma-project-dialog"
      onClick={event => { setShowDetails(true); modal.show(event.currentTarget); }}>{fr ? "Découvrir LAMMA" : "Explore LAMMA"}</Button>
    <dialog className="cinema-dialog lamma-project-dialog" id="lamma-project-dialog" aria-labelledby="lamma-project-title"
      data-lenis-prevent ref={modal.dialog} onClose={() => { modal.restore(); setShowDetails(false); }} onPointerDown={modal.backdropStart} onClick={modal.backdropClick}>
      <div className="cinema-dialog-inner">
        <div className="cinema-dialog-bar">
          <h2 id="lamma-project-title">LAMMA · <bdi lang="ar">لَمّة</bdi></h2>
          <button type="button" data-dialog-focus aria-label={fr ? "Fermer le projet" : "Close project"} onClick={() => modal.close()}><X size={21} aria-hidden="true" /></button>
        </div>
        {showDetails && <LammaDetails project={project} lang={lang} />}
        <Link prefetch={false} href={`/${lang}/projects/lamma`} className="proof-primary" onClick={() => modal.close({ restoreFocus: false })}>
          {fr ? "Lire l’étude de cas" : "Read case study"}
        </Link>
      </div>
    </dialog>
  </>;
}

function ProjectCard({ project, index, lang }: {
  project: Project;
  index: number;
  lang: Lang;
}) {
  const anchor = projectAnchor(project.key);
  const words = copy[lang];
  const fr = lang === "fr";
  const slug = projectSlug(project);
  const href = `/${lang}/projects/${encodeURIComponent(slug)}`;
  const cover = projectMedia(project);
  const additionalViews = project.raqib ? ["/images/projects/raqib-dashboard.jpg"] : project.gallery.filter(image => image !== project.phone);
  const views = [...new Set([cover, ...additionalViews])].filter(isProjectMedia).slice(0, 3);
  const [selection, setSelection] = useState(0);
  const selected = Math.min(selection, Math.max(0, views.length - 1));
  const projectStatus = statusFor(project, fr);

  return (
    <article id={anchor} tabIndex={-1} aria-labelledby={anchor + "-title"}
      className="workx-card work-card proof-project" data-featured={project.budi} data-project={slug}>
      <div className="workx-media-wrap">
        <Link className="workx-media proof-project-media" href={href} prefetch={false}>
          <span className="sr-only">{project.title}</span>
          {project.lamma ? <LammaMedia lang={lang} /> :
            <ProjectVisual source={views[selected]} title={project.title} category={project.category}
              caption=""
              phone={project.phone ?? (project.raqib ? raqibPhone : undefined)} wide={false} />}
          <span className="workx-tag" data-display-state={projectDisplayState(project)}>{projectStatus}</span>
          <span className="workx-cta">{words.study}<ArrowUpRight size={15} aria-hidden="true" /></span>
        </Link>
        {!project.lamma && views.length > 1 && <div className="workx-views" role="group" aria-label={words.views}>
          {views.map((src, viewIndex) => (
            <button key={src} type="button" aria-label={`${words.preview} ${viewIndex + 1}`} aria-pressed={viewIndex === selected}
              onClick={() => setSelection(viewIndex)}>{viewIndex + 1}</button>
          ))}
        </div>}
      </div>
      <div className="workx-body proof-project-body">
        <div className="workx-top">
          <span className="workx-num" aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>
          <div className="workx-heading">
            <h3 id={anchor + "-title"}>{project.title}{project.lamma && <> · <bdi lang="ar">لَمّة</bdi></>}{project.sheikh && <> · <bdi lang="ar">الشيخ</bdi></>}</h3>
            {project.category && <p className="workx-cat">{project.category}</p>}
          </div>
          <span className="proof-project-meta"><ProjectStatusBadge project={project} lang={lang} /></span>
        </div>
        <p className="workx-summary work-summary">{project.summary}</p>
        {!!project.tech.length && <>
          <p className="workx-tools-label">{words.stack}</p>
          <p className="workx-tools">{project.tech.slice(0, 6).join(", ")}</p>
        </>}
        <div className="workx-actions work-card-actions">
          {project.lamma && <LammaActions project={project} lang={lang} />}
          <ProjectLinks project={project} lang={lang} />
        </div>
      </div>
    </article>
  );
}

export default function EditorialProjects({ content, ready }: { content: RemoteContent | null; ready: boolean }) {
  const { lang } = useLanguage();
  const words = copy[lang];
  const projects = useMemo(() => showcaseProjects(content, lang), [content, lang]);
  const featured = projects.find(project => project.budi);
  const ordered = featured ? [featured, ...projects.filter(project => project !== featured)] : projects;
  const liveCount = ordered.filter(project => projectDisplayState(project) === "live").length;
  const pad = (value: number) => String(value).padStart(2, "0");
  const section = useRef<HTMLElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const rail = useRef<HTMLDivElement>(null);
  const pin = useRef<ScrollTrigger | null>(null);
  const progress = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const root = section.current;
    const frame = panel.current;
    const viewport = rail.current;
    if (!ready || !root || !frame || !viewport || ordered.length < 2) return;
    const query = "(min-height: 540px) and (prefers-reduced-motion: no-preference)";
    const media = matchMedia(query);
    const distance = () => Math.max(0, viewport.scrollWidth - viewport.clientWidth);
    let disposed = false;
    let inRange = false;
    let loading = false;
    let revert: (() => void) | undefined;

    const update = (value: number) => {
      viewport.scrollLeft = value * distance();
      if (progress.current) progress.current.style.transform = `scaleX(${value})`;
    };

    const enhance = () => {
      if (loading || !inRange || !media.matches) return;
      loading = true;
      void Promise.all([import("gsap"), import("gsap/ScrollTrigger")]).then(([{ default:gsap }, { ScrollTrigger }]) => {
        if (disposed) return;
        gsap.registerPlugin(ScrollTrigger);
        const mode = gsap.matchMedia();
        revert = () => mode.revert();
        mode.add(query, () => {
          root.dataset.scrollDrive = "true";
          let settleTimer = 0;
          const settleCard = (trigger: ScrollTrigger) => {
            const max = distance();
            if (!trigger.isActive || !max) return;
            const stops = Array.from(viewport.querySelectorAll<HTMLElement>(".workx-card"),
              card => Math.min(max, card.offsetLeft) / max);
            const position = gsap.utils.snap([0, ...stops, 1], trigger.progress);
            const top = trigger.start + position * (trigger.end - trigger.start);
            if (Math.abs(window.scrollY - top) > 2) window.scrollTo({ top, behavior:"smooth" });
          };
          pin.current = ScrollTrigger.create({
            trigger:frame,
            pin:frame,
            start:"top top",
            end:() => `+=${Math.max(viewport.clientWidth, distance())}`,
            anticipatePin:1,
            invalidateOnRefresh:true,
            onUpdate:trigger => {
              update(trigger.progress);
              window.clearTimeout(settleTimer);
              if (trigger.isActive) settleTimer = window.setTimeout(() => settleCard(trigger), 180);
            },
            onRefresh:trigger => update(trigger.progress),
          });
          return () => {
            window.clearTimeout(settleTimer);
            pin.current = null;
            delete root.dataset.scrollDrive;
            update(0);
          };
        });
      }).catch(() => {
        loading = false;
        delete root.dataset.scrollDrive;
      });
    };
    const observer = new IntersectionObserver(([entry]) => {
      inRange = Boolean(entry?.isIntersecting);
      enhance();
    }, { rootMargin:"850px 0px" });
    observer.observe(root);
    media.addEventListener("change", enhance);
    return () => {
      disposed = true;
      observer.disconnect();
      media.removeEventListener("change", enhance);
      revert?.();
    };
  }, [ordered.length, ready]);

  function revealFocusedCard(event: React.FocusEvent<HTMLDivElement>) {
    const card = (event.target as HTMLElement).closest<HTMLElement>(".workx-card");
    const viewport = rail.current;
    const trigger = pin.current;
    if (!card || !viewport || !trigger) return;
    const max = viewport.scrollWidth - viewport.clientWidth;
    const left = card.offsetLeft;
    if (max <= 0 || (left >= viewport.scrollLeft && left + card.offsetWidth <= viewport.scrollLeft + viewport.clientWidth + 1)) return;
    window.scrollTo({ top:trigger.start + Math.min(max, left) / max * (trigger.end - trigger.start), behavior:"instant" });
  }
  return (
    <section className="cinema-section proof-section project-index workx-section" id="projects" aria-labelledby="work-title" ref={section}>
      <div className="workx-sticky" ref={panel}>
        <header className="workx-head">
          <div className="workx-head-text">
            <h2 id="work-title">{words.title[0]} <em>{words.title[1]}</em></h2>
            <p className="workx-subtitle">{words.subtitle}</p>
          </div>
          <div className="workx-counters">
            <p><strong>{pad(ordered.length)}</strong><span>{words.projects}</span></p>
            <p data-kind="live"><strong>{pad(liveCount)}</strong><span>{words.liveDemo}</span></p>
          </div>
        </header>
        <div className="workx-track" id="work-rail" ref={rail} role="region" aria-label={words.projects} tabIndex={0}
          onFocusCapture={revealFocusedCard}>
          {ordered.map((project, index) => <ProjectCard key={project.key} project={project} index={index} lang={lang} />)}
        </div>
        <div className="workx-progress" aria-hidden="true"><span ref={progress} /></div>
        {!ordered.length && <p className="work-empty">{words.empty}</p>}
      </div>
      <div className="workx-end">
        <p>{words.endTitle}</p>
        <a className="workx-end-cta" href={`mailto:${profile.email}`}>{words.endCta}<ArrowUpRight size={16} aria-hidden="true" /></a>
      </div>
    </section>
  );
}
