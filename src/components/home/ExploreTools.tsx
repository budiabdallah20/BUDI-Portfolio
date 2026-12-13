"use client";

import { useEffect, useRef, useState } from "react";
import { Shuffle } from "lucide-react";
import type { Lang } from "@/i18n/dictionaries";
import { getLenis } from "@/lib/smooth-scroll";
import { chooseDestination, validBookmark, type Destination } from "@/lib/explore-sections";

const bookmarkKey = "budi:bookmark:v1";
const noticeKey = "budi:bookmark-prompt";
const strings = {
  en: { surprise: "Surprise Me", welcome: "Welcome back.", prompt: "Continue where you left off.", resume: "Continue exploring", fresh: "Start fresh", dismiss: "Dismiss" },
  fr: { surprise: "Surprends-moi", welcome: "Bon retour.", prompt: "Reprenez là où vous vous êtes arrêté.", resume: "Poursuivre la visite", fresh: "Repartir de zéro", dismiss: "Fermer" },
  ar: { surprise: "فاجئني", welcome: "أهلًا بعودتك.", prompt: "أكمل رحلتك من حيث توقفت.", resume: "أكمل التصفح", fresh: "ابدأ من جديد", dismiss: "إغلاق" },
};

function labels(lang: Lang) {
  return strings[lang === "en" && typeof navigator !== "undefined" && /^ar(?:-|$)/i.test(navigator.language) ? "ar" : lang];
}

function targetFor(id: string) {
  const el = document.getElementById(id);
  return el && el.getClientRects().length > 0 && !el.closest("[inert], [hidden], [aria-hidden=true]") ? el : null;
}

function visit(id: string) {
  const el = targetFor(id);
  if (!el) return false;
  if (location.hash !== "#" + id) history.pushState(null, "", "#" + id);
  el.tabIndex = -1;
  el.focus({ preventScroll: true });
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const lenis = getLenis();
  if (lenis && !reduced) lenis.scrollTo(el, { duration: 0.9 });
  else el.scrollIntoView({ behavior: reduced ? "instant" : "smooth", block: "start" });
  return true;
}

export function SurpriseMe({ lang, active, destinations }: { lang: Lang; active: string; destinations: readonly Destination[] }) {
  const last = useRef("");
  const [feedback, setFeedback] = useState("");
  function explore() {
    const eligible = destinations.filter(({ id }) => {
      const rect = targetFor(id)?.getBoundingClientRect();
      return rect && (rect.bottom <= 0 || rect.top >= innerHeight);
    });
    const next = chooseDestination(eligible, active.slice(1), last.current, Math.random());
    if (next && visit(next.id)) {
      last.current = next.id;
      setFeedback(next.label[lang]);
    }
  }
  return <div className="budi-surprise">
    <button type="button" onClick={explore}><Shuffle size={16} aria-hidden="true" />{strings[lang].surprise}</button>
    <span className="sr-only" role="status">{feedback}</span>
  </div>;
}

export function useBookmark(active: string, ready: boolean, destinations: readonly Destination[]) {
  const [initial, setInitial] = useState<{ loaded: boolean; saved: string | null }>({ loaded: false, saved: null });
  const [closed, setClosed] = useState(false);
  const restored = useRef(false);

  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      if (restored.current) return;
      restored.current = true;
      let saved: string | null = null;
      try {
        if (!location.hash && !sessionStorage.getItem(noticeKey) && scrollY < 40) {
          saved = validBookmark(localStorage.getItem(bookmarkKey), destinations);
          if (saved) sessionStorage.setItem(noticeKey, "1");
        }
      } catch { /* Local storage is optional. */ }
      setInitial({ loaded: true, saved });
    });
    return () => cancelAnimationFrame(frame);
  }, [destinations]);

  useEffect(() => {
    const id = validBookmark(active.slice(1), destinations);
    if (!ready || !initial.loaded || (initial.saved && !closed) || !id || scrollY < 80) return;
    try { localStorage.setItem(bookmarkKey, id); } catch { /* Local storage is optional. */ }
  }, [active, ready, destinations, initial, closed]);

  function clear() {
    try { localStorage.removeItem(bookmarkKey); } catch { /* Local storage is optional. */ }
    setClosed(true);
  }

  return {
    loaded: initial.loaded,
    returning: Boolean(initial.saved),
    destination: closed ? null : initial.saved,
    dismiss: () => setClosed(true),
    clear,
  };
}

export function BookmarkNotice({ lang, id, dismiss, clear }: { lang: Lang; id: string; dismiss: () => void; clear: () => void }) {
  const text = labels(lang);
  return <aside className="budi-bookmark" dir={text === strings.ar ? "rtl" : "ltr"} lang={text === strings.ar ? "ar" : lang} aria-label="BUDI Bookmark">
    <p><strong>{text.welcome}</strong> {text.prompt}</p>
    <div>
      <button type="button" onClick={() => { visit(id); dismiss(); }}>{text.resume}</button>
      <button type="button" onClick={clear}>{text.fresh}</button>
      <button type="button" onClick={dismiss}>{text.dismiss}</button>
    </div>
  </aside>;
}
