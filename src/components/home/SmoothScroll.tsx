"use client";

import { useEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { destroySmoothScroll, initSmoothScroll } from "@/lib/smooth-scroll";

/**
 * Boots Lenis once the intro curtain lifts and drives it from GSAP's ticker so
 * ScrollTrigger, every parallax beam and the sticky card deck share ONE clock.
 */
export default function SmoothScroll({ ready }: { ready: boolean }): null {
  useEffect(() => {
    if (!ready) return;
    gsap.registerPlugin(ScrollTrigger);
    const lenis = initSmoothScroll();
    if (!lenis) return;

    const onScroll = (): void => ScrollTrigger.update();
    const tick = (time: number): void => lenis.raf(time * 1000);
    const syncTicker = (): void => {
      if (document.hidden) gsap.ticker.remove(tick);
      else gsap.ticker.add(tick);
    };

    lenis.on("scroll", onScroll);
    syncTicker();
    document.addEventListener("visibilitychange", syncTicker);
    gsap.ticker.lagSmoothing(0);
    let refreshFrame = 0;
    let disposed = false;
    const scheduleRefresh = () => {
      if (disposed || refreshFrame || !ScrollTrigger.getAll().length) return;
      refreshFrame = requestAnimationFrame(() => {
        refreshFrame = 0;
        ScrollTrigger.refresh(true);
      });
    };
    const layout = new ResizeObserver(scheduleRefresh);
    layout.observe(document.body);
    void document.fonts.ready.then(scheduleRefresh);
    scheduleRefresh();

    return () => {
      disposed = true;
      cancelAnimationFrame(refreshFrame);
      layout.disconnect();
      document.removeEventListener("visibilitychange", syncTicker);
      gsap.ticker.remove(tick);
      lenis.off("scroll", onScroll);
      destroySmoothScroll();
    };
  }, [ready]);

  return null;
}
