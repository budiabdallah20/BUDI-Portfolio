"use client";

import { useEffect, useState, type RefObject } from "react";

const initialChapter = { anchor: "#home", floating: false };

export function useEditorialChapters(
  pageRef: RefObject<HTMLDivElement | null>,
  headerRef: RefObject<HTMLElement | null>,
  spineRef: RefObject<HTMLDivElement | null>,
  chapterKey: string,
  ready: boolean,
) {
  const [navigation, setNavigation] = useState(initialChapter);

  useEffect(() => {
    const page = pageRef.current;
    const header = headerRef.current;
    const spine = spineRef.current;
    const fill = spine?.querySelector<HTMLElement>(".editorial-spine-fill");
    if (!ready || !page || !header || !spine || !fill) return;

    const scroller = document.documentElement;
    const railMotion = matchMedia("(min-width: 1200px) and (min-height: 460px) and (prefers-reduced-motion: no-preference)");
    const chapters = chapterKey.split("|").flatMap(id => {
      const section = document.getElementById(id);
      const marker = spine.querySelector<HTMLElement>(`[data-chapter="${id}"]`);
      if (!section || !page.contains(section) || !marker) return [];
      // Native fragment navigation can focus the destination without adding a tab stop.
      const needsTabIndex = !section.hasAttribute("tabindex");
      if (needsTabIndex) section.tabIndex = -1;
      return [{ section, marker, needsTabIndex, start: 0 }];
    });
    if (!chapters.length) return;

    let maxScroll = 0;
    let frame = 0;
    let layoutDirty = true;
    let progress = -1;
    let navigation: typeof initialChapter | undefined;

    const update = () => {
      frame = 0;
      const y = window.scrollY;
      if (layoutDirty) {
        layoutDirty = false;
        maxScroll = Math.max(0, scroller.scrollHeight - scroller.clientHeight);
        const scrollPadding = parseFloat(getComputedStyle(scroller).scrollPaddingBlockStart) || 0;
        const readingLine = Math.max(header.offsetHeight, scrollPadding) + 8;
        for (const [index, chapter] of chapters.entries()) {
          chapter.start = index === 0 ? 0 :
            Math.max(0, Math.min(maxScroll, chapter.section.getBoundingClientRect().top + y - readingLine));
        }
        for (const { marker, start } of chapters) {
          marker.style.insetBlockStart = `${maxScroll ? start / maxScroll * 100 : 0}%`;
        }
      }

      const atEnd = maxScroll > 0 && y + 1 >= maxScroll;
      let current = chapters[0].section;
      if (maxScroll > 0 && y > 0) {
        for (const { section, start } of chapters) {
          if (y + 1 < start) break;
          current = section;
        }
        if (atEnd) current = chapters[chapters.length - 1].section;
      }
      const anchor = `#${current.id}`;
      const floating = navigation?.floating ? y > 54 : y >= 90;
      if (navigation?.anchor !== anchor || navigation.floating !== floating) {
        navigation = { anchor, floating };
        setNavigation(navigation);
      }

      const nextProgress = railMotion.matches && maxScroll > 0
        ? (atEnd ? 1 : Math.max(0, y / maxScroll))
        : 0;
      if (nextProgress !== progress) {
        progress = nextProgress;
        fill.style.transform = `scaleY(${progress})`;
      }
    };

    const schedule = () => { if (!frame) frame = requestAnimationFrame(update); };
    const remeasure = () => {
      layoutDirty = true;
      schedule();
    };
    const layout = new ResizeObserver(remeasure);
    layout.observe(page);
    layout.observe(header);
    chapters.forEach(({ section }) => layout.observe(section));

    // Unenhanced headings are already visible. Only headings entering the
    // viewport play, and no element is observed after its first entrance.
    const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
    const revealed: Element[] = [];
    const reveal = new IntersectionObserver(entries => {
      for (const { isIntersecting, target } of entries) {
        if (!isIntersecting) continue;
        reveal.unobserve(target);
        if (reducedMotion.matches) continue;
        target.setAttribute("data-revealed", "");
        revealed.push(target);
      }
    }, { threshold: 0.15 });
    page.querySelectorAll("[data-section-reveal]").forEach(node => reveal.observe(node));

    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("hashchange", schedule);
    window.addEventListener("resize", remeasure);
    window.addEventListener("pageshow", remeasure);
    railMotion.addEventListener("change", schedule);
    schedule();
    return () => {
      cancelAnimationFrame(frame);
      layout.disconnect();
      reveal.disconnect();
      revealed.forEach(node => node.removeAttribute("data-revealed"));
      chapters.forEach(({ section, marker, needsTabIndex }) => {
        if (needsTabIndex) section.removeAttribute("tabindex");
        marker.style.removeProperty("inset-block-start");
      });
      fill.style.removeProperty("transform");
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("hashchange", schedule);
      window.removeEventListener("resize", remeasure);
      window.removeEventListener("pageshow", remeasure);
      railMotion.removeEventListener("change", schedule);
    };
  }, [chapterKey, headerRef, pageRef, ready, spineRef]);

  return navigation;
}
