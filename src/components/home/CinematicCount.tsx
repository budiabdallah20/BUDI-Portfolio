"use client";

import { useEffect, useRef } from "react";
import { useLanguage } from "@/components/providers/LanguageProvider";

export default function CinematicCount({ value, entered = true, onView = false }: {
  value: number | null; entered?: boolean; onView?: boolean;
}) {
  const { lang } = useLanguage();
  const visual = useRef<HTMLSpanElement>(null);
  const lastValue = useRef<number | null>(null);
  const format = new Intl.NumberFormat(lang, { minimumIntegerDigits: 2 });
  const final = value === null ? "—" : format.format(value);

  useEffect(() => {
    const node = visual.current;
    if (!node || !entered || value === null || value === 0 || lastValue.current === value) return;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    if (motion.matches || document.hidden) return;
    const number = new Intl.NumberFormat(lang, { minimumIntegerDigits: 2 });
    let frame = 0;
    let observer: IntersectionObserver | undefined;
    let running = false;
    const finish = () => {
      cancelAnimationFrame(frame);
      if (running) lastValue.current = value;
      running = false;
      node.textContent = final;
    };
    const start = () => {
      if (running || motion.matches || document.hidden) return;
      running = true;
      const from = performance.now() + (onView ? 100 : 650);
      node.textContent = number.format(0);
      const draw = (time: number) => {
        const t = Math.max(0, Math.min(1, (time - from) / 950));
        node.textContent = number.format(Math.floor(value * (1 - (1 - t) ** 2)));
        if (t < 1) frame = requestAnimationFrame(draw);
        else finish();
      };
      frame = requestAnimationFrame(draw);
    };
    if (typeof IntersectionObserver !== "undefined") {
      observer = new IntersectionObserver(([entry]) => {
        if (entry.isIntersecting && lastValue.current !== value) start();
        else if (!entry.isIntersecting && running) finish();
      }, { threshold: .15 });
      observer.observe(node);
    } else start();

    const onVisibility = () => { if (document.hidden) finish(); };
    motion.addEventListener("change", finish);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      const played = lastValue.current;
      finish();
      lastValue.current = played;
      observer?.disconnect();
      motion.removeEventListener("change", finish);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [entered, final, lang, onView, value]);

  return <>
    <span className="sr-only">{value === null ? lang === "fr" ? "Indisponible" : "Unavailable" : value}</span>
    <span ref={visual} aria-hidden="true">{final}</span>
  </>;
}
