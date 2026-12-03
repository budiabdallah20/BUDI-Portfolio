"use client";

import { useEffect, useState, type RefObject } from "react";

const initialChapter = { anchor: "#home", floating: false };

export function useEditorialChapters(
  pageRef: RefObject<HTMLDivElement | null>,
  headerRef: RefObject<HTMLElement | null>,
  chapterKey: string,
  ready: boolean,
) {
  const [navigation, setNavigation] = useState(initialChapter);

  useEffect(() => {
    const page = pageRef.current;
    const header = headerRef.current;
    if (!ready || !page || !header) return;

    const chapters = chapterKey.split("|").flatMap(id => {
      const section = document.getElementById(id);
      if (!section || !page.contains(section)) return [];
      const needsTabIndex = !section.hasAttribute("tabindex");
      if (needsTabIndex) section.tabIndex = -1;
      return [{ section, needsTabIndex, start: 0 }];
    });
    if (!chapters.length) return;

    const scroller = document.documentElement;
    let maxScroll = 0;
    let frame = 0;
    let layoutDirty = true;
    let previous: typeof initialChapter | undefined;

    const update = () => {
      frame = 0;
      const y = window.scrollY;
      if (layoutDirty) {
        layoutDirty = false;
        maxScroll = Math.max(0, scroller.scrollHeight - scroller.clientHeight);
        const padding = parseFloat(getComputedStyle(scroller).scrollPaddingBlockStart) || 0;
        const readingLine = Math.max(header.offsetHeight, padding) + 8;
        for (const [index, chapter] of chapters.entries()) {
          chapter.start = index === 0 ? 0 : chapter.section.getBoundingClientRect().top + y - readingLine;
        }
      }

      let current = chapters[0].section;
      if (maxScroll > 0 && y > 0) {
        for (const chapter of chapters) {
          if (y + 1 < chapter.start) break;
          current = chapter.section;
        }
        if (y + 1 >= maxScroll) current = chapters[chapters.length - 1].section;
      }
      const anchor = "#" + current.id;
      const floating = previous?.floating ? y > 54 : y >= 90;
      if (previous?.anchor === anchor && previous.floating === floating) return;
      previous = { anchor, floating };
      setNavigation(previous);
    };

    function schedule() {
      if (!frame) frame = requestAnimationFrame(update);
    }

    function remeasure() {
      layoutDirty = true;
      schedule();
    }

    const layout = new ResizeObserver(remeasure);
    layout.observe(page);
    layout.observe(header);
    chapters.forEach(({ section }) => layout.observe(section));

    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("hashchange", schedule);
    window.addEventListener("resize", remeasure);
    window.addEventListener("pageshow", remeasure);
    schedule();
    return () => {
      cancelAnimationFrame(frame);
      layout.disconnect();
      chapters.forEach(({ section, needsTabIndex }) => {
        if (needsTabIndex) section.removeAttribute("tabindex");
      });
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("hashchange", schedule);
      window.removeEventListener("resize", remeasure);
      window.removeEventListener("pageshow", remeasure);
    };
  }, [chapterKey, headerRef, pageRef, ready]);

  return navigation;
}
