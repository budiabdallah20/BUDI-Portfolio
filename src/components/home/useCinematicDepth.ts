"use client";

import { useEffect, type RefObject } from "react";

export function useCinematicDepth<T extends HTMLElement>(region: RefObject<T | null>, target: RefObject<HTMLElement | null>, radius: number) {
  useEffect(() => {
    const source = region.current;
    const surface = target.current;
    if (!source || !surface) return;
    const media = matchMedia("(min-width: 1024px) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)");
    let frame = 0;
    const reset = () => {
      cancelAnimationFrame(frame);
      surface.style.removeProperty("--depth-x");
      surface.style.removeProperty("--depth-y");
    };
    const move = (event: PointerEvent) => {
      if (!media.matches || document.hidden || event.pointerType !== "mouse") return;
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const bounds = source.getBoundingClientRect();
        const x = Math.max(-1, Math.min(1, (event.clientX - bounds.left) / bounds.width * 2 - 1));
        const y = Math.max(-1, Math.min(1, (event.clientY - bounds.top) / bounds.height * 2 - 1));
        surface.style.setProperty("--depth-x", `${x * radius}px`);
        surface.style.setProperty("--depth-y", `${y * radius * .625}px`);
      });
    };
    source.addEventListener("pointermove", move, { passive: true });
    source.addEventListener("pointerleave", reset);
    media.addEventListener("change", reset);
    document.addEventListener("visibilitychange", reset);
    return () => {
      reset();
      source.removeEventListener("pointermove", move);
      source.removeEventListener("pointerleave", reset);
      media.removeEventListener("change", reset);
      document.removeEventListener("visibilitychange", reset);
    };
  }, [region, target, radius]);
}
