"use client";

import { useState } from "react";
import { X } from "lucide-react";
import { useCinematicDialog } from "@/components/home/useCinematicDialog";
import { ProjectVisual } from "./ProjectVisual";

export default function CaseGallery({ images, title, fr }: { images: string[]; title: string; fr: boolean }) {
  const [active, setActive] = useState(0);
  const viewer = useCinematicDialog();
  const label = fr ? "Galerie du projet" : "Project gallery";
  const preview = (index: number) => `${title} · ${fr ? "Vue" : "View"} ${index + 1}`;
  const step = (direction: number) => setActive(index => (index + direction + images.length) % images.length);
  return <section id="gallery" aria-labelledby="case-gallery-heading">
    <h2 id="case-gallery-heading">{label}</h2>
    <div className="case-media-grid">
      {images.map((src, index) => <button key={src} type="button" aria-haspopup="dialog" aria-label={preview(index)}
        onClick={event => { setActive(index); viewer.show(event.currentTarget); }}>
        <ProjectVisual source={src} title={title} caption={preview(index)} />
        <span>{preview(index)}</span>
      </button>)}
    </div>
    <dialog className="cinema-dialog case-media-dialog" aria-labelledby="case-viewer-label" ref={viewer.dialog} data-lenis-prevent
      onClose={viewer.restore} onPointerDown={viewer.backdropStart} onClick={viewer.backdropClick}
      onKeyDown={event => {
        if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
        event.preventDefault();
        step(event.key === "ArrowRight" ? 1 : -1);
      }}>
      <div className="cinema-dialog-inner">
        <div className="cinema-dialog-bar"><h3 id="case-viewer-label">{label}</h3>
          <button type="button" data-dialog-focus aria-label={fr ? "Fermer la galerie" : "Close gallery"} onClick={() => viewer.close()}><X size={21} aria-hidden="true" /></button>
        </div>
        <ProjectVisual key={active} source={images[active]} title={title} caption={preview(active)} eager wide />
        <div className="case-viewer-actions">
          <button type="button" aria-label={fr ? "Vue précédente" : "Previous image"} onClick={() => step(-1)}>{fr ? "Précédente" : "Previous"}</button>
          <span role="status">{preview(active)} / {images.length}</span>
          <button type="button" aria-label={fr ? "Vue suivante" : "Next image"} onClick={() => step(1)}>{fr ? "Suivante" : "Next"}</button>
        </div>
      </div>
    </dialog>
  </section>;
}
