"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { X } from "lucide-react";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import "./welcome-toast.css";

const copy = {
  en: {
    title: "Welcome to my digital world",
    lines: ["Built with passion.", "Designed with purpose.", "Driven by curiosity."],
    story: "Every project is a story of creativity, dedication, and continuous improvement.",
    invitation: "Welcome to my portfolio — a space where technology, imagination, and ambition come together.",
    name: "BUDI ABDALLAH",
    role: "Developer • Creator • Lifelong Learner",
    dismiss: "Dismiss welcome message",
  },
  fr: {
    title: "Bienvenue dans mon univers numérique",
    lines: ["Créé avec passion.", "Conçu avec intention.", "Guidé par la curiosité."],
    story: "Chaque projet raconte une histoire de créativité, d’engagement et de progrès continu.",
    invitation: "Bienvenue dans mon portfolio, où se rencontrent technologie, imagination et ambition.",
    name: "BUDI ABDALLAH",
    role: "Développeur • Créateur • J’apprends chaque jour",
    dismiss: "Fermer le message de bienvenue",
  },
  ar: {
    title: "مرحبًا بك في عالمي الرقمي",
    lines: ["أصنع بشغف.", "أصمم بهدف.", "وأتطور بلا توقف."],
    story: "وراء كل مشروع حكاية من الإبداع والعمل والتعلم المستمر.",
    invitation: "مرحبًا بك في مساحتي الرقمية، حيث تلتقي التكنولوجيا بالخيال والطموح.",
    name: "بودي عبدالله",
    role: "مطور • صانع أفكار • شغوف بالتعلم",
    dismiss: "إغلاق رسالة الترحيب",
  },
} as const;

const duration = 4000;
const sessionKey = "budi-signature-welcome";
let shownInDocument = false;

export default function WelcomeToast() {
  const { lang } = useLanguage();
  const reduced = useReducedMotion();
  const [visible, setVisible] = useState(false);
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
      if (event.key === "Escape") dismiss();
    };
    const timer = window.setTimeout(dismiss, duration);
    document.addEventListener("keydown", onKey);
    window.addEventListener("hashchange", dismiss);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener("keydown", onKey);
      window.removeEventListener("hashchange", dismiss);
    };
  }, [visible]);

  const reveal = (delay: number) => ({
    initial: reduced ? false as const : { opacity: 0, y: 6 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: reduced ? 0 : 0.28, delay: reduced ? 0 : delay },
  });

  return (
    <AnimatePresence>
      {visible && <motion.aside className="signature-welcome" lang={language} dir={language === "ar" ? "rtl" : "ltr"}
        aria-label={t.title}
        initial={reduced ? false : { opacity: 0, y: 10, scale: 0.985 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: reduced ? 0 : 8 }}
        transition={{ duration: reduced ? 0 : 0.24 }}>
        <button type="button" className="signature-welcome-close" onClick={() => setVisible(false)} aria-label={t.dismiss}>
          <X size={18} aria-hidden="true" />
        </button>
        <div role="status" className="signature-welcome-copy">
          <p className="signature-welcome-title">{t.title}</p>
          <motion.p className="signature-welcome-lines" {...reveal(0.08)}>
            {t.lines.map(line => <span key={line}>{line}</span>)}
          </motion.p>
          <motion.p {...reveal(0.15)}>{t.story}</motion.p>
          <motion.p {...reveal(0.2)}>{t.invitation}</motion.p>
          <motion.p className="signature-welcome-name" {...reveal(0.25)}>
            <strong>{t.name}</strong><span>{t.role}</span>
          </motion.p>
        </div>
        <div className="signature-welcome-track" aria-hidden="true">
          {!reduced && <motion.span initial={{ scaleX: 1 }} animate={{ scaleX: 0 }}
            transition={{ duration: duration / 1000, ease: "linear" }} />}
        </div>
      </motion.aside>}
    </AnimatePresence>
  );
}
