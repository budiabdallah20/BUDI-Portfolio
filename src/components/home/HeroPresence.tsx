"use client";

import { Moon, Sun, Sunrise, Sunset } from "lucide-react";
import { useNow } from "@/hooks/useNow";
import type { Lang } from "@/i18n/dictionaries";
import { type SiteAvailability, workDeadlineSuffix, workLabel } from "@/components/WorkStatus";

const words = {
  en: { hello:"Hello.", sunrise:"Good morning.", afternoon:"Good afternoon.", evening:"Good evening.", night:"Welcome, night owl.", available:"Available for work", unavailable:"Currently unavailable" },
  fr: { hello:"Bonjour.", sunrise:"Bonjour.", afternoon:"Bon après-midi.", evening:"Bonsoir.", night:"Bienvenue, oiseau de nuit.", available:"Disponible pour travailler", unavailable:"Indisponible actuellement" },
  ar: { hello:"أهلًا بك.", sunrise:"صباح الخير.", afternoon:"أهلًا بك، أتمنى لك يومًا جميلًا.", evening:"مساء الخير.", night:"أهلًا بأصدقاء الليل." },
} as const;
const greetingIcons = { hello: Sun, sunrise: Sunrise, afternoon: Sun, evening: Sunset, night: Moon };

export function greetingPeriod(hour: number | null) {
  return hour === null ? "hello" : hour < 5 || hour >= 22 ? "night" : hour < 12 ? "sunrise" : hour < 17 ? "afternoon" : "evening";
}

export function HeroGreeting({ locale }: { locale: Lang }) {
  const now = useNow(30_000);
  const language = now && locale === "en" && /^ar(?:-|$)/i.test(navigator.language) ? "ar" : locale;
  const part = greetingPeriod(now?.getHours() ?? null);
  const Icon = greetingIcons[part];
  return <p className="hero-smart-greeting" lang={language} dir={language === "ar" ? "rtl" : "ltr"} data-period={part}>
    <Icon size={15} aria-hidden="true" />{words[language][part]}
  </p>;
}

export function HeroPresence({ locale, availability }: { locale: Lang; availability: SiteAvailability }) {
  const text = words[locale];
  const label = workLabel(availability, locale, text);
  return <div className="hero-availability" data-available={availability.status === "available"}>
    <span className="hero-presence-icon" aria-hidden="true" />
    <strong>{label}{workDeadlineSuffix(availability, locale)}</strong>
  </div>;
}
