"use client";

import Image from "next/image";
import LangFlag from "@/components/layout/LangFlag";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { personal } from "@/data/portfolio";
import { useNow } from "@/hooks/useNow";
import { daysToBirthday, fullYears, parseISODate, totalDays } from "@/lib/age";
import CinematicCount from "./CinematicCount";

const languages = ["ar", "en", "fr"] as const;
const birth = parseISODate(personal.birthdate);

const clubs = [
  { name: "Al Ahly SC", crest: "/icons/egypt_al-ahly.football-logos.cc.svg", location: { en: "Cairo, Egypt", fr: "Le Caire, Égypte" }, theme: "ahly" },
  { name: "FC Barcelona", crest: "/icons/spain_barcelona.football-logos.cc.svg", location: { en: "Barcelona, Spain", fr: "Barcelone, Espagne" }, theme: "barca" },
] as const;

export function AboutClubs() {
  const { lang } = useLanguage();

  return (
    <div className="cinema-about-clubs" data-cinema-reveal="body">
      <h3>{lang === "fr" ? "Mes clubs de cœur" : "Clubs I support"}</h3>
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
  const { t } = useLanguage();
  const now = useNow(60_000);
  const names = t.about.statsLangSub.split(" · ");
  const facts = [
    { id: "days", label: t.about.statsDaysLabel, value: birth && now ? totalDays(birth, now) : null },
    { id: "birthday", label: t.about.statsCakeLabel, value: birth && now ? daysToBirthday(birth, now) : null },
    { id: "years", label: t.about.statsAgeLabel, value: birth && now ? fullYears(birth, now) : null },
  ];

  return (
    <dl className="cinema-about-counters" data-cinema-reveal="body">
      {birth && facts.map(({ id, label, value }) => <div key={id} className="cinema-about-counter" data-fact={id}>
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
