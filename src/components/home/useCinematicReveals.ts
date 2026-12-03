"use client";

import { useEffect, type RefObject } from "react";

export function useCinematicReveals(section: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const root = section.current;
    if (!root || typeof IntersectionObserver === "undefined") return;
    const motion = matchMedia("(prefers-reduced-motion: no-preference)");
    const targets = root.querySelectorAll<HTMLElement>("[data-cinema-reveal]");
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        observer.unobserve(entry.target);
        if (motion.matches && !document.hidden) entry.target.setAttribute("data-in-view", "");
      }
    }, { threshold: 0, rootMargin: "0px 0px -20px 0px" });
    targets.forEach(target => observer.observe(target));
    return () => {
      observer.disconnect();
      targets.forEach(target => target.removeAttribute("data-in-view"));
    };
  }, [section]);
}
