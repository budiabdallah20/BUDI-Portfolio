"use client";

import Image from "next/image";
import LangFlag from "@/components/layout/LangFlag";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { personal } from "@/data/portfolio";
import { useNow } from "@/hooks/useNow";
import { cairoAge } from "@/lib/age";
import CinematicCount from "./CinematicCount";
import { portfolioPublicLaunchDate } from "@/data/human-side";

const languages = ["ar", "en", "fr"] as const;

const clubs = [
  { name: "Al Ahly SC", crest: "/icons/egypt_al-ahly.football-logos.cc.svg", location: { en: "Cairo, Egypt", fr: "Le Caire, Égypte" }, theme: "ahly" },
  { name: "FC Barcelona", crest: "/icons/spain_barcelona.football-logos.cc.svg", location: { en: "Barcelona, Spain", fr: "Barcelone, Espagne" }, theme: "barca" },
] as const;

export function AboutClubs() {
  const { lang } = useLanguage();

  return (
    <div className="cinema-about-clubs" data-cinema-reveal="body">
      <h3>{lang === "fr" ? "En dehors du code" : "Beyond coding"}</h3>
      <p>{lang === "fr" ? "Mes clubs de cœur" : "Clubs I support"}</p>
      <ul>
        {clubs.map(club => <li key={club.theme} data-club={club.theme}>
          <Image src={club.crest} alt="" width={34} height={38} unoptimized />
          <div><strong>{club.name}</strong><span>{club.location[lang]}</span></div>
        </li>)}
      </ul>
    </div>
  );
}

export function AboutCounters() {
  const { t, lang } = useLanguage();
  const now = useNow(60_000);
  const age = now && personal.birthdate ? cairoAge(personal.birthdate, now) : null;
  const websiteAge = now && portfolioPublicLaunchDate ? cairoAge(portfolioPublicLaunchDate, now) : null;
  const names = t.about.statsLangSub.split(" · ");
  const facts = [
    { id: "days", label: t.about.statsDaysLabel, value: age?.totalDays ?? null },
    { id: "birthday", label: t.about.statsCakeLabel, value: age?.daysToBirthday ?? null },
  ];
  const units = lang === "fr" ? ["ans", "mois", "jours"] : ["years", "months", "days"];
  const singularUnits = lang === "fr" ? ["an", "mois", "jour"] : ["year", "month", "day"];
  function calendarValues(value: typeof age) {
    return [value?.years, value?.months, value?.days].map((amount, index) => <span key={units[index]}>
      <CinematicCount value={amount ?? null} onView /><small>{amount === 1 ? singularUnits[index] : units[index]}</small>
    </span>);
  }

  return (
    <dl className="cinema-about-counters" data-cinema-reveal="body">
      {personal.birthdate && <div className="cinema-about-counter born-to-build" data-fact="years">
        <dt>{lang === "fr" ? "Né pour créer." : "Born to Build."}</dt>
        <dd>{calendarValues(age)}</dd>
        <dd lang="ar" dir="rtl" className="born-arabic">وُلدت لأصنع شيئًا يستحق البقاء.</dd>
      </div>}
      {portfolioPublicLaunchDate && <div className="cinema-about-counter born-to-build" data-fact="website-age">
        <dt>{lang === "fr" ? "Âge du site" : "Website age"}</dt>
        <dd>{calendarValues(websiteAge)}</dd>
      </div>}
      {personal.birthdate && facts.map(({ id, label, value }) => <div key={id} className="cinema-about-counter" data-fact={id}>
        <dt>{label}</dt>
        <dd><CinematicCount value={value} onView /></dd>
      </div>)}
      <div className="cinema-about-counter" data-fact="languages">
        <dt>{t.about.statsLangLabel}</dt>
        <dd><CinematicCount value={languages.length} onView /></dd>
        <dd className="cinema-about-flags">
          <span className="sr-only">{t.about.statsLangSub}</span>
          {languages.map((language, index) => <span key={language} title={names[index]}><LangFlag lang={language} /></span>)}
        </dd>
      </div>
    </dl>
  );
}
