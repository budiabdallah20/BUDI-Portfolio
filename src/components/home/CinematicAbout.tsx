"use client";

import { useState } from "react";
import Image from "next/image";
import { Copy, FolderOpen, GraduationCap, Mail } from "lucide-react";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { personal } from "@/data/portfolio";
import type { AcademicStatus } from "@/lib/education";
import { AboutClubs, AboutCounters } from "./AboutPersonalDetails";
import { StoryScrub, StoryWords } from "./StoryScrub";
import "./about-editorial-scene.css";

const copy = {
  en: {
    heading: ["Behind", "the work"], photoCaption: "Suez, Egypt", personal: "Away from the keyboard", facts: "Time & languages",
    bio: [
      "I’m *Mohamed Abdallah*, a web developer from Suez, Egypt. I build responsive interfaces in *React and Next.js* and connect them to APIs and data with TypeScript.",
      "I study *Mathematics and Computer Science* at Suez University. I’m developing my frontend practice alongside *cybersecurity fundamentals*, with an interest in how the two inform each other.",
    ],
    story: "My story", education: "Education", timeline: "My journey",
    year: "Current academic year", progress: "Academic year elapsed", active: "Current", next: "Upcoming", previous: "Completed",
    graduated: "Graduated", studiesComplete: "Studies completed", graduationPending: "Official graduation awaiting confirmation",
    university: "University", faculty: "Faculty",
    work: "View projects", copy: "Copy email", copied: "Email copied", fallback: "Email address",
  },
  fr: {
    heading: ["Derrière", "les projets"], photoCaption: "Suez, Égypte", personal: "Loin du clavier", facts: "Temps et langues",
    bio: [
      "Je suis *Mohamed Abdallah*, développeur web à Suez, en Égypte. Je crée des interfaces responsives avec *React et Next.js* et les relie aux API et aux données avec TypeScript.",
      "J’étudie les *mathématiques et l’informatique* à l’Université de Suez. J’approfondis le frontend et les *fondamentaux de la cybersécurité*, et je m’intéresse à leurs liens.",
    ],
    story: "À propos de moi", education: "Formation", timeline: "Mon parcours",
    year: "Année universitaire en cours", progress: "Temps écoulé dans l’année universitaire", active: "En cours", next: "À venir", previous: "Terminé",
    graduated: "Diplômé", studiesComplete: "Études terminées", graduationPending: "En attente de confirmation du diplôme",
    university: "Université", faculty: "Faculté",
    work: "Voir les projets", copy: "Copier l’adresse", copied: "Adresse copiée", fallback: "Adresse e-mail",
  },
} as const;

export default function CinematicAbout({ academic, email, contactHref, projectsVisible }: {
  academic: AcademicStatus; email: string; contactHref: string; projectsVisible: boolean;
}) {
  const { lang, t } = useLanguage();
  const text = copy[lang];
  const [copyStatus, setCopyStatus] = useState<"ready" | "copied" | "failed">("ready");
  const school = personal.education[0];
  const year = lang === "fr" ? academic.academicYearFr : academic.academicYearEn;
  const current = academic.stages.find(stage => stage.status === "current");
  const yearDisplay = academic.kind === "completed_awaiting_confirmation"
    ? lang === "fr" ? academic.statusNoteFr : academic.statusNoteEn
    : current ? `${lang === "fr" ? current.labelFr : current.labelEn} · ${year}` : year;

  async function copyEmail() {
    try { await navigator.clipboard.writeText(email); setCopyStatus("copied"); }
    catch { setCopyStatus("failed"); }
  }

  return <section id="about" className="cinema-section cinema-about about-editorial-section" aria-labelledby="about-heading">
    <div className="about-scene">
      <header className="about-scene-heading">
        <p className="about-scene-kicker">{t.nav.about}</p>
        <h2 id="about-heading">{text.heading[0]} <em>{text.heading[1]}</em></h2>
      </header>
      <figure className="about-scene-portrait">
        <div className="about-scene-photo">
          <Image src="/images/general/about-cafe-hq.webp" alt={t.about.photoAlt} fill
            sizes="(max-width: 760px) calc(100vw - 32px), (max-width: 1380px) 43vw, 560px" className="about-scene-image" />
        </div>
        <figcaption>{text.photoCaption}</figcaption>
      </figure>
      <div className="about-scene-story">
        <h3>{text.story}</h3>
        <StoryScrub>{text.bio.map(paragraph => <p key={paragraph}><StoryWords line={paragraph} /></p>)}</StoryScrub>
      </div>
    </div>

    <div className="cinema-section-inner about-editorial">
      <section className="about-chapter about-journey" aria-labelledby="cinema-education-heading">
        <div className="about-chapter-lead">
          <p className="about-scene-kicker">{text.education}</p>
          <h3 id="cinema-education-heading" className="about-chapter-title">{text.timeline}</h3>
        </div>
        <div className="about-chapter-main">
          <div className="cinema-education-grid">
            <article className="cinema-academic-card">
              <div className="cinema-academic-mark"><Image src="/images/education/suez-official.png" alt="" width={54} height={54} /></div>
              <header><span>{text.university}</span><h4>{school.school[lang]}</h4></header>
              <p>{yearDisplay}</p>
            </article>
            <article className="cinema-academic-card">
              <div className="cinema-academic-mark"><Image src="/images/education/science-official.jpg" alt="" width={54} height={54} /></div>
              <header><span>{text.faculty}</span><h4>{school.faculty[lang]}</h4></header>
              <p>{school.department[lang]}</p>
            </article>
          </div>
          <div className="cinema-timeline" data-cinema-reveal="education">
            {current && <p className="about-current-year"><span>{text.year}</span> <strong>{year}</strong></p>}
            <ol>
              {academic.stages.map(stage => {
                const details = lang === "fr" ? stage.periodDetailedFr : stage.periodDetailedEn;
                const active = stage.status === "current";
                return <li key={stage.level} data-level={stage.level} data-status={stage.status} aria-current={stage.status === "current" ? "step" : undefined}
                  style={{ "--step": stage.level - 1 } as React.CSSProperties}>
                  <div className="cinema-timeline-card">
                    <strong>{lang === "fr" ? stage.labelFr : stage.labelEn}</strong>
                    <span className="cinema-timeline-state">{stage.status === "current" ? text.active : stage.status === "upcoming" ? text.next : text.previous}</span>
                    <span className="cinema-timeline-period">{details}</span>
                    {active && <div className="about-year-progress">
                      <label htmlFor="about-year-elapsed">{text.progress}</label>
                      <progress id="about-year-elapsed" max={100} value={academic.progressPercent} />
                    </div>}
                  </div>
                </li>;
              })}
            </ol>
            {academic.isCompleted && (
              <div className="about-graduation" data-academic-outcome={academic.kind}>
                <GraduationCap size={30} aria-hidden="true" />
                <div>
                  <strong>{academic.isGraduated ? text.graduated : text.studiesComplete}</strong>
                  <p>{academic.isGraduated ? academic.graduatedYear : text.graduationPending}</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      <div className="about-personal">
        <section className="about-offline" aria-labelledby="about-offline">
          <h3 className="about-chapter-title" id="about-offline">{text.personal}</h3>
          <AboutClubs />
        </section>
        <section className="about-facts" aria-labelledby="about-facts">
          <h3 className="about-chapter-title" id="about-facts">{text.facts}</h3>
          <AboutCounters />
        </section>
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
