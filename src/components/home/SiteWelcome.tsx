"use client";

import { useEffect, useRef, useState } from "react";
import { Volume2, VolumeX, X } from "lucide-react";
import BrandSignature from "@/components/BrandSignature";
import type { Lang } from "@/i18n/dictionaries";

const key = "budi:site-welcome:v1";
const displayDuration = 9000;
const copy = {
  en: { title: "Welcome to my portfolio.", message: "I’m Mohamed Abdallah, a frontend developer in Suez. Explore what I’ve built and the ideas behind the work.", work: "See my work", listen: "Listen to the welcome", stop: "Stop reading", close: "Dismiss" },
  fr: { title: "Bienvenue dans mon portfolio.", message: "Je suis Mohamed Abdallah, développeur frontend à Suez. Découvrez mes projets et les idées qui les ont façonnés.", work: "Voir mes projets", listen: "Écouter le message", stop: "Arrêter la lecture", close: "Fermer" },
  ar: { title: "أهلًا بيك في معرض أعمالي.", message: "أنا محمد عبدالله، مطوّر واجهات من السويس. اتفرّج على مشاريعي وتعرّف على الحكاية ورا كل واحد منها.", work: "شوف مشاريعي", listen: "اسمع رسالة الترحيب", stop: "أوقف القراءة", close: "إغلاق" },
};

export default function SiteWelcome({ lang, target }: { lang: Lang; target: string }) {
  const [open, setOpen] = useState(false);
  const [spoken, setSpoken] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [language, setLanguage] = useState<Lang | "ar">(lang);
  const speech = useRef<SpeechSynthesisUtterance | null>(null);
  const remaining = useRef(displayDuration);
  const text = copy[language];

  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      if ((location.hash && location.hash !== "#home") || scrollY > 60) return;
      try {
        if (sessionStorage.getItem(key)) return;
        sessionStorage.setItem(key, "1");
      } catch { /* The current visit still works without storage. */ }
      if (lang === "en" && /^ar(?:-|$)/i.test(navigator.language)) setLanguage("ar");
      setOpen(true);
    });
    return () => {
      cancelAnimationFrame(frame);
      if (speech.current) {
        speech.current.onend = speech.current.onerror = null;
        window.speechSynthesis.cancel();
      }
    };
  }, [lang]);

  useEffect(() => {
    if (!open || hovered || focused || spoken) return;
    const started = performance.now();
    const timer = window.setTimeout(() => setOpen(false), remaining.current);
    return () => {
      window.clearTimeout(timer);
      remaining.current = Math.max(0, remaining.current - (performance.now() - started));
    };
  }, [open, hovered, focused, spoken]);

  function stop() {
    if (speech.current) {
      speech.current.onend = speech.current.onerror = null;
      speech.current = null;
      window.speechSynthesis.cancel();
    }
    setSpoken(false);
  }

  function speak() {
    if (spoken) { stop(); return; }
    const utterance = new SpeechSynthesisUtterance(`${text.title} ${text.message}`);
    utterance.lang = { en: "en-US", fr: "fr-FR", ar: "ar-EG" }[language];
    utterance.rate = .94;
    utterance.onend = utterance.onerror = () => { speech.current = null; setSpoken(false); };
    speech.current = utterance;
    setSpoken(true);
    window.speechSynthesis.speak(utterance);
  }

  function close(restoreFocus = false) {
    stop();
    if (restoreFocus) document.querySelector<HTMLElement>(".red-hero-primary")?.focus({ preventScroll: true });
    setOpen(false);
  }

  if (!open) return null;
  return <aside className="red-welcome" dir={language === "ar" ? "rtl" : "ltr"} lang={language} aria-label={text.title}
    data-speaking={spoken} onMouseEnter={() => setHovered(true)} onMouseLeave={() => setHovered(false)}
    onFocus={() => setFocused(true)} onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false); }}
    onKeyDown={event => { if (event.key === "Escape") { event.stopPropagation(); close(true); } }}>
    <div className="red-welcome-brand" aria-label="BUDI" role="img"><BrandSignature variant="mark" /></div>
    <p><strong>{text.title}</strong><span>{text.message}</span></p>
    <div className="red-welcome-actions">
      <a href={`#${target}`} onClick={() => {
        const destination = document.getElementById(target);
        if (!destination) return;
        destination.tabIndex = -1;
        destination.focus({ preventScroll: true });
        close();
      }}>{text.work}</a>
      {typeof window !== "undefined" && "speechSynthesis" in window && <button type="button" onClick={speak} aria-label={spoken ? text.stop : text.listen} aria-pressed={spoken}>
        {spoken ? <VolumeX size={17} aria-hidden="true" /> : <Volume2 size={17} aria-hidden="true" />}
      </button>}
    </div>
    <button type="button" className="red-welcome-dismiss" aria-label={text.close} onClick={() => close(true)}><X size={17} aria-hidden="true" /></button>
    <span className="red-welcome-timer" aria-hidden="true" />
  </aside>;
}
