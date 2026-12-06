"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState, type MouseEvent } from "react";
import { Anton, Onest } from "next/font/google";
import dynamic from "next/dynamic";
import ErrorReporter from "@/components/ErrorReporter";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { availabilityFromSettings, paymentsFromSettings } from "@/components/WorkStatus";
import Certificates from "@/components/sections/Certificates";
import { publishedCredentials } from "@/data/certificate-archive";
import CinematicContact from "@/components/sections/CinematicContact";
import CinematicSupport from "@/components/sections/CinematicSupport";
import CinematicFooter from "@/components/layout/CinematicFooter";
import { isHomeAnchorVisible, type HomeVisibility } from "@/config/home-visibility";
import { navLinks, profile } from "@/data/portfolio";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import type { RemoteContent } from "@/lib/content";
import type { AcademicStatus } from "@/lib/education";
import { getLenis } from "@/lib/smooth-scroll";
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
import "./cinematic.css";
import "./cinematic-developed.css";

const RealtimeRefresh = dynamic(() => import("./RealtimeRefresh"), { ssr: false });
const SmoothScroll = dynamic(() => import("./SmoothScroll"), { ssr: false });

const anton = Anton({ subsets: ["latin"], weight: "400", display: "swap", variable: "--cinema-anton" });
const onest = Onest({ subsets: ["latin"], weight: ["400", "500", "600"], display: "swap", variable: "--cinema-onest" });

const aboutPortraitPath = "/images/general/about-cafe-20261023.webp";
const chapters = [...navLinks.filter(link => link.id !== "contact"),
  { id: "contact", href: "#contact" }, { id: "support", href: "#support" }, { id: "footer", href: "#footer" }];

export default function EditorialLanding({ content, visibility, instaPayHref, academic, year }: {
  content: RemoteContent | null;
  visibility: HomeVisibility;
  instaPayHref?: string;
  academic: AcademicStatus;
  year: string;
}) {
  const { lang } = useLanguage();
  const fr = lang === "fr";
  const reducedMotion = useReducedMotion();
  const [entered, setEntered] = useState(false);
  const [animateEntrance, setAnimateEntrance] = useState(false);
  const complete = useCallback((playEntrance: boolean) => {
    setAnimateEntrance(playEntrance && !location.hash && window.scrollY < window.innerHeight / 2);
    setEntered(true);
  }, []);
  const page = useRef<HTMLDivElement>(null);
  const header = useRef<HTMLElement>(null);
  const visibleLinks = chapters.filter(link => link.id === "support" ? visibility.contact : isHomeAnchorVisible(link.href, visibility));
  const chapterKey = visibleLinks.map(link => link.id).join("|");
  const { anchor, floating } = useEditorialChapters(page, header, chapterKey, entered);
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
  const availability = availabilityFromSettings(content?.settings ?? null);
  const payments = paymentsFromSettings(content?.settings ?? null);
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

  function followAnchor(event: MouseEvent<HTMLElement>) {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    if (!(event.target instanceof Element)) return;
    const hash = event.target.closest("a")?.getAttribute("href");
    if (!hash?.startsWith("#")) return;
    const target = document.getElementById(hash.slice(1));
    if (!target) return;
    const lenis = getLenis();
    if (!lenis || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    event.preventDefault();
    if (location.hash !== hash) history.pushState(null, "", hash);
    lenis.scrollTo(target, { duration: 1.05 });
    target.focus({ preventScroll: true });
  }

  return (
    <div ref={page} className={`cinema-page ${anton.variable} ${onest.variable}`} data-entered={entered} data-entrance={animateEntrance}>
      {entered && <RealtimeRefresh />}
      <ErrorReporter />
      {entered && !reducedMotion && <SmoothScroll ready />}
      {!entered && <EditorialLoader onReady={complete} />}
      {entered && <WelcomeToast />}
      <noscript><style>{".cinema-loader{display:none!important}.cinema-burger{display:none!important}.cinema-header{position:relative!important}.cinema-header-inner{display:flex!important;flex-wrap:wrap}.cinema-desktop{display:flex!important;flex-wrap:wrap}.cinema-scene{padding-block-start:1rem!important}"}</style></noscript>
      <div data-cinematic-page-content>
        <a className="cinema-skip" href="#content">{fr ? "Aller au contenu" : "Skip to content"}</a>

        <CinematicNavbar header={header} floating={floating} anchor={anchor === "#support" ? "#contact" : anchor} visibility={visibility}
          onAnchor={followAnchor} />
        <main id="content" tabIndex={-1}>
          {content?.settings?.maintenance && <p className="cinema-maintenance">{fr ? "Site en maintenance" : "Site maintenance in progress"}</p>}
          <div onClick={followAnchor}>
            <CinematicHero entered={entered} visibility={visibility} email={email}
              availability={content?.settings?.workStatus ? availability : undefined}
              projects={projects} certificates={publishedCredentials.length} />
          </div>

          {visibility.about && <CinematicAbout academic={academic} email={email} image={content?.settings?.aboutImage || aboutPortraitPath}
            contactHref={visibility.contact ? "#contact" : "mailto:" + email} projectsVisible={visibility.projects} />}
          <CinematicServices content={content} visibility={visibility} email={email} />
          {visibility.projects && <EditorialProjects content={content} />}
          {visibility.skills && <EditorialSkills content={content} />}
          {visibility.certificates && <Certificates />}
          {visibility.contact && <CinematicContact email={email} availability={content?.settings?.workStatus ? availability : undefined} />}
          {visibility.contact && <CinematicSupport payments={payments} wallet={content?.settings?.vodafoneNumber} instaPayHref={instaPayHref} />}
        </main>
      </div>
      {visibility.footer && <CinematicFooter academic={academic} year={year} visibility={visibility} />}
    </div>
  );
}
