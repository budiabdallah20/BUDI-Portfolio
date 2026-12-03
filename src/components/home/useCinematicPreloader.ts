"use client";

import { useLayoutEffect, useRef } from "react";
import { lockBodyScroll } from "@/hooks/useBodyScrollLock";
import { getLenis } from "@/lib/smooth-scroll";

export type PreloaderPhase = "idle" | "counting" | "holding" | "exiting" | "complete";

const countDuration = 2600;
const holdDuration = 350;
const fadeDuration = 250;
const wipeDuration = 650;
const readinessDeadline = 3650;
const releaseDeadline = 4950;

const documents = new WeakMap<Document, { owner: symbol; complete: boolean }>();

export function useCinematicPreloader(onComplete: (animateEntrance: boolean) => void) {
  const overlay = useRef<HTMLDivElement>(null);
  const counter = useRef<HTMLSpanElement>(null);

  useLayoutEffect(() => {
    const overlayNode = overlay.current;
    const counterNode = counter.current;
    if (!overlayNode || !counterNode) return;
    const node = overlayNode;
    const label = counterNode;
    const portrait = node.parentElement?.querySelector<HTMLImageElement>(".cinema-portrait-image");

    const owner = Symbol();
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const navigation = performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming | undefined;
    const phase = (value: PreloaderPhase) => { node.dataset.phase = value; };
    const firstPage = navigation?.name ? new URL(navigation.name).pathname.replace(/\/$/, "") : "";
    const current = location.pathname.replace(/\/$/, "");
    // A timed-out CSS curtain has already exposed the page before hydration.
    const expired = getComputedStyle(node).visibility === "hidden";
    // The initial root redirect is allowed. A later client route to this scene is not a new document.
    if (expired || documents.get(document)?.complete || motion.matches || navigation?.type === "back_forward" ||
      (firstPage && current !== firstPage)) {
      documents.set(document, { owner, complete: true });
      phase("complete");
      onComplete(false);
      return;
    }

    documents.set(document, { owner, complete: false });
    const unlockBody = lockBodyScroll();
    const lenis = getLenis();
    const resumeLenis = lenis && !lenis.isStopped;
    if (resumeLenis) lenis.stop();
    const content = Array.from(node.parentElement?.querySelectorAll<HTMLElement>(
      ":scope > [data-cinematic-page-content], :scope > footer",
    ) ?? []).map(element => ({ element, inert: element.inert }));
    for (const { element } of content) element.inert = true;

    let frame = 0;
    const timers: number[] = [];
    let released = false;
    let finished = false;
    let last = 0;
    const start = performance.now();
    label.textContent = "0";
    delete node.dataset.leaving;
    delete node.dataset.wipe;
    node.dataset.active = "";
    phase("counting");

    function cleanup() {
      if (released) return;
      released = true;
      cancelAnimationFrame(frame);
      for (const timer of timers) clearTimeout(timer);
      motion.removeEventListener("change", onMotion);
      window.removeEventListener("pagehide", finish);
      window.removeEventListener("pageshow", onShow);
      for (const { element, inert } of content) element.inert = inert;
      unlockBody();
      if (resumeLenis) lenis.start();
    }

    function finish() {
      if (finished) return;
      finished = true;
      documents.set(document, { owner, complete: true });
      phase("complete");
      cleanup();
      onComplete(true);
    }

    function onMotion() { if (motion.matches) finish(); }
    function onShow(event: PageTransitionEvent) { if (event.persisted) finish(); }

    function draw(now: number) {
      const elapsed = now - start;
      const ready = !portrait || portrait.complete || elapsed >= readinessDeadline;
      const value = Math.min(ready ? 100 : 99, Math.floor(elapsed / countDuration * 100));
      if (value !== last) {
        label.textContent = String(value);
        last = value;
      }
      if (value < 100) {
        frame = requestAnimationFrame(draw);
        return;
      }
      phase("holding");
      timers.push(window.setTimeout(() => { node.dataset.leaving = ""; }, holdDuration));
      timers.push(window.setTimeout(() => {
        phase("exiting");
        node.dataset.wipe = "";
        timers.push(window.setTimeout(finish, wipeDuration));
      }, holdDuration + fadeDuration));
    }

    timers.push(window.setTimeout(finish, releaseDeadline));
    frame = requestAnimationFrame(draw);
    motion.addEventListener("change", onMotion);
    window.addEventListener("pagehide", finish);
    window.addEventListener("pageshow", onShow);
    return () => {
      cleanup();
      // Strict Mode immediately starts a new owner. A true departure consumes this document's intro.
      queueMicrotask(() => {
        if (documents.get(document)?.owner === owner) documents.set(document, { owner, complete: true });
      });
    };
  }, [onComplete]);

  return { overlay, counter };
}
