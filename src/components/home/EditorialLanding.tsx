"use client";

import { memo, useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Onest } from "next/font/google";
import dynamic from "next/dynamic";
import { MessageCircle } from "lucide-react";
import ErrorReporter from "@/components/ErrorReporter";
import type { SiteAvailability } from "@/components/WorkStatus";
import { useLanguage } from "@/components/providers/LanguageProvider";
import Certificates from "@/components/sections/Certificates";
import CinematicContact from "@/components/sections/CinematicContact";
import SupportEntry from "@/components/sections/SupportEntry";
import CinematicFooter from "@/components/layout/CinematicFooter";
import { useCinematicReveals } from "./useCinematicReveals";
import { isHomeAnchorVisible, type HomeVisibility } from "@/config/home-visibility";
import { navLinks, profile } from "@/data/portfolio";
import type { RemoteContent } from "@/lib/content";
import type { AcademicStatus } from "@/lib/education";
import EditorialLoader from "./EditorialLoader";
import CinematicNavbar from "./CinematicNavbar";
import CinematicHero from "./CinematicHero";
import PortfolioPointer from "./PortfolioPointer";
import CinematicAbout from "./CinematicAbout";
import CinematicServices from "./CinematicServices";
import EditorialProjects from "@/components/sections/EditorialProjects";
import EditorialSkills from "@/components/sections/EditorialSkills";
import { useEditorialWorkAnchor } from "./useEditorialWorkAnchor";
import { useEditorialChapters } from "./useEditorialChapters";
import SiteWelcome from "./SiteWelcome";
import type { Localized } from "@/data/human-side";
import { publicHttpsUrl } from "@/data/human-side";
import { showcaseProjects, projectSlug } from "@/data/showcase-projects";
import { editorialSkills } from "@/data/editorial-skills";
import { BudiSound } from "@/components/intelligence/BudiSound";
import "./cinematic.css";
import "./cinematic-developed.css";
import "./beyond-ordinary.css";
import "./refinement-sections.css";
import "./living-hero.css";
import "@/components/intelligence/intelligence.css";

const RealtimeRefresh = dynamic(() => import("./RealtimeRefresh"), { ssr: false });
const AskBudi = dynamic(() => import("@/components/intelligence/AskBudi"), { ssr: false });

const onest = Onest({ subsets: ["latin"], display: "swap", variable: "--cinema-onest", preload: false });
const About = memo(CinematicAbout);
const Services = memo(CinematicServices);
const Projects = memo(EditorialProjects);
const Skills = memo(EditorialSkills);

const personalAnchors: Record<string, string> = {
  "#father-prayer": "#contact", "#support": "#contact",
  "#about-approach": "#services", "#footer": "#contact", "#life-in-frames": "#about",
};
const chapters = [
  ...navLinks.flatMap(link => link.id === "home"
    ? [link, { id: "signature", href: "#signature" }]
    : link.id === "about"
    ? [link, { id: "life-in-frames", href: "#life-in-frames" }]
    : link.id === "services"
    ? [link, { id: "about-approach", href: "#about-approach" }]
    : link.id === "skills"
    ? [link, { id: "milestones", href: "#milestones" }]
    : [link]),
  { id: "support", href: "#support" }, { id: "footer", href: "#footer" }, { id: "father-prayer", href: "#father-prayer" },
];

export default function EditorialLanding({ content, deferredContent, visibility, academic, year, personal, intelligence, connectQr, availability }: {
  content: RemoteContent | null;
  deferredContent: boolean;
  visibility: HomeVisibility;
  academic: AcademicStatus;
  year: string;
  personal: { now: ReactNode; prayer: ReactNode; gallery: ReactNode; milestones: ReactNode; learning: readonly Localized[] };
  intelligence: { emailNotifications: "test" | "live" | null; sound: boolean };
  connectQr: string;
  availability: SiteAvailability;
}) {
  const { lang } = useLanguage();
  const fr = lang === "fr";
  const [entered, setEntered] = useState(false);
  const [chatRequest, setChatRequest] = useState(0);
  const chatTrigger = useRef<HTMLButtonElement>(null);
  const navigatedDuringIntro = useRef(false);
  const [animateEntrance, setAnimateEntrance] = useState(false);
  const complete = useCallback((playEntrance: boolean) => {
    setAnimateEntrance(playEntrance && !location.hash && window.scrollY < window.innerHeight / 2);
    setEntered(true);
  }, []);
  const page = useRef<HTMLDivElement>(null);
  useCinematicReveals(page);
  const header = useRef<HTMLElement>(null);
  const hasGallery = Boolean(personal.gallery);
  const visibleLinks = chapters.filter(link => {
    if (link.id === "life-in-frames") return hasGallery;
    if (link.id === "signature" || link.id === "my-setup") return visibility.about;
    if (link.id === "about-approach") return true;
    if (link.id === "milestones") return Boolean(personal.milestones);
    if (link.id === "footer") return visibility.footer;
    return link.id === "support" ? visibility.contact : isHomeAnchorVisible(link.href, visibility);
  });
  const chapterKey = visibleLinks.map(link => link.id).join("|");
  const { anchor, floating } = useEditorialChapters(page, header, chapterKey, entered);
  useEditorialWorkAnchor(entered && (visibility.projects || visibility.skills));

  useEffect(() => {
    if (entered) return;
    const markNavigation = () => { navigatedDuringIntro.current = true; };
    window.addEventListener("wheel", markNavigation, { passive: true });
    window.addEventListener("touchmove", markNavigation, { passive: true });
    window.addEventListener("pointerdown", markNavigation, { passive: true });
    window.addEventListener("keydown", markNavigation);
    return () => {
      window.removeEventListener("wheel", markNavigation);
      window.removeEventListener("touchmove", markNavigation);
      window.removeEventListener("pointerdown", markNavigation);
      window.removeEventListener("keydown", markNavigation);
    };
  }, [entered]);

  useEffect(() => {
    if (!entered || navigatedDuringIntro.current) return;
    const navigation = performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming | undefined;
    if (navigation?.type === "back_forward") return;
    const hash = window.location.hash;
    const chapterId = chapters.find(link => link.id !== "home" && link.href === hash)?.id;
    const target = chapterId && document.getElementById(chapterId);
    if (!target || !page.current?.contains(target)) return;
    const frame = requestAnimationFrame(() => target.scrollIntoView({ block: "start", behavior: "instant" }));
    return () => cancelAnimationFrame(frame);
  }, [entered]);

  const email = content?.settings?.contactEmail || profile.email;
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
  const projectCount = visibility.projects ? showcaseProjects(content, lang).length : 0;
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
    <div ref={page} className={`cinema-page red-chapter ${onest.variable}`} data-entered={entered} data-entrance={animateEntrance}>
      {entered && <RealtimeRefresh deferred={deferredContent} />}
      {entered && <PortfolioPointer />}
      <ErrorReporter />
      {!entered && <EditorialLoader onReady={complete} />}
      <noscript><style>{".cinema-loader{display:none!important}.cinema-burger{display:none!important}.cinema-header{position:relative!important}.cinema-header-inner{display:flex!important;flex-wrap:wrap}.cinema-desktop{display:flex!important;flex-wrap:wrap}.cinema-scene{padding-block-start:1rem!important}.cinema-signature-name{animation:none!important}"}</style></noscript>
      <div data-cinematic-page-content>
        <a className="cinema-skip" href="#content">{fr ? "Aller au contenu" : "Skip to content"}</a>

        <CinematicNavbar header={header} floating={floating} anchor={anchor === "#signature" ? "#about" : (personalAnchors[anchor] ?? anchor)} visibility={visibility} commands={commands} email={email} connectQr={connectQr} connectReady={entered} milestones={Boolean(personal.milestones)} />
        <main id="content" tabIndex={-1}>
          {content?.settings?.maintenance && <p className="cinema-maintenance">{fr ? "Site en maintenance" : "Site maintenance in progress"}</p>}
          <CinematicHero visibility={visibility} projectCount={projectCount} availability={availability}
            notice={entered ? <SiteWelcome lang={lang} target={visibility.projects ? "projects" : visibility.about ? "about" : "services"} /> : undefined} />
          {visibility.about && <div id="signature" className="rebirth-anchor" aria-hidden="true" />}
          {visibility.about && <About academic={academic} email={email}
            contactHref={visibility.contact ? "#contact" : "mailto:" + email} projectsVisible={visibility.projects} />}
          {personal.gallery}
          <Services content={content} visibility={visibility} email={email} learning={personal.learning} />
          {visibility.projects && <Projects content={content} ready={entered} />}
          {visibility.skills && <Skills content={content} />}
          {personal.milestones}
          {visibility.certificates && <Certificates />}
          {visibility.contact && <CinematicContact email={email} availability={availability} />}
          {visibility.contact && <SupportEntry lang={lang} />}
          {!visibility.footer && personal.prayer}
        </main>
      </div>
      {visibility.footer && <CinematicFooter year={year} visibility={visibility}>{personal.prayer}</CinematicFooter>}
      {entered && <div className="ask-dock">
        {intelligence.sound && <BudiSound />}
        <button ref={chatTrigger} type="button" className="ask-launch" aria-haspopup="dialog"
          aria-controls={chatRequest ? "ask-budi" : undefined} onClick={() => setChatRequest(count => count + 1)}>
          <MessageCircle aria-hidden="true" size={19} /> Ask BUDI
        </button>
        {chatRequest > 0 && <AskBudi emailNotifications={intelligence.emailNotifications} opener={chatTrigger} openRequest={chatRequest} />}
      </div>}
    </div>
  );
}
