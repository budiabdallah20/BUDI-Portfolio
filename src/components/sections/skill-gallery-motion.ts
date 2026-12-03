"use client";

import { useEffect, type RefObject } from "react";
import gsap from "gsap";
import { observeFinePointer } from "@/components/home/motion-primitives";

export function useSkillGalleryMotion(grid: RefObject<HTMLDivElement | null>, cardKey: string) {
  useEffect(() => {
    const region = grid.current;
    if (!region) return;
    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference)", context => {
      const seen = new WeakSet<Element>();
      const observer = new IntersectionObserver(entries => {
        const revealed = entries.filter(({ isIntersecting, target }) => isIntersecting && !seen.has(target));
        for (const { target } of revealed) {
          seen.add(target);
          observer.unobserve(target);
        }
        if (revealed.length) context.add(() => {
          gsap.fromTo(revealed.map(({ target }) => target), { opacity: .58, y: 13 }, {
            opacity: 1, y: 0, duration: .46, stagger: { amount: .25 }, ease: "power2.out", clearProps: "opacity,transform",
          });
        });
      }, { threshold: .12 });
      region.querySelectorAll("[data-skill-card]").forEach(card => observer.observe(card));

      let active: HTMLElement | null = null;
      const clear = () => {
        active?.removeAttribute("data-lit");
        for (const property of ["--skill-x", "--skill-y", "--skill-rotate-x", "--skill-rotate-y", "--skill-shift-x", "--skill-shift-y"]) {
          active?.style.removeProperty(property);
        }
        active = null;
      };
      const release = observeFinePointer(region, event => {
        const card = event.target instanceof Element ? event.target.closest<HTMLElement>("[data-skill-card]") : null;
        if (!card || !region.contains(card)) { clear(); return; }
        const bounds = card.getBoundingClientRect();
        if (!bounds.width || !bounds.height) { clear(); return; }
        if (card !== active) {
          clear();
          active = card;
          active.setAttribute("data-lit", "");
        }
        const x = gsap.utils.clamp(0, 1, (event.clientX - bounds.left) / bounds.width);
        const y = gsap.utils.clamp(0, 1, (event.clientY - bounds.top) / bounds.height);
        card.style.setProperty("--skill-x", `${x * 100}%`);
        card.style.setProperty("--skill-y", `${y * 100}%`);
        card.style.setProperty("--skill-rotate-x", `${(.5 - y) * 7}deg`);
        card.style.setProperty("--skill-rotate-y", `${(x - .5) * 7}deg`);
        card.style.setProperty("--skill-shift-x", `${(x - .5) * 11}px`);
        card.style.setProperty("--skill-shift-y", `${(y - .5) * 10 - 2}px`);
      }, clear);
      region.addEventListener("focusin", clear);
      return () => {
        observer.disconnect();
        release();
        clear();
        region.removeEventListener("focusin", clear);
      };
    });
    return () => media.revert();
  }, [grid, cardKey]);
}
