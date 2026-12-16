"use client";

import { useRef, useState } from "react";
import { X } from "lucide-react";
import { useCinematicDialog } from "@/components/home/useCinematicDialog";
import { ProjectVisual } from "./ProjectVisual";

export default function CaseGallery({ images, title, fr }: {
  images: readonly (string | { src: string; caption: string })[]; title: string; fr: boolean;
}) {
  const [active, setActive] = useState(0);
  const [open, setOpen] = useState(false);
  const viewer = useCinematicDialog();
  const label = fr ? "Galerie du projet" : "Project gallery";
  const swipe = useRef<{ x: number; y: number } | null>(null);
  const frames = images.map((image, index) => typeof image === "string"
    ? { src: image, caption: `${title} · ${fr ? "Vue" : "View"} ${index + 1}` } : image);
  const current = frames[active];
  const step = (direction: number) => setActive(index => (index + direction + images.length) % images.length);
  if (!current) return null;
  return <section id="gallery" aria-labelledby="case-gallery-heading">
    <h2 id="case-gallery-heading">{label}</h2>
    <div className="case-media-grid">
      {frames.map(({ src, caption }, index) => <button key={src} type="button" aria-haspopup="dialog" aria-label={caption}
        onClick={event => { setActive(index); setOpen(true); viewer.show(event.currentTarget); }}>
        <ProjectVisual source={src} title={title} caption={caption} />
        <span>{caption}</span>
      </button>)}
    </div>
    <dialog className="cinema-dialog case-media-dialog" aria-labelledby="case-viewer-label" ref={viewer.dialog} data-lenis-prevent
      onClose={() => { setOpen(false); viewer.restore(); }} onPointerDown={viewer.backdropStart} onClick={viewer.backdropClick}
      onKeyDown={event => {
        if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
        event.preventDefault();
        step(event.key === "ArrowRight" ? 1 : -1);
      }}>
      <div className="cinema-dialog-inner">
        <div className="cinema-dialog-bar"><h3 id="case-viewer-label">{label}</h3>
          <button type="button" data-dialog-focus aria-label={fr ? "Fermer la galerie" : "Close gallery"} onClick={() => viewer.close()}><X size={21} aria-hidden="true" /></button>
        </div>
        <div className="case-gallery-preview" onPointerDown={event => {
          if (event.pointerType === "touch") swipe.current = { x: event.clientX, y: event.clientY };
        }} onPointerCancel={() => { swipe.current = null; }} onPointerUp={event => {
          const start = swipe.current;
          swipe.current = null;
          if (!start || event.pointerType !== "touch") return;
          const dx = event.clientX - start.x;
          if (Math.abs(dx) > 44 && Math.abs(dx) > Math.abs(event.clientY - start.y)) step(dx < 0 ? 1 : -1);
        }}>
          {open && <ProjectVisual key={active} source={current.src} title={title} caption={current.caption} eager wide />}
        </div>
        <div className="case-viewer-actions">
          <button type="button" aria-label={fr ? "Vue précédente" : "Previous image"} onClick={() => step(-1)}>{fr ? "Précédente" : "Previous"}</button>
          <span role="status">{current.caption} · {active + 1} / {images.length}</span>
          <button type="button" aria-label={fr ? "Vue suivante" : "Next image"} onClick={() => step(1)}>{fr ? "Suivante" : "Next"}</button>
        </div>
      </div>
    </dialog>
  </section>;
}
