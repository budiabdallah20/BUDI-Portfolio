"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { X } from "lucide-react";
import BrandSignature from "@/components/BrandSignature";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { greetingPeriod } from "./HeroPresence";
import "./welcome-toast.css";

const copy = {
  en: {
    hello: "Hello, Explorer.",
    sunrise: "Good morning, Explorer.",
    afternoon: "Good afternoon, Explorer.",
    evening: "Good evening, Explorer.",
    night: "Welcome, night owl.",
    message: "Welcome to my digital space, where curiosity meets creativity and ideas become experiences.",
    closing: "Enjoy the journey.",
    dismiss: "Dismiss welcome message",
  },
  fr: {
    hello: "Bienvenue, explorateur.",
    sunrise: "Bonjour, explorateur.",
    afternoon: "Bon après-midi, explorateur.",
    evening: "Bonsoir, explorateur.",
    night: "Bienvenue, oiseau de nuit.",
    message: "Bienvenue dans mon univers numérique, où la curiosité rencontre la créativité et où les idées prennent vie.",
    closing: "Bonne exploration.",
    dismiss: "Fermer le message de bienvenue",
  },
} as const;

const duration = 6500;
const exitDuration = 180;
const sessionKey = "budi-signature-welcome";
let shownInDocument = false;

export default function WelcomeToast() {
  const { lang } = useLanguage();
  const [period, setPeriod] = useState<ReturnType<typeof greetingPeriod> | null>(null);
  const [phase, setPhase] = useState<"hidden" | "visible" | "leaving">("hidden");
  const [focused, setFocused] = useState(false);
  const [hovered, setHovered] = useState(false);
  const remaining = useRef(duration);
  const previousFocus = useRef<HTMLElement | null>(null);
  const t = copy[lang];

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      const hash = window.location.hash;
      if (shownInDocument || (hash && hash !== "#home") || window.scrollY > window.innerHeight / 2) return;
      try {
        if (sessionStorage.getItem(sessionKey)) return;
        sessionStorage.setItem(sessionKey, "1");
      } catch { /* The document flag also covers browsers with storage disabled. */ }
      shownInDocument = true;
      setPeriod(greetingPeriod(new Date().getHours()));
      setPhase("visible");
    });
    return () => window.cancelAnimationFrame(frame);
  }, []);

  const paused = focused || hovered;
  useEffect(() => {
    if (phase === "leaving") {
      const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
      const timer = window.setTimeout(() => setPhase("hidden"), reduce ? 0 : exitDuration);
      return () => window.clearTimeout(timer);
    }
    if (phase !== "visible") return;
    const beginExit = () => setPhase("leaving");
    function dismiss() {
      if (focused) previousFocus.current?.focus({ preventScroll: true });
      beginExit();
    }
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !event.defaultPrevented && !document.querySelector("dialog[open]")) dismiss();
    };
    const onScroll = () => {
      if (!focused && window.scrollY > window.innerHeight / 2) dismiss();
    };

    const started = performance.now();
    const timer = paused ? undefined : window.setTimeout(dismiss, remaining.current);
    document.addEventListener("keydown", onKey);
    window.addEventListener("hashchange", beginExit);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      if (timer !== undefined) {
        window.clearTimeout(timer);
        remaining.current = Math.max(0, remaining.current - (performance.now() - started));
      }
      document.removeEventListener("keydown", onKey);
      window.removeEventListener("hashchange", beginExit);
      window.removeEventListener("scroll", onScroll);
    };
  }, [phase, focused, paused]);

  const active = period !== null && phase !== "hidden";

  return (
    <>
      <span className="sr-only" role="status" lang={lang}>
        {phase === "visible" && period !== null ? `${t[period]} ${t.message}` : ""}
      </span>
      {active && <aside className="signature-welcome budi-brand" data-phase={phase} data-paused={paused} lang={lang}
        aria-labelledby="welcome-title" aria-hidden={phase === "leaving"} inert={phase === "leaving"}
        style={{ "--welcome-duration": duration + "ms", "--welcome-exit": exitDuration + "ms" } as CSSProperties}
        onPointerEnter={event => { if (event.pointerType === "mouse") setHovered(true); }}
        onPointerLeave={() => setHovered(false)}>
        <div className="signature-welcome-brand" aria-hidden="true">
          <BrandSignature variant="mark" />
          <span>BUDI Portfolio</span>
        </div>
        <div className="signature-welcome-copy">
          <p className="signature-welcome-title" id="welcome-title">{t[period]}</p>
          <p>{t.message}</p>
          <p className="signature-welcome-ending">{t.closing}</p>
        </div>
        <button type="button" className="signature-welcome-close" aria-label={t.dismiss}
          onFocus={event => {
            previousFocus.current = event.relatedTarget instanceof HTMLElement ? event.relatedTarget : null;
            setFocused(true);
          }}
          onBlur={() => setFocused(false)}
          onClick={() => {
            previousFocus.current?.focus({ preventScroll: true });
            setPhase("leaving");
          }}>
          <X size={18} aria-hidden="true" />
        </button>
        <div className="signature-welcome-progress" aria-hidden="true" />
      </aside>}
    </>
  );
}
