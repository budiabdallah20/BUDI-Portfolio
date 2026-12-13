"use client";

import { useEffect, useState } from "react";
import { X } from "lucide-react";
import BrandSignature from "@/components/BrandSignature";
import { useLanguage } from "@/components/providers/LanguageProvider";
import "./welcome-toast.css";

const copy = {
  en: {
    title: "Welcome to my digital world.",
    lines: ["Built with passion.", "Designed with purpose.", "Driven by curiosity."],
    story: "Every project is more than a collection of code. It is a chapter in a journey of learning, dedication and ambition.",
    name: "I’m Mohamed Abdallah — BUDI.",
    belief: "A developer, a creator, and someone who believes that meaningful things are built with both the mind and the heart.",
    closing: "Welcome to my world.",
    dismiss: "Dismiss welcome message",
  },
  fr: {
    title: "Bienvenue dans mon univers numérique.",
    lines: ["Créé avec passion.", "Conçu avec intention.", "Guidé par la curiosité."],
    story: "Chaque projet représente bien plus que du code. C’est un chapitre d’un parcours fait d’apprentissage, d’engagement et d’ambition.",
    name: "Je suis Mohamed Abdallah — BUDI.",
    belief: "Développeur et créateur, je crois que les choses qui comptent se construisent autant avec l’esprit qu’avec le cœur.",
    closing: "Bienvenue dans mon univers.",
    dismiss: "Fermer le message de bienvenue",
  },
  ar: {
    title: "أهلًا بك في عالمي الرقمي.",
    lines: ["صُنعت بشغف.", "وصُممت بهدف.", "ويقودها الفضول والطموح."],
    story: "كل مشروع هنا ليس مجرد سطور برمجية، بل فصل من رحلة مليئة بالتعلم والتجارب والإصرار.",
    name: "أنا محمد عبدالله — BUDI.",
    belief: "مطور، وصانع أفكار، ومؤمن بأن أجمل الأشياء تُبنى بالعقل والقلب معًا.",
    closing: "أهلًا بك في عالمي.",
    dismiss: "إغلاق رسالة الترحيب",
  },
} as const;

const duration = 32000;
const sessionKey = "budi-signature-welcome";
let shownInDocument = false;

export default function WelcomeToast() {
  const { lang } = useLanguage();
  const [phase, setPhase] = useState<"hidden" | "visible" | "leaving">("hidden");
  const [focused, setFocused] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [arabicPreferred, setArabicPreferred] = useState(false);
  const language = lang === "en" && arabicPreferred ? "ar" : lang;
  const t = copy[language];

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      const hash = window.location.hash;
      if (shownInDocument || (hash && hash !== "#home") || window.scrollY > window.innerHeight / 2) return;
      try {
        if (sessionStorage.getItem(sessionKey)) return;
        sessionStorage.setItem(sessionKey, "1");
      } catch { /* The document flag covers navigation when storage is unavailable. */ }
      shownInDocument = true;
      setArabicPreferred(/^ar(?:-|$)/i.test(navigator.language));
      setPhase("visible");
    });
    return () => window.cancelAnimationFrame(frame);
  }, []);

  useEffect(() => {
    if (phase === "hidden") return;
    if (phase === "leaving") {
      const animationTime = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 200;
      const timer = window.setTimeout(() => setPhase("hidden"), animationTime);
      return () => window.clearTimeout(timer);
    }
    const dismiss = () => setPhase("leaving");
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !event.defaultPrevented) dismiss();
    };
    const timer = focused || hovered ? undefined : window.setTimeout(dismiss, duration);
    const onScroll = () => {
      if (window.scrollY > window.innerHeight / 2) dismiss();
    };
    document.addEventListener("keydown", onKey);
    window.addEventListener("hashchange", dismiss);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener("keydown", onKey);
      window.removeEventListener("hashchange", dismiss);
      window.removeEventListener("scroll", onScroll);
    };
  }, [phase, focused, hovered]);

  if (phase === "hidden") return null;

  return (
    <aside className="signature-welcome budi-brand" data-phase={phase} lang={language} dir={language === "ar" ? "rtl" : "ltr"}
      aria-labelledby="welcome-title" aria-hidden={phase === "leaving"} inert={phase === "leaving"}
      onPointerEnter={() => setHovered(true)} onPointerLeave={() => setHovered(false)}
      onFocus={() => setFocused(true)} onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false);
      }}>
      <button type="button" className="signature-welcome-close" onClick={() => setPhase("leaving")} aria-label={t.dismiss}>
        <X size={18} aria-hidden="true" />
      </button>
      <BrandSignature variant="mark" />
      <div className="signature-welcome-copy" tabIndex={0} data-lenis-prevent>
        <p className="signature-welcome-title" id="welcome-title">{t.title}</p>
        <p className="signature-welcome-lines">{t.lines.map(line => <span key={line}>{line}</span>)}</p>
        <p>{t.story}</p>
        <p className="signature-welcome-name"><strong>{t.name}</strong></p>
        <p>{t.belief}</p>
        <p className="signature-welcome-ending">{t.closing}</p>
      </div>
    </aside>
  );
}
