"use client";

import { useRef, useState } from "react";
import SectionIndexBackdrop from "@/components/home/SectionIndexBackdrop";
import Image from "next/image";
import { Building2, Copy, FolderOpen, GraduationCap, Mail } from "lucide-react";
import SmartImage from "@/components/SmartImage";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { personal, profile } from "@/data/portfolio";
import type { AcademicStatus } from "@/lib/education";
import { useCinematicDepth } from "./useCinematicDepth";
import { useCinematicReveals } from "./useCinematicReveals";
import { AboutClubs, AboutCounters } from "./AboutPersonalDetails";
import { MySetup } from "@/components/personal/PersonalSections";
import { BudiCode } from "@/components/personal/BeyondOrdinary";
import type { Localized } from "@/data/human-side";

const copy = {
  en: {
    eyebrow: "About me", title: ["Building with", "purpose."],
    bio: [
      "I’m Mohamed Abdallah, a web developer from Suez, Egypt. I build responsive interfaces in React and Next.js and connect them to APIs and data with TypeScript.",
      "I study Mathematics and Computer Science at Suez University. I’m developing my frontend practice alongside cybersecurity fundamentals, with an interest in how the two inform each other.",
    ],
    story: "My story", education: "Education", approach: "How I work", timeline: "My journey",
    learning: "Currently learning",
    year: "Current academic year", active: "Current", next: "Upcoming", previous: "Previous",
    golden: "My Golden Rule", university: "University", faculty: "Faculty", quote: "Great software must also be safe software.",
    principles: [
      ["Make the interface clear", "Build responsive layouts around the user’s next action and check them at the widths people use."],
      ["Write for the next change", "Keep components and APIs readable and well structured so features can evolve after release."],
      ["Measure the experience", "Check loading, motion and the core journeys before handing over a project."],
      ["Think about the failure cases", "Review input, permissions and dependencies alongside the features people see."],
    ],
    work: "View projects", copy: "Copy email", copied: "Email copied", fallback: "Email address",
  },
  fr: {
    eyebrow: "À propos", title: ["Concevoir", "avec intention."],
    bio: [
      "Je suis Mohamed Abdallah, développeur web à Suez, en Égypte. Je crée des interfaces responsives avec React et Next.js et les relie aux API et aux données avec TypeScript.",
      "J’étudie les mathématiques et l’informatique à l’Université de Suez. J’approfondis le frontend et les fondamentaux de la cybersécurité, et je m’intéresse à leurs liens.",
    ],
    story: "À propos de moi", education: "Formation", approach: "Ma méthode", timeline: "Mon parcours",
    learning: "En cours d’apprentissage",
    year: "Année universitaire en cours", active: "En cours", next: "À venir", previous: "Précédent",
    golden: "Ma règle d’or", university: "Université", faculty: "Faculté", quote: "Un grand logiciel doit aussi être un logiciel sûr.",
    principles: [
      ["Clarifier l’interface", "Organiser les interfaces responsives autour de la prochaine action et les vérifier aux tailles d’écran réellement utilisées."],
      ["Préparer les évolutions", "Garder les composants et les API lisibles et structurés pour faire évoluer le produit après sa sortie."],
      ["Mesurer l’expérience", "Vérifier le chargement, les animations et les parcours essentiels avant la livraison."],
      ["Anticiper les erreurs", "Examiner les entrées, les droits et les dépendances en même temps que les fonctionnalités visibles."],
    ],
    work: "Voir les projets", copy: "Copier l’adresse", copied: "Adresse copiée", fallback: "Adresse e-mail",
  },
} as const;

export default function CinematicAbout({ image, academic, email, contactHref, projectsVisible, learning }: {
  image: string; academic: AcademicStatus; email: string; contactHref: string; projectsVisible: boolean; learning: readonly Localized[];
}) {
  const { lang, t } = useLanguage();
  const text = copy[lang];
  const section = useRef<HTMLElement>(null);
  const portrait = useRef<HTMLElement>(null);
  const photo = useRef<HTMLDivElement>(null);
  const [copyStatus, setCopyStatus] = useState<"ready" | "copied" | "failed">("ready");
  const school = personal.education[0];
  const year = lang === "fr" ? academic.academicYearFr : academic.academicYearEn;
  const current = academic.stages.find(stage => stage.status === "current");
  const yearDisplay = academic.kind === "completed_awaiting_confirmation"
    ? lang === "fr" ? academic.statusNoteFr : academic.statusNoteEn
    : current ? `${lang === "fr" ? current.labelFr : current.labelEn} · ${year}` : year;
  const number = new Intl.NumberFormat(lang, { minimumIntegerDigits: 2 });
  useCinematicReveals(section);
  useCinematicDepth(portrait, photo, 6);

  async function copyEmail() {
    try { await navigator.clipboard.writeText(email); setCopyStatus("copied"); }
    catch { setCopyStatus("failed"); }
  }

  return <section ref={section} id="about" className="cinema-section cinema-about" aria-labelledby="about-heading">
    <SectionIndexBackdrop section="about" />
    <div className="cinema-section-inner cinema-about-grid">
      <div className="cinema-about-story">
        <header data-cinema-reveal="heading">
          <p className="cinema-eyebrow">{text.eyebrow}</p>
          <h2 id="about-heading" className="cinema-section-title">
            {text.title.map(line => <span className="cinema-section-line" key={line}><span>{line}</span></span>)}
          </h2>
        </header>
        <div className="cinema-biography" data-cinema-reveal="story">
          <h3>{text.story}</h3>
          {text.bio.map(paragraph => <p key={paragraph}>{paragraph}</p>)}
        </div>
      </div>

      <div className="cinema-portrait-column">
        <figure ref={portrait} className="cinema-about-portrait" data-cinema-reveal="picture">
          <div className="cinema-about-photo" ref={photo}>
          <SmartImage src={image} alt={t.about.photoAlt} fill fit="cover" sizes="(max-width: 767px) 100vw, (max-width: 1400px) 49vw, 640px" quality={90} />
          </div>
          <span className="cinema-portrait-frame" aria-hidden="true" />
          <figcaption><span>{profile.name}</span><span>{lang === "fr" ? "Suez, Égypte" : "Suez, Egypt"}</span></figcaption>
        </figure>
        <AboutClubs />
        <MySetup lang={lang} />
      </div>

      <div className="cinema-about-approach">
        <div className="cinema-principles" data-cinema-reveal="work">
          <h3 className="cinema-small-heading" data-title={text.approach}>{text.approach}</h3>
          <ol data-cinema-reveal="principles">
            {text.principles.map(([title, explanation], index) => <li key={title} style={{ "--principle-delay": `${index * 90}ms` } as React.CSSProperties}>
              <span aria-hidden="true">{number.format(index + 1)}</span>
              <div><h4>{title}</h4><p>{explanation}</p></div>
            </li>)}
          </ol>
        </div>
        {learning.length > 0 && <aside className="cinema-learning" aria-labelledby="cinema-learning-title">
          <h3 id="cinema-learning-title">{text.learning}</h3>
          <ul>{learning.map(subject => <li key={subject.en}>{subject[lang]}</li>)}</ul>
        </aside>}
      </div>

      <section className="cinema-education-feature cinema-education-wide" data-cinema-reveal="body" aria-labelledby="cinema-education-heading">
        <h3 id="cinema-education-heading" className="cinema-eyebrow">{text.education}</h3>
        <div className="cinema-education-grid">
          <article className="cinema-academic-card">
            <div className="cinema-academic-mark"><Image src="/images/education/suez-official.png" alt="" width={64} height={64} /><Building2 size={21} aria-hidden="true" /></div>
            <header><span>{text.university}</span><h4>{school.school[lang]}</h4></header>
            <p>{yearDisplay}</p>
          </article>
          <article className="cinema-academic-card">
            <div className="cinema-academic-mark"><Image src="/images/education/science-official.jpg" alt="" width={64} height={64} /><GraduationCap size={22} aria-hidden="true" /></div>
            <header><span>{text.faculty}</span><h4>{school.faculty[lang]}</h4></header>
            <p>{school.department[lang]}</p>
          </article>
        </div>
      </section>

      <div className="cinema-timeline" data-cinema-reveal="timeline">
        <div className="cinema-timeline-heading">
          <h3 className="cinema-small-heading">{text.timeline}</h3>
          {current && <p><span>{text.year}</span><strong>{year}</strong></p>}
        </div>
        <ol>
          {academic.stages.map(stage => {
            const progress = stage.status === "completed" ? 100 : stage.status === "current" ? academic.progressPercent : 0;
            const details = lang === "fr" ? stage.periodDetailedFr : stage.periodDetailedEn;
            return <li key={stage.level} data-status={stage.status} aria-current={stage.status === "current" ? "step" : undefined}
              style={{ "--academic-progress": progress / 100, "--timeline-delay": `${(stage.level - 1) * 90}ms` } as React.CSSProperties}>
              <div className="cinema-timeline-card">
                <div className="cinema-timeline-code">
                  <span aria-hidden="true">{number.format(stage.level)}</span>
                  <span className="cinema-timeline-state">{stage.status === "current" ? text.active : stage.status === "upcoming" ? text.next : text.previous}</span>
                </div>
                <strong>{lang === "fr" ? stage.labelFr : stage.labelEn}</strong>
                <span className="cinema-timeline-period">{details}</span>
              </div>
            </li>;
          })}
        </ol>
      </div>

      <BudiCode lang={lang} />
      <div className="cinema-about-facts">
        <figure className="cinema-golden-rule" data-cinema-reveal="body">
          <figcaption>{text.golden}</figcaption>
          <blockquote>“{text.quote}”</blockquote>
        </figure>
        <AboutCounters />
      </div>

      <div className="cinema-about-links">
        <a className="cinema-about-action" href={projectsVisible ? "#projects" : "#services"}><FolderOpen size={21} aria-hidden="true" /><span>{projectsVisible ? text.work : t.nav.services}</span></a>
        <a className="cinema-about-action" href={contactHref}><Mail size={20} aria-hidden="true" /><span>{t.nav.contact}</span></a>
        <button className="cinema-about-action" type="button" onClick={() => void copyEmail()}><Copy size={20} aria-hidden="true" /><span>{text.copy}</span></button>
        <div className="cinema-about-feedback" role="status">
          {copyStatus === "copied" && text.copied}
          {copyStatus === "failed" && <><span>{text.fallback}</span> <bdi>{email}</bdi></>}
        </div>
      </div>
    </div>
  </section>;
}
