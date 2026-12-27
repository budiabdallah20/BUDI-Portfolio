"use client";

import { useEffect, useRef } from "react";

const minimumVisibleTime = 1050;
const readinessLimit = 1550;
const completionDuration = 210;
const completionHold = 120;
const revealDuration = 500;

export function useCinematicPreloader(onComplete: (animateEntrance: boolean) => void) {
  const overlay = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const curtain = overlay.current;
    if (!curtain) return;

    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const navigation = performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming | undefined;
    if (motion.matches || navigation?.type === "back_forward" ||
        document.activeElement !== document.body) {
      onComplete(false);
      return;
    }

    const meter = curtain.querySelector("[role='progressbar']");
    const number = curtain.querySelector("[data-intro-value]");
    let frame = 0;
    let exitTimer = 0;
    let finished = false;
    let ready = false;
    let progress = 0;
    let displayedAt = 0;
    let completionStart: number | undefined;
    const started = performance.now();
    const firstPaint = performance.getEntriesByName("first-contentful-paint", "paint")[0];
    // The server-rendered curtain is already visible while React loads.
    // Count up to 350 ms of that time toward the opening, while leaving
    // at least 700 ms for the interactive counter.
    const elapsedBeforeHydration = firstPaint ? Math.min(350, Math.max(0, started - firstPaint.startTime)) : 0;
    const openingTime = minimumVisibleTime - elapsedBeforeHydration;
    curtain.dataset.active = "";
    curtain.dataset.phase = "waiting";

    function complete(animate: boolean) {
      if (finished) return;
      finished = true;
      cancelAnimationFrame(frame);
      clearTimeout(exitTimer);
      onComplete(animate);
    }

    function tick(now: number) {
      if (finished || !curtain) return;
      const elapsed = Math.max(0, now - started);
      if (completionStart === undefined && ((ready && elapsed >= openingTime) || elapsed >= readinessLimit - elapsedBeforeHydration)) {
        completionStart = now;
      }
      const openingRatio = Math.min(1, elapsed / openingTime);
      const completionRatio = completionStart === undefined ? 0 : Math.min(1, (now - completionStart) / completionDuration);
      const next = completionStart === undefined
        ? Math.floor(92 * (1 - (1 - openingRatio) ** 1.4))
        : Math.floor(92 + 8 * (1 - (1 - completionRatio) ** 2));

      if (next !== progress && (now - displayedAt >= 42 || next === 100)) {
        displayedAt = now;
        progress = next;
        meter?.setAttribute("aria-valuenow", String(progress));
        if (number) number.textContent = String(progress);
      }
      if (completionStart !== undefined && now >= completionStart + completionDuration + completionHold) {
        curtain.dataset.phase = "exiting";
        exitTimer = window.setTimeout(() => complete(true), revealDuration);
        return;
      }
      frame = requestAnimationFrame(tick);
    }

    const portrait = document.querySelector<HTMLImageElement>("[data-rebirth-portrait]");
    void Promise.allSettled([
      portrait?.decode(),
      document.fonts.load('400 1em "Rebirth Anton"'),
    ]).then(() => { ready = true; });
    frame = requestAnimationFrame(tick);

    const interrupt = () => complete(false);
    const onKey = (event: KeyboardEvent) => { if (event.key === "Tab" || event.key === "Escape") interrupt(); };
    const onMotion = () => { if (motion.matches) interrupt(); };
    const onPageShow = (event: PageTransitionEvent) => { if (event.persisted) interrupt(); };
    motion.addEventListener("change", onMotion);
    window.addEventListener("pageshow", onPageShow);
    window.addEventListener("hashchange", interrupt);
    document.addEventListener("keydown", onKey);
    document.addEventListener("focusin", interrupt);
    document.addEventListener("pointerdown", interrupt, { passive: true });

    return () => {
      finished = true;
      cancelAnimationFrame(frame);
      clearTimeout(exitTimer);
      motion.removeEventListener("change", onMotion);
      window.removeEventListener("pageshow", onPageShow);
      window.removeEventListener("hashchange", interrupt);
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("focusin", interrupt);
      document.removeEventListener("pointerdown", interrupt);
    };
  }, [onComplete]);

  return overlay;
}
