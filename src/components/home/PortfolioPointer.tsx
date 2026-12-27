"use client";

import { useEffect, useRef } from "react";
import "./portfolio-pointer.css";

export default function PortfolioPointer() {
  const ring = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const pointer = ring.current;
    if (!pointer) return;
    const supported = matchMedia("(any-pointer: fine) and (prefers-reduced-motion: no-preference) and (forced-colors: none)");
    let frame = 0;
    let last: PointerEvent | undefined;

    function hide() {
      cancelAnimationFrame(frame);
      frame = 0;
      delete pointer?.dataset.visible;
    }

    function draw() {
      frame = 0;
      if (!pointer || !last) return;
      const target = last.target instanceof Element ? last.target : null;
      if (!target || target.closest("input, textarea, select, [contenteditable], dialog[open]")) {
        hide();
        return;
      }
      pointer.style.transform = `translate3d(${last.clientX}px, ${last.clientY}px, 0)`;
      pointer.dataset.active = String(!!target.closest("a[href], button:not(:disabled), summary"));
      pointer.dataset.visible = "";
    }

    function move(event: PointerEvent) {
      if (!supported.matches || event.pointerType !== "mouse") {
        hide();
        return;
      }
      last = event;
      if (!frame) frame = requestAnimationFrame(draw);
    }

    document.addEventListener("pointermove", move, { passive: true });
    document.documentElement.addEventListener("pointerleave", hide);
    window.addEventListener("blur", hide);
    supported.addEventListener("change", hide);
    return () => {
      hide();
      document.removeEventListener("pointermove", move);
      document.documentElement.removeEventListener("pointerleave", hide);
      window.removeEventListener("blur", hide);
      supported.removeEventListener("change", hide);
    };
  }, []);

  return <span ref={ring} className="portfolio-pointer" aria-hidden="true">
    <svg className="portfolio-pointer-companion" viewBox="0 0 24 26" focusable="false">
      <path fill="#25121d" stroke="#f5cda4" strokeWidth="1" strokeLinejoin="round" d="m3 11 2-6 4 1 3-5 3 4 5-1 1 8-2 2v4l-4 5H8l-4-5v-5Z" />
      <path fill="#ffd7ae" d="M6 13 9 9l2 4 4-4 3 3v5l-3 4h-5l-4-4Z" />
      <path stroke="#321522" strokeWidth="1.45" strokeLinecap="round" d="M8 15h2m4 0h2m-5 3h2" />
      <path fill="#c96a82" d="m8 21 4 2 4-2 2 3H6Z" />
    </svg>
  </span>;
}
