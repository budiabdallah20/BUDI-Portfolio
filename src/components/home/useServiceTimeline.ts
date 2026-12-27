"use client";

import { useEffect, type RefObject } from "react";

export function useServiceTimeline(section: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const lists = [...(section.current?.querySelectorAll<HTMLOListElement>("[data-step-timeline]") ?? [])]
      .map(list => ({ list, items: [...list.querySelectorAll<HTMLElement>(":scope > li")] }));
    const wide = matchMedia("(min-width: 901px)");
    let frame = 0;

    function update() {
      frame = 0;
      for (const { list, items } of lists) {
        if (!items.length) continue;
        const bounds = list.getBoundingClientRect();
        const readingLine = innerHeight * .66;
        const progress = Math.min(1, Math.max(0, (readingLine - bounds.top) / Math.max(bounds.height * .82, 1)));
        list.style.setProperty("--timeline-fill", String(progress));
        const engaged = list.querySelector(":scope > li:focus-within") ?? list.querySelector(":scope > li:hover");
        const reached = wide.matches ? Math.min(items.length - 1, Math.floor(progress * items.length)) :
          items.findLastIndex(item => item.getBoundingClientRect().top <= readingLine);
        const current = engaged ?? items[reached];
        items.forEach((item, index) => {
          item.toggleAttribute("data-step-active", item === current);
          item.toggleAttribute("data-step-passed", reached >= 0 && index <= reached);
        });
      }
    }

    function schedule() {
      if (!frame) frame = requestAnimationFrame(update);
    }

    for (const { list } of lists) {
      list.addEventListener("focusin", schedule);
      list.addEventListener("focusout", schedule);
      list.addEventListener("pointerover", schedule);
      list.addEventListener("pointerleave", schedule);
    }
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    schedule();
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      for (const { list } of lists) {
        list.removeEventListener("focusin", schedule);
        list.removeEventListener("focusout", schedule);
        list.removeEventListener("pointerover", schedule);
        list.removeEventListener("pointerleave", schedule);
      }
    };
  }, [section]);
}
