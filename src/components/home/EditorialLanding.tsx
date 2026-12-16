"use client";

import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Anton, Onest } from "next/font/google";
import dynamic from "next/dynamic";
import ErrorReporter from "@/components/ErrorReporter";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { availabilityFromSettings } from "@/components/WorkStatus";
import Certificates from "@/components/sections/Certificates";
import { publishedCredentials } from "@/data/certificate-archive";
import CinematicContact from "@/components/sections/CinematicContact";
import SupportEntry from "@/components/sections/SupportEntry";
import CinematicFooter from "@/components/layout/CinematicFooter";
import { isHomeAnchorVisible, type HomeVisibility } from "@/config/home-visibility";
import { navLinks, profile } from "@/data/portfolio";
import type { RemoteContent } from "@/lib/content";
import type { AcademicStatus } from "@/lib/education";
import EditorialLoader from "./EditorialLoader";
import WelcomeToast from "./WelcomeToast";
import CinematicNavbar from "./CinematicNavbar";
import CinematicHero from "./CinematicHero";
import CinematicAbout from "./CinematicAbout";
import CinematicServices from "./CinematicServices";
import EditorialProjects from "@/components/sections/EditorialProjects";
import EditorialSkills from "@/components/sections/EditorialSkills";
import { useEditorialWorkAnchor } from "./useEditorialWorkAnchor";
import { useEditorialChapters } from "./useEditorialChapters";
import { publishedProjectCount } from "./cinematic-counts";
import { BookmarkNotice, SurpriseMe, useBookmark } from "./ExploreTools";
import type { Destination } from "@/lib/explore-sections";
import type { Localized } from "@/data/human-side";
import { publicHttpsUrl } from "@/data/human-side";
import { showcaseProjects, projectSlug } from "@/data/showcase-projects";
import { editorialSkills } from "@/data/editorial-skills";
import "./cinematic.css";
import "./cinematic-developed.css";
import "./beyond-ordinary.css";
import "./refinement-sections.css";

const RealtimeRefresh = dynamic(() => import("./RealtimeRefresh"), { ssr: false });

const anton = Anton({ subsets: ["latin"], weight: "400", display: "swap", variable: "--cinema-anton" });
const onest = Onest({ subsets: ["latin"], weight: ["400", "500", "600"], display: "swap", variable: "--cinema-onest" });

const aboutPortraitPath = "/images/general/about-cafe-20261023.webp";
const personalAnchors: Record<string, string> = {
  "#father-prayer": "#contact", "#support": "#contact",
  "#my-setup": "#about", "#budi-code": "#about", "#life-in-frames": "#skills",
};
const chapters = [
  ...navLinks.flatMap(link => link.id === "about"
    ? [link, { id: "my-setup", href: "#my-setup" }, { id: "budi-code", href: "#budi-code" }]
    : link.id === "skills" ? [link, { id: "life-in-frames", href: "#life-in-frames" }] : [link]),
  { id: "support", href: "#support" }, { id: "father-prayer", href: "#father-prayer" }, { id: "footer", href: "#footer" },
];
const discovery: readonly Destination[] = [
  { id: "about", label: { en: "About", fr: "À propos" } },
  { id: "my-setup", label: { en: "My Setup", fr: "Mon espace de travail" } },
  { id: "budi-code", label: { en: "The BUDI Code", fr: "The BUDI Code" } },
  { id: "services", label: { en: "Services", fr: "Services" } },
  { id: "projects", label: { en: "Projects", fr: "Projets" } },
  { id: "skills", label: { en: "Skills", fr: "Compétences" } },
  { id: "life-in-frames", label: { en: "Life in Frames", fr: "Instants en images" } },
  { id: "certificates", label: { en: "Certificates", fr: "Certificats" } },
];

export default function EditorialLanding({ content, visibility, academic, year, personal }: {
  content: RemoteContent | null;
  visibility: HomeVisibility;
  academic: AcademicStatus;
  year: string;
  personal: { now: ReactNode; prayer: ReactNode; gallery: ReactNode; learning: readonly Localized[] };
}) {
  const { lang } = useLanguage();
  const fr = lang === "fr";
  const [entered, setEntered] = useState(false);
  const [animateEntrance, setAnimateEntrance] = useState(false);
  const complete = useCallback((playEntrance: boolean) => {
    setAnimateEntrance(playEntrance && !location.hash && window.scrollY < window.innerHeight / 2);
    setEntered(true);
  }, []);
  const page = useRef<HTMLDivElement>(null);
  const header = useRef<HTMLElement>(null);
  const hasGallery = Boolean(personal.gallery);
  const visibleLinks = chapters.filter(link => {
    if (link.id === "life-in-frames") return hasGallery;
    return link.id === "support" ? visibility.contact : isHomeAnchorVisible(link.href, visibility);
  });
  const chapterKey = visibleLinks.map(link => link.id).join("|");
  const { anchor, floating } = useEditorialChapters(page, header, chapterKey, entered);
  const destinations = useMemo(() => discovery.filter(({ id }) =>
    id === "life-in-frames" ? hasGallery : id === "my-setup" || id === "budi-code" ? visibility.about :
      (id !== "certificates" || publishedCredentials.length > 0) && isHomeAnchorVisible("#" + id, visibility)),
  [hasGallery, visibility]);
  const bookmark = useBookmark(anchor, entered, destinations);
  useEditorialWorkAnchor(entered && (visibility.projects || visibility.skills));

  useLayoutEffect(() => {
    try { localStorage.removeItem("budi-cinematic-appearance"); } catch { /* Storage is optional. */ }
  }, []);

  useEffect(() => {
    if (!entered || window.scrollY > 1) return;
    const hash = window.location.hash;
    const chapter = chapters.find(link => link.id !== "home" && link.href === hash);
    const target = chapter && document.getElementById(chapter.id);
    if (!target || !page.current?.contains(target)) return;
    const frame = requestAnimationFrame(() => target.scrollIntoView({ block: "start", behavior: "instant" }));
    return () => cancelAnimationFrame(frame);
  }, [entered]);

  const email = content?.settings?.contactEmail || profile.email;
  const projects = publishedProjectCount(content, lang);
  const commands = useMemo(() => {
    const fr = lang === "fr";
    return [
      ...(visibility.projects ? showcaseProjects(content, lang).flatMap(project => {
        const keywords = project.tech.join(" ");
        const repo = publicHttpsUrl(project.repo);
        const demo = !project.demoComingSoon && publicHttpsUrl(project.demo);
        return [
          { label: project.title, href: `/${lang}/projects/${encodeURIComponent(projectSlug(project))}`, keywords },
          ...(repo ? [{ label: `${project.title} · ${fr ? "Dépôt" : "Repository"}`, href: repo, keywords: keywords + " GitHub source" }] : []),
          ...(demo ? [{ label: `${project.title} · ${fr ? "Démo" : "Live demo"}`, href: demo, keywords: keywords + " website" }] : []),
        ];
      }) : []),
      ...(visibility.skills ? editorialSkills(content, lang).map(skill => ({ label: skill.name, href: "#" + skill.anchor, keywords: skill.technology })) : []),
    ];
  }, [content, lang, visibility.projects, visibility.skills]);
  const availability = availabilityFromSettings(content?.settings ?? null);
  const connected = content !== null;

  useEffect(() => {
    if (!connected || ["localhost", "127.0.0.1", "::1", "[::1]"].includes(location.hostname)) return;
    try {
      if (sessionStorage.getItem("budi-visit-sent")) return;
      sessionStorage.setItem("budi-visit-sent", "1");
    } catch {
      return;
    }
    void fetch("/api/engagement/visit", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: "site" }),
    }).catch(() => undefined);
  }, [connected]);

  return (
    <div ref={page} className={`cinema-page ${anton.variable} ${onest.variable}`} data-entered={entered} data-entrance={animateEntrance}>
      {entered && <RealtimeRefresh />}
      <ErrorReporter />
      {!entered && <EditorialLoader onReady={complete} />}
      {entered && bookmark.destination && <BookmarkNotice lang={lang} id={bookmark.destination} dismiss={bookmark.dismiss} clear={bookmark.clear} />}
      <noscript><style>{".cinema-loader{display:none!important}.cinema-burger{display:none!important}.cinema-header{position:relative!important}.cinema-header-inner{display:flex!important;flex-wrap:wrap}.cinema-desktop{display:flex!important;flex-wrap:wrap}.cinema-scene{padding-block-start:1rem!important}"}</style></noscript>
      <div data-cinematic-page-content>
        <a className="cinema-skip" href="#content">{fr ? "Aller au contenu" : "Skip to content"}</a>
        {entered && bookmark.loaded && !bookmark.returning && <WelcomeToast />}

        <CinematicNavbar header={header} floating={floating} anchor={personalAnchors[anchor] ?? anchor} visibility={visibility} commands={commands} email={email} />
        <main id="content" tabIndex={-1}>
          {content?.settings?.maintenance && <p className="cinema-maintenance">{fr ? "Site en maintenance" : "Site maintenance in progress"}</p>}
          <CinematicHero entered={entered} visibility={visibility} email={email} now={personal.now}
            explore={<SurpriseMe lang={lang} active={anchor} destinations={[...destinations, { id: "budi-now", label: { en: "Currently Building", fr: "En développement" } }]} />}
            availability={content?.settings?.workStatus ? availability : undefined}
            projects={projects} certificates={publishedCredentials.length} />

          {visibility.about && <CinematicAbout academic={academic} email={email} image={content?.settings?.aboutImage || aboutPortraitPath}
            learning={personal.learning} contactHref={visibility.contact ? "#contact" : "mailto:" + email} projectsVisible={visibility.projects} />}
          <CinematicServices content={content} visibility={visibility} email={email} />
          {visibility.projects && <EditorialProjects content={content} />}
          {visibility.skills && <EditorialSkills content={content} />}
          {personal.gallery}
          {visibility.certificates && <Certificates />}
          {visibility.contact && <CinematicContact email={email} availability={content?.settings?.workStatus ? availability : undefined} />}
          {visibility.contact && <SupportEntry lang={lang} />}
          {!visibility.footer && personal.prayer}
        </main>
      </div>
      {visibility.footer && <CinematicFooter academic={academic} year={year} visibility={visibility}>{personal.prayer}</CinematicFooter>}
    </div>
  );
}
