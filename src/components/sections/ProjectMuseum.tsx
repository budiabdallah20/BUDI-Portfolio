"use client";

import { Component, useCallback, useEffect, useState, type ReactNode } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Box, X } from "lucide-react";
import { Dialog } from "radix-ui";
import { projectSlug } from "@/data/showcase-projects";
import type { Lang } from "@/i18n/dictionaries";
import { projectMedia, ProjectLinks, type Project } from "./ProjectPresentation";

const Scene = dynamic(() => import("./ProjectMuseumScene"), { ssr: false });

class SceneBoundary extends Component<{ fallback: ReactNode; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() { return this.state.failed ? this.props.fallback : this.props.children; }
}

function MuseumTour({ images, projects, lang }: { images: string[]; projects: Project[]; lang: Lang }) {
  const fr = lang === "fr";
  const [current, setCurrent] = useState(0);
  const [fallback, setFallback] = useState(false);
  const selected = Math.min(current, projects.length - 1);
  const project = projects[selected];
  const useFallback = useCallback(() => setFallback(true), []);
  const preview = <div className="noir-tour-fallback">
    <p role="status">{fr ? "Mode 2D" : "2D preview"}</p>
    <div className="noir-tour-still">
      <Image src={images[selected]} alt={project.title} fill sizes="(max-width: 1100px) 88vw, 980px" loading="eager" />
    </div>
  </div>;
  return <>
    <div className="noir-tour-screen" aria-label={project.title}>
      {fallback ? preview : <SceneBoundary fallback={preview}>
        <Scene images={images} selected={selected} onUnavailable={useFallback} fallback={preview} />
      </SceneBoundary>}
    </div>
    <div className="noir-tour-navigation">
      <button type="button" disabled={!selected} onClick={() => setCurrent(selected - 1)}><ArrowLeft aria-hidden="true" />{fr ? "Précédent" : "Previous"}</button>
      <label><span className="sr-only">{fr ? "Parcourir les projets" : "Tour projects"}</span>
        <input type="range" min={0} max={projects.length - 1} value={selected} aria-valuetext={project.title} onChange={event => setCurrent(Number(event.target.value))} />
      </label>
      <button type="button" disabled={selected === projects.length - 1} onClick={() => setCurrent(selected + 1)}>{fr ? "Suivant" : "Next"}<ArrowRight aria-hidden="true" /></button>
    </div>
    <div className="noir-tour-caption">
      <div><h3 aria-live="polite">{project.title}</h3><p>{project.summary}</p></div>
      <div className="noir-tour-links">
        <Link href={`/${lang}/projects/${encodeURIComponent(projectSlug(project))}`}>{fr ? "Étude de cas" : "Open case study"}</Link>
        <ProjectLinks project={project} lang={lang} />
      </div>
    </div>
  </>;
}

export default function ProjectMuseum({ projects, lang }: { projects: Project[]; lang: Lang }) {
  const [available, setAvailable] = useState(false);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const query = matchMedia("(hover: hover) and (pointer: fine) and (min-width: 900px) and (prefers-reduced-motion: no-preference)");
    const update = () => {
      const memory = (navigator as Navigator & { deviceMemory?: number }).deviceMemory;
      const supported = query.matches && (memory === undefined || memory >= 4);
      setAvailable(supported);
      if (!supported) setOpen(false);
    };
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);
  const exhibits = projects.flatMap(project => {
    const image = projectMedia(project);
    return image && /^\/(?!\/).+\.(?:webp|avif|jpe?g|png)$/i.test(image) ? [{ project, image }] : [];
  }).slice(0, 5);
  if (!available || exhibits.length < 2) return null;
  const fr = lang === "fr";
  return <Dialog.Root open={open} onOpenChange={setOpen}>
    <Dialog.Trigger className="noir-tour-launch"><Box size={17} aria-hidden="true" />{fr ? "Explorer en 3D" : "Explore in 3D"}</Dialog.Trigger>
    <Dialog.Portal>
      <Dialog.Overlay className="noir-tour-overlay" />
      <Dialog.Content className="noir-tour-dialog">
        <header>
          <div>
            <Dialog.Title>{fr ? "Galerie des projets" : "Project museum"}</Dialog.Title>
            <Dialog.Description>{fr ? "Déplacez le curseur ou choisissez un projet." : "Use the slider or the arrow buttons to visit each exhibit."}</Dialog.Description>
          </div>
          <Dialog.Close className="noir-tour-close"><X size={17} aria-hidden="true" />{fr ? "Quitter la 3D" : "Exit 3D"}</Dialog.Close>
        </header>
        {open && <MuseumTour projects={exhibits.map(item => item.project)} images={exhibits.map(item => item.image)} lang={lang} />}
      </Dialog.Content>
    </Dialog.Portal>
  </Dialog.Root>;
}
