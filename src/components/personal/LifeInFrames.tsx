"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type PointerEvent } from "react";
import type { Lang } from "@/i18n/dictionaries";
import type { MemoryPhoto } from "@/data/life-in-frames";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import "./life-in-frames.css";

const copy = {
  en: { title: "Life in Frames.", text: "Not every memory needs a thousand words.", preview: "Private preview", play: "Play", pause: "Pause", previous: "Previous photo", next: "Next photo", close: "Close photo", view: "View photo" },
  fr: { title: "Instants en images.", text: "Certaines mémoires se passent de mots.", preview: "Aperçu privé", play: "Lire", pause: "Mettre en pause", previous: "Photo précédente", next: "Photo suivante", close: "Fermer la photo", view: "Afficher la photo" },
};

export default function LifeInFrames({ photos, lang, preview }: { photos: readonly MemoryPhoto[]; lang: Lang; preview: boolean }) {
  const text = copy[lang];
  const reduce = useReducedMotion();
  const rail = useRef<HTMLDivElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement | null>(null);
  const pointer = useRef<{ id: number; x: number; scroll: number } | null>(null);
  const dragged = useRef(false);
  const direction = useRef(1);
  const lastInput = useRef(0);
  const [playing, setPlaying] = useState(true);
  const [visible, setVisible] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [selected, setSelected] = useState<number | null>(null);

  useEffect(() => {
    const element = rail.current;
    if (!element || !("IntersectionObserver" in window)) return;
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const element = rail.current;
    if (!element || !playing || reduce || !visible || hovered || focused || selected !== null) return;
    let frame = 0;
    let limit = 0;
    let last = 0;
    function resize() {
      if (!element) return;
      limit = element.scrollWidth - element.clientWidth;
      watchVisibility();
    }
    const layout = new ResizeObserver(resize);
    layout.observe(element);
    if (element.firstElementChild) layout.observe(element.firstElementChild);
    resize();
    function tick(time: number) {
      frame = 0;
      if (!element || document.hidden || limit <= 1) return;
      if (!pointer.current && time - lastInput.current > 1800 && time - last >= 52) {
        if (element.scrollLeft >= limit - 1) direction.current = -1;
        if (element.scrollLeft <= 0) direction.current = 1;
        element.scrollLeft += direction.current;
        last = time;
      }
      frame = requestAnimationFrame(tick);
    }
    function watchVisibility() {
      cancelAnimationFrame(frame);
      frame = limit > 1 && !document.hidden ? requestAnimationFrame(tick) : 0;
    }
    watchVisibility();
    document.addEventListener("visibilitychange", watchVisibility);
    return () => {
      document.removeEventListener("visibilitychange", watchVisibility);
      cancelAnimationFrame(frame);
      layout.disconnect();
    };
  }, [playing, reduce, visible, hovered, focused, selected]);

  function step(direction: number) {
    lastInput.current = performance.now();
    const element = rail.current;
    if (element) element.scrollBy({ left: direction * Math.min(element.clientWidth * 0.75, 400), behavior: reduce ? "instant" : "smooth" });
  }

  function drag(event: PointerEvent<HTMLDivElement>) {
    const start = pointer.current;
    if (!start || start.id !== event.pointerId || (event.buttons & 1) === 0) return;
    const distance = event.clientX - start.x;
    if (!dragged.current && Math.abs(distance) < 7) return;
    dragged.current = true;
    lastInput.current = performance.now();
    event.currentTarget.setPointerCapture(event.pointerId);
    event.currentTarget.scrollLeft = start.scroll - distance;
  }

  const photo = selected === null ? null : photos[selected];

  return <section id="life-in-frames" className="life-in-frames cinema-section" tabIndex={-1} aria-labelledby="life-in-frames-title">
    <div className="cinema-section-inner">
      <div className="life-in-frames-heading">
        <div><h2 id="life-in-frames-title">{text.title}</h2><p lang="ar" dir="rtl" className="life-arabic">لحظات لا تُنسى.</p><p>{text.text}</p>{preview && <p className="life-preview">{text.preview}</p>}</div>
        <div className="life-in-frames-controls">
          <button type="button" aria-label={text.previous} onClick={() => step(-1)}>←</button>
          {!reduce && <button type="button" onClick={() => setPlaying(value => !value)}>{playing ? text.pause : text.play}</button>}
          <button type="button" aria-label={text.next} onClick={() => step(1)}>→</button>
        </div>
      </div>
      <div ref={rail} className="life-in-frames-rail" dir="ltr" tabIndex={0} role="group" aria-labelledby="life-in-frames-title"
        onMouseEnter={() => setHovered(true)} onMouseLeave={() => setHovered(false)}
        onFocus={() => setFocused(true)} onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false); }}
        onWheel={() => { lastInput.current = performance.now(); }} onTouchStart={() => { lastInput.current = performance.now(); }}
        onTouchMove={() => { lastInput.current = performance.now(); }}
        onKeyDown={event => {
          if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
          event.preventDefault(); step(event.key === "ArrowRight" ? 1 : -1);
        }}
        onPointerDown={event => {
          dragged.current = false;
          if (event.pointerType === "mouse" && event.button === 0) pointer.current = { id: event.pointerId, x: event.clientX, scroll: event.currentTarget.scrollLeft };
        }}
        onPointerMove={drag}
        onPointerLeave={() => { if (!dragged.current) pointer.current = null; }}
        onPointerUp={() => { pointer.current = null; }} onPointerCancel={() => { pointer.current = null; }} onLostPointerCapture={() => { pointer.current = null; }}
        data-lenis-prevent-horizontal>
        <div className="life-in-frames-track">
          {photos.map((item, index) => <button key={item.id} type="button" className="life-photo" aria-label={text.view + " — " + item.alt[lang]}
            style={{ aspectRatio: item.width + " / " + item.height }}
            onClick={event => {
              if (dragged.current) { dragged.current = false; return; }
              trigger.current = event.currentTarget;
              setSelected(index);
              dialog.current?.showModal();
            }}>
            <Image src={item.thumbnail} alt={item.alt[lang]} width={item.width} height={item.height} sizes="(max-width: 640px) 45vw, 240px" unoptimized={preview} draggable={false} />
          </button>)}
        </div>
      </div>
    </div>
    <dialog ref={dialog} className="life-lightbox" aria-label={text.view} onClose={() => {
      setSelected(null);
      trigger.current?.focus();
    }} onKeyDown={event => {
      if (selected === null || (event.key !== "ArrowLeft" && event.key !== "ArrowRight")) return;
      event.preventDefault();
      setSelected((selected + photos.length + (event.key === "ArrowRight" ? 1 : -1)) % photos.length);
    }}>
      <div className="life-lightbox-controls">
        <button type="button" aria-label={text.previous} onClick={() => setSelected(index => index === null ? null : (index + photos.length - 1) % photos.length)}>←</button>
        <button type="button" onClick={() => dialog.current?.close()}>{text.close}</button>
        <button type="button" aria-label={text.next} onClick={() => setSelected(index => index === null ? null : (index + 1) % photos.length)}>→</button>
      </div>
      {photo && <figure>
        <Image src={photo.full} alt={photo.alt[lang]} width={photo.width} height={photo.height} sizes="88vw" unoptimized={preview} />
        <figcaption aria-live="polite">{photo.alt[lang]} · {(selected ?? 0) + 1}/{photos.length}</figcaption>
      </figure>}
    </dialog>
  </section>;
}
