"use client";

import { useEffect, useState } from "react";
import { X } from "lucide-react";
import BrandSignature from "@/components/BrandSignature";
import { useLanguage } from "@/components/providers/LanguageProvider";
import "./welcome-toast.css";

const copy = {
  en: {
    title: "Welcome to my digital universe.",
    story: "Where engineering meets creativity, and every detail is built with purpose, passion, and precision.",
    name: "Mohamed Abdallah",
    invitation: "Explore. Discover. Experience.",
    dismiss: "Dismiss welcome message",
  },
  fr: {
    title: "Bienvenue dans mon univers numérique.",
    story: "L’ingénierie y rencontre la créativité, et chaque détail est pensé avec intention, passion et précision.",
    name: "Mohamed Abdallah",
    invitation: "Explorez. Découvrez. Faites-en l’expérience.",
    dismiss: "Fermer le message de bienvenue",
  },
  ar: {
    title: "مرحبًا بك في عالمي الرقمي.",
    story: "هنا تلتقي الهندسة بالإبداع، وتُصنع كل التفاصيل بهدف وشغف ودقة.",
    name: "محمد عبد الله",
    invitation: "استكشف. اكتشف. جرّب.",
    dismiss: "إغلاق رسالة الترحيب",
  },
} as const;

const duration = 4500;
const sessionKey = "budi-signature-welcome";
let shownInDocument = false;

export default function WelcomeToast() {
  const { lang } = useLanguage();
  const [visible, setVisible] = useState(false);
  const [focused, setFocused] = useState(false);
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
      } catch { /* The document flag covers client navigation when storage is unavailable. */ }
      shownInDocument = true;
      setArabicPreferred(/^ar(?:-|$)/i.test(navigator.language));
      setVisible(true);
    });
    return () => window.cancelAnimationFrame(frame);
  }, []);

  useEffect(() => {
    if (!visible) return;
    const dismiss = () => setVisible(false);
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !event.defaultPrevented) dismiss();
    };
    const timer = focused ? undefined : window.setTimeout(dismiss, duration);
    document.addEventListener("keydown", onKey);
    window.addEventListener("hashchange", dismiss);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener("keydown", onKey);
      window.removeEventListener("hashchange", dismiss);
    };
  }, [visible, focused]);

  if (!visible) return null;

  return (
    <div className="signature-welcome budi-brand" lang={language} dir={language === "ar" ? "rtl" : "ltr"}>
      <button type="button" className="signature-welcome-close" onClick={() => setVisible(false)} aria-label={t.dismiss}
        onFocus={() => setFocused(true)} onBlur={() => setFocused(false)}>
        <X size={18} aria-hidden="true" />
      </button>
      <BrandSignature />
      <div className="signature-welcome-copy" role="status">
        <p className="signature-welcome-title">{t.title}</p>
        <p>{t.story}</p>
        <p className="signature-welcome-name"><strong>{t.name}</strong><span>{t.invitation}</span></p>
      </div>
    </div>
  );
}
