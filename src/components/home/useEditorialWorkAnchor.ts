"use client";

import { useEffect } from "react";

export function useEditorialWorkAnchor(enabled: boolean) {
  useEffect(() => {
    if (!enabled) return;
    let frame = 0;

    const focusProof = (smooth: boolean) => {
      cancelAnimationFrame(frame);
      if (!location.hash.startsWith("#work-")) return;
      frame = requestAnimationFrame(() => {
        const anchor = document.getElementById(location.hash.slice(1));
        if (!anchor?.closest("#projects, #skills") || anchor.closest("[hidden]")) return;
        const target = anchor.querySelector<HTMLElement>("[data-skill-card]") ?? anchor;

        const top = target.getBoundingClientRect().top;
        const padding = parseFloat(getComputedStyle(document.documentElement).scrollPaddingBlockStart) || 0;
        if (top < padding - 1 || top >= window.innerHeight - 32) {
          const noMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
          target.scrollIntoView({ block: "start", behavior: smooth && !noMotion ? "smooth" : "instant" });
        }
        target.focus({ preventScroll: true });
      });
    };

    const onHash = () => focusProof(true);
    focusProof(false);
    window.addEventListener("hashchange", onHash);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("hashchange", onHash);
    };
  }, [enabled]);
}
