"use client";

import { useEffect, type RefObject } from "react";
import gsap from "gsap";
import { magneticElements, observeFinePointer, spotlightSurface } from "./motion-primitives";

export function useEditorialHero(ref: RefObject<HTMLElement | null>, ready: boolean) {
  useEffect(() => {
    const root = ref.current;
    if (!root || !ready) return;

    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference)", () => {
      const q = gsap.utils.selector(root);
      let played = false;
      const timeline = gsap.timeline({ paused: true, defaults: { duration: .48, ease: "power3.out", immediateRender: true } });
      timeline
        .from(q(".editorial-dateline > *"), { y: 9, opacity: 0, stagger: .06 }, .08)
        .from(q(".editorial-intro"), { y: 14, opacity: 0 }, .22)
        .from(q(".editorial-kinetic"), { yPercent: 70, opacity: 0, stagger: .11, duration: .61 }, .36)
        .from(q(".editorial-role-letter"), { opacity: .48, stagger: .018, duration: .42 }, .43)
        .from(q(".editorial-portrait"), { y: 20, opacity: 0, duration: .68 }, .62)
        .from(q(".editorial-chip"), { y: 8, opacity: 0, stagger: .05 }, .81)
        .from(q(".editorial-socials > a, .editorial-stats > div"), { y: 12, opacity: 0, stagger: .045 }, .94)
        .from(q(".editorial-cta"), { y: 12, opacity: 0 }, 1.15)
        .from(q(".editorial-tech"), { y: 10, opacity: 0 }, 1.35);

      const counts = root.querySelectorAll<HTMLElement>("[data-editorial-count]");
      const finishCount = (node: HTMLElement) => {
        if (node.dataset.editorialCount) node.textContent = node.dataset.editorialCount;
      };
      const started = new WeakSet<HTMLElement>();
      let statsVisible = false;
      let statsCue = false;
      const animateCounts = () => {
        if (!statsCue || !statsVisible) return;
        counts.forEach(node => {
          if (started.has(node)) return;
          started.add(node);
          gsap.fromTo(node, { textContent: 0 }, { textContent: Number(node.dataset.editorialCount), duration: .72, snap: { textContent: 1 }, ease: "power2.out" });
        });
      };
      timeline.call(() => { statsCue = true; animateCounts(); }, [], 1.04);
      const observer = new IntersectionObserver(entries => {
        for (const entry of entries) {
          if (entry.target === root && entry.isIntersecting && !played) {
            played = true;
            timeline.play();
            observer.unobserve(root);
          } else if (entry.target !== root && entry.isIntersecting) {
            statsVisible = true;
            animateCounts();
            observer.unobserve(entry.target);
          }
        }
      }, { threshold: .12 });
      observer.observe(root);
      const stats = root.querySelector(".editorial-stats");
      if (stats) observer.observe(stats);

      const cover = root.querySelector<HTMLElement>(".editorial-cover");
      const heading = root.querySelector<HTMLElement>(".editorial-cover h1");
      const portrait = root.querySelector<HTMLElement>(".editorial-portrait-plane");
      const photo = portrait?.querySelector("img");
      const chip = root.querySelector<HTMLElement>(".editorial-chip-drift");
      const orbit = root.querySelector<HTMLElement>(".editorial-portrait-orbit i:first-child");
      const light = root.querySelector<HTMLElement>(".editorial-portrait-light");
      const fine = matchMedia("(pointer: fine) and (hover: hover)");
      const titleX = heading && gsap.quickTo(heading, "x", { duration: .48 });
      const spring = { duration:.7, ease:"back.out(1.13)" };
      if (portrait) gsap.set(portrait,{transformPerspective:1050});
      const portraitX = portrait && gsap.quickTo(portrait, "x", spring);
      const portraitY = portrait && gsap.quickTo(portrait, "y", spring);
      const pitch = portrait && gsap.quickTo(portrait, "rotationX", spring);
      const yaw = portrait && gsap.quickTo(portrait, "rotationY", spring);
      const chipX = chip && gsap.quickTo(chip, "x", { duration: .47 });
      const orbitY = orbit && gsap.quickTo(orbit, "y", { duration: .7 });
      const moveLight = light && spotlightSurface(light, 18, 10);
      const idle = photo && gsap.to(photo,{y:-4,duration:3.8,yoyo:true,repeat:-1,ease:"sine.inOut",paused:true});
      const visibility = new IntersectionObserver(([entry]) => {
        if(entry.isIntersecting && fine.matches) idle?.resume();
        else idle?.pause();
      },{threshold:.2});
      if(cover) visibility.observe(cover);
      const disconnectCover = cover && observeFinePointer(cover, event => {
        const bounds = cover.getBoundingClientRect();
        const unit = (v: number) => gsap.utils.clamp(-1, 1, v);
        const x = unit((event.clientX - bounds.left) / bounds.width * 2 - 1);
        const y = unit((event.clientY - bounds.top) / bounds.height * 2 - 1);
        titleX?.(-x * 4);
        portraitX?.(x * 11);
        portraitY?.(y * 8);
        pitch?.(-y * 2.3);
        yaw?.(x * 2.4);
        chipX?.(x * 6);
        orbitY?.(y * 6);
        moveLight?.(x, y);
      }, () => {
        titleX?.(0);
        portraitX?.(0);
        portraitY?.(0);
        pitch?.(0);
        yaw?.(0);
        chipX?.(0);
        orbitY?.(0);
        moveLight?.(0, 0);
      });
      const actions = root.querySelector<HTMLElement>(".editorial-hero-footer");
      const disconnectMagnets = actions && magneticElements(
        actions, ".editorial-socials a, .editorial-resume", ".editorial-social-body, .editorial-magnet-body",
      );
      return () => {
        observer.disconnect();
        visibility.disconnect();
        idle?.kill();
        timeline.kill();
        gsap.killTweensOf(Array.from(counts));
        counts.forEach(finishCount);
        disconnectCover?.();
        disconnectMagnets?.();
      };
    });
    return () => media.revert();
  }, [ready, ref]);
}

export function useEditorialWorkAnchor(enabled: boolean) {
  useEffect(() => {
    if (!enabled) return;
    let frame = 0;
    let previous: HTMLElement | null = null;

    const focusProof = (smooth: boolean) => {
      cancelAnimationFrame(frame);
      previous?.removeAttribute("data-atelier-target");
      previous = null;
      if (!location.hash.startsWith("#work-")) return;
      frame = requestAnimationFrame(() => {
        const target = document.getElementById(location.hash.slice(1));
        if (!target?.closest("#projects, #skills")) return;
        target.setAttribute("data-atelier-target", "");
        previous = target;
        const top = target.getBoundingClientRect().top;
        if (top < 72 || top >= window.innerHeight - 32) {
          const noMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
          window.scrollTo({ top: window.scrollY + top - 96, behavior: smooth && !noMotion ? "smooth" : "instant" });
        }
        target.focus({ preventScroll: true });
      });
    };

    const onHash = () => focusProof(true);
    focusProof(false);
    window.addEventListener("hashchange", onHash);
    return () => {
      cancelAnimationFrame(frame);
      previous?.removeAttribute("data-atelier-target");
      window.removeEventListener("hashchange", onHash);
    };
  }, [enabled]);
}
