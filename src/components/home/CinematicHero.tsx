"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import Image from "next/image";

import { useLanguage } from "@/components/providers/LanguageProvider";
import { type SiteAvailability, workDeadlineSuffix, workLabel } from "@/components/WorkStatus";
import { homeSectionHref, type HomeVisibility } from "@/config/home-visibility";
import { heroCopy, profile, socialLinks } from "@/data/portfolio";
import { useNow } from "@/hooks/useNow";
import { HeroGreeting } from "./HeroPresence";
import CinematicCount from "./CinematicCount";
import { useCinematicDepth } from "./useCinematicDepth";

const portraitPath = "/images/general/editorial-portrait-refined.webp";
const compactPortraitPath = "/images/general/editorial-portrait-refined-480.webp";
const fallbackPortrait = "/images/general/editorial-portrait.webp";

function delay(value: number): CSSProperties {
  return { "--entrance-delay": `${value}ms` } as CSSProperties;
}

function Status({ availability }: { availability?: SiteAvailability }) {
  const { lang, t } = useLanguage();
  const now = useNow(60_000);
  const time = now && new Intl.DateTimeFormat(lang, {
    timeZone: "Africa/Cairo", hour: "2-digit", minute: "2-digit", hourCycle: "h23",
  }).format(now);

  return <div className="cinema-status cinema-rise" style={delay(400)}>
    <a href={profile.locationHref} target="_blank" rel="noopener noreferrer">{lang === "fr" ? "Suez, Égypte" : "Suez, Egypt"}</a>
    <p id="cairo-clock" tabIndex={-1}>{lang === "fr" ? "Heure locale" : "Local time"} <time dateTime={now?.toISOString()}>{time ?? "—:—"}</time></p>
    {availability && <p className="cinema-availability" data-available={availability.status === "available"}>
      <span className="cinema-availability-dot" aria-hidden="true" />
      <span>{workLabel(availability, lang, t.hero)}{workDeadlineSuffix(availability, lang)}</span>
    </p>}
  </div>;
}

export default function CinematicHero({ entered, visibility, email, availability, projects, certificates, now, explore }: {
  entered: boolean;
  visibility: HomeVisibility;
  email: string;
  availability?: SiteAvailability;
  projects: number;
  certificates: number | null;
  now?: React.ReactNode;
  explore?: React.ReactNode;
}) {
  const { lang, t } = useLanguage();
  const fr = lang === "fr";
  const [photo, setPhoto] = useState<string | null>(portraitPath);
  const section = useRef<HTMLElement>(null);
  const art = useRef<HTMLDivElement>(null);
  const role = t.hero.roles[1];
  const roleLines = fr ? ["Développeur", "Frontend"] : role.title.split(" ");
  const links = socialLinks.filter(link => /^(https:\/\/|mailto:)/i.test(link.href))
    .map(link => link.label === "Email" ? { ...link, href: `mailto:${email}`, label: "Gmail" } : link);

  useEffect(() => {
    const node = section.current;
    if (!entered || !node) return;
    const motion = matchMedia("(prefers-reduced-motion: no-preference) and (min-width: 1024px) and (pointer: fine)");
    let frame = 0;
    let visible = false;
    const paint = () => {
      frame = 0;
      const distance = Math.max(0, Math.min(22, window.scrollY * .06));
      node.style.setProperty("--name-drift", `${-distance}px`);
      node.style.setProperty("--portrait-drift", `${-distance * .36}px`);
    };
    const queue = () => {
      if (!frame && visible && !document.hidden && motion.matches) frame = requestAnimationFrame(paint);
    };
    const syncVisibility = () => {
      node.toggleAttribute("data-motion-paused", !visible || document.hidden);
      queue();
    };
    const visibilityObserver = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      syncVisibility();
    });
    const sync = () => {
      if (!motion.matches) {
        cancelAnimationFrame(frame);
        frame = 0;
        node.style.removeProperty("--name-drift");
        node.style.removeProperty("--portrait-drift");
      } else queue();
    };
    visibilityObserver.observe(node);
    window.addEventListener("scroll", queue, { passive: true });
    motion.addEventListener("change", sync);
    document.addEventListener("visibilitychange", syncVisibility);
    return () => {
      cancelAnimationFrame(frame);
      visibilityObserver.disconnect();
      window.removeEventListener("scroll", queue);
      motion.removeEventListener("change", sync);
      document.removeEventListener("visibilitychange", syncVisibility);
      node.removeAttribute("data-motion-paused");
      node.style.removeProperty("--name-drift");
      node.style.removeProperty("--portrait-drift");
    };
  }, [entered]);

  useCinematicDepth(section, art, 6);

  function social(link: (typeof links)[number]) {
    if (!link.image) return <a key={link.label} href={link.href} aria-label={link.label} data-tooltip={link.label}
      target={link.external ? "_blank" : undefined} rel={link.external ? "noopener noreferrer" : undefined}>{link.label}</a>;
    return <a key={link.label} href={link.href} aria-label={link.label} data-tooltip={link.label} data-brand={link.label}
      style={{ "--social-color": link.badgeColor, "--social-mark": `url("${link.image}")` } as CSSProperties}
      target={link.external ? "_blank" : undefined} rel={link.external ? "noopener noreferrer" : undefined}>
      <span className="cinema-social-symbol" aria-hidden="true">
        <span className="cinema-social-mark" />
        {link.label === "Gmail" && <Image src={link.image} width={19} height={19} alt="" />}
      </span>
    </a>;
  }
  return (
    <section ref={section} id="home" className="cinema-hero" aria-labelledby="hero-heading">
      <div className="cinema-scene">
        <div className="cinema-role">
          <p className="cinema-role-heading">
            <span className="sr-only">{role.title}</span>
            {roleLines.map((line, index) => <span className="cinema-role-mask" key={line} aria-hidden="true">
              <span style={delay(200 + index * 80)}>{line}</span>
            </span>)}
          </p>
          <HeroGreeting locale={lang} />
          {now}
        </div>

        <Status availability={availability} />

        <div ref={art} className="cinema-stage">
          <div className="cinema-stage-light" aria-hidden="true" />
          <h1 id="hero-heading" tabIndex={-1}>
            <span className="sr-only">{profile.name}</span>
            <span className="cinema-name" aria-hidden="true"><span className="cinema-name-pointer">
              {profile.displayName.split(" ").map((line, row) => <span className="cinema-name-line" key={line}>
                {Array.from(line, (letter, index) => <span className="cinema-letter" key={index} style={delay(row * 240 + index * 52)}>{letter}</span>)}
              </span>)}
              <span className="cinema-name-glint">
                {profile.displayName.split(" ").map(line => <span className="cinema-name-line" key={line}>
                  {Array.from(line, (letter, index) => <span key={index}>{letter}</span>)}
                </span>)}
              </span>
            </span></span>
          </h1>
          {photo && <figure className="cinema-portrait">
            <div className="cinema-portrait-depth">
              <picture>
                {photo === portraitPath && <source media="(max-width: 767px)" sizes="91vw" srcSet={`${compactPortraitPath} 480w, ${portraitPath} 800w`} />}
                <Image className="cinema-portrait-image" src={photo} width={800} height={759}
                  loading="eager" fetchPriority="high" unoptimized alt={t.hero.photoAlt}
                  onError={() => setPhoto(photo === portraitPath ? fallbackPortrait : null)} />
              </picture>
            </div>
          </figure>}
          {photo && <div className="cinema-base" aria-hidden="true" />}
        </div>

        <div className="cinema-actions">
          <div className="cinema-action-links cinema-rise" style={delay(550)}>
            <a className="cinema-primary" href={homeSectionHref(heroCopy.secondaryCta.href, visibility)}>
              {fr ? "Explorer les projets" : "Explore projects"}
            </a>
            {explore}
          </div>
          <a className="cinema-scroll cinema-rise" style={delay(900)} href={homeSectionHref("#about", visibility)}>
            {fr ? "Défiler pour découvrir" : "Scroll to explore"}
          </a>
        </div>

        <nav className="cinema-socials cinema-rise" aria-label={t.hero.socials} style={delay(550)}>
          {links.map(social)}
        </nav>

        <dl className="cinema-stats cinema-rise" style={delay(650)}>
          <div><dt><a href={homeSectionHref("#projects", visibility)}>{t.nav.projects}</a></dt>
            <dd><CinematicCount value={projects} entered={entered} /></dd></div>
          {visibility.certificates && <div><dt><a href="#certificates">{t.nav.certificates}</a></dt>
            <dd><CinematicCount value={certificates} entered={entered} /></dd></div>}
        </dl>
      </div>
    </section>
  );
}
