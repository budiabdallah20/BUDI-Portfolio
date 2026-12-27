"use client";

import { useState, type PointerEvent, type ReactNode } from "react";
import { preload } from "react-dom";
import Image from "next/image";
import LangFlag from "@/components/layout/LangFlag";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { homeSectionHref, type HomeVisibility } from "@/config/home-visibility";
import { cairoDayPart, isAvailableInCairo, workLabel, type SiteAvailability } from "@/components/WorkStatus";
import { profile, socialLinks } from "@/data/portfolio";
import { useNow } from "@/hooks/useNow";
import type { Lang } from "@/i18n/dictionaries";
import "./red-entry.css";

const portrait = "/images/general/rebirth-hero-800.webp";
const heroLarge = "/images/general/rebirth-hero-1200.webp";
const compact = "/images/general/rebirth-hero-400.webp";
const portraitAvif = "/images/general/rebirth-hero-800.avif";
const portraitAvifSet = "/images/general/rebirth-hero-400.avif 400w, " + portraitAvif + " 800w, /images/general/rebirth-hero-1200.avif 1200w";
const portraitSizes = "(max-width: 540px) 100vw, 610px";
const fallback = "/images/general/editorial-portrait.webp";
const [givenName, familyName] = profile.displayName.split(" ", 2);
const heroSocials = socialLinks.filter(link => link.external);

function lightPortrait(event: PointerEvent<HTMLDivElement>) {
  if (event.pointerType !== "mouse" || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const stage = event.currentTarget;
  const picture = stage.querySelector(".red-hero-portrait picture");
  if (!picture) return;

  const stageBounds = stage.getBoundingClientRect();
  const pictureBounds = picture.getBoundingClientRect();
  if (event.clientX < pictureBounds.left || event.clientX > pictureBounds.right ||
      event.clientY < pictureBounds.top || event.clientY > pictureBounds.bottom) {
    if (stage.hasAttribute("data-spotlight")) resetPortrait(event);
    return;
  }
  const x = (event.clientX - stageBounds.left) / stageBounds.width;
  const y = (event.clientY - stageBounds.top) / stageBounds.height;
  const lightX = (event.clientX - pictureBounds.left) / pictureBounds.width;
  const lightY = (event.clientY - pictureBounds.top) / pictureBounds.height;

  stage.dataset.spotlight = "";
  stage.style.setProperty("--scene-x", `${x * 100}%`);
  stage.style.setProperty("--scene-y", `${y * 100}%`);
  stage.style.setProperty("--light-x", `${lightX * 100}%`);
  stage.style.setProperty("--light-y", `${lightY * 100}%`);
  stage.style.setProperty("--portrait-x", `${(x - .5) * 12}px`);
  stage.style.setProperty("--portrait-y", `${(y - .5) * 8}px`);
  stage.style.setProperty("--tilt-x", `${(.5 - y) * 5}deg`);
  stage.style.setProperty("--tilt-y", `${(x - .5) * 7}deg`);
  stage.style.setProperty("--name-x", `${(.5 - x) * 8}px`);
  stage.style.setProperty("--name-y", `${(.5 - y) * 6}px`);
}

function resetPortrait(event: PointerEvent<HTMLDivElement>) {
  const stage = event.currentTarget;
  delete stage.dataset.spotlight;
  for (const prop of [
    "--scene-x", "--scene-y", "--light-x", "--light-y", "--portrait-x",
    "--portrait-y", "--tilt-x", "--tilt-y", "--name-x", "--name-y",
  ]) stage.style.removeProperty(prop);
}

const cairoClocks = new Map<Lang, Intl.DateTimeFormat>();
function CairoHeroStatus({ availability }: { availability?: SiteAvailability }) {
  const { lang, t } = useLanguage();
  const time = useNow(60_000);
  let formatter = cairoClocks.get(lang);
  if (!formatter) {
    formatter = new Intl.DateTimeFormat(lang, {
      timeZone: "Africa/Cairo", hour: "2-digit", minute: "2-digit", hourCycle: "h23",
    });
    cairoClocks.set(lang, formatter);
  }
  const greeting = time ? t.hero.dayParts[cairoDayPart(time)] : t.hero.greeting;
  const liveAvailable = time ? isAvailableInCairo(time) : availability?.status === "available";
  const availabilityLabel = workLabel({
    status: liveAvailable ? "available" : "unavailable",
    note: availability?.note ?? "",
    noteFr: availability?.noteFr ?? "",
    until: availability?.until ?? "",
  }, lang, { available: t.hero.available, unavailable: t.hero.unavailable });
  return <>
    <p id="cairo-clock" tabIndex={-1}>
      <span>{lang === "fr" ? "Heure locale" : "Local time"}</span>{" "}
      <time dateTime={time?.toISOString()}>{time ? formatter.format(time) : "–:–"}</time>
    </p>
    <p className="red-hero-greeting">{greeting}</p>
    <p className="red-hero-availability" data-available={liveAvailable || undefined}>
      <span className="red-hero-availability-dot" aria-hidden="true" />{availabilityLabel}
    </p>
  </>;
}

export default function CinematicHero({ visibility, projectCount, notice, availability }: {
  visibility: HomeVisibility;
  projectCount: number;
  notice?: ReactNode;
  availability?: SiteAvailability;
}) {
  const { lang, t } = useLanguage();
  const fr = lang === "fr";
  const [photo, setPhoto] = useState<string | null>(portrait);
  preload(portraitAvif, { as:"image", type:"image/avif", imageSrcSet:portraitAvifSet, imageSizes:portraitSizes, fetchPriority:"high" });
  preload("/fonts/anton-latin-400.woff2", { as:"font", type:"font/woff2", crossOrigin:"anonymous" });
  const destination = visibility.projects ? "#projects" : visibility.about ? "#about" : visibility.contact ? "#contact" : "#services";
  const destinationLabel = destination === "#about" ? (fr ? "Découvrir mon parcours" : "Read my story")
    : destination === "#projects" ? (fr ? "Voir mes projets" : "View my work") : destination === "#contact" ? t.nav.contact : t.nav.services;

  return (
    <section id="home" className="cinema-hero red-hero" aria-labelledby="hero-heading">
      <div className="red-hero-inner" onPointerMove={lightPortrait} onPointerLeave={resetPortrait}>
        <div className="rebirth-scene-light" aria-hidden="true" />
        <h1 id="hero-heading" className="rebirth-hero-name" tabIndex={-1}>
          <span>{givenName}</span>{" "}<span>{familyName}</span>
        </h1>
        <figure className="red-hero-portrait">
          {photo && <>
            <picture>
              {photo === portrait && <>
                <source type="image/avif" srcSet={portraitAvifSet} sizes={portraitSizes} />
                <source srcSet={`${compact} 400w, ${portrait} 800w, ${heroLarge} 1200w`} sizes={portraitSizes} />
              </>}
              <Image src={photo} width={800} height={759} data-rebirth-portrait
                loading="eager" fetchPriority="high" unoptimized alt={t.hero.photoAlt}
                onError={() => setPhoto(photo === portrait ? fallback : null)} />
            </picture>
            <picture className="rebirth-portrait-light" aria-hidden="true">
              {photo === portrait && <>
                <source type="image/avif" srcSet={portraitAvifSet} sizes={portraitSizes} />
                <source srcSet={`${compact} 400w, ${portrait} 800w, ${heroLarge} 1200w`} sizes={portraitSizes} />
              </>}
              <Image src={photo} width={800} height={759} loading="eager" unoptimized alt="" />
            </picture>
          </>}
        </figure>

        <div className="red-hero-docket">
          <a href={profile.locationHref} target="_blank" rel="noopener noreferrer">
            <LangFlag lang="ar" />
            <Image src="/icons/suez.png" width={17} height={12} alt="" />
            {fr ? "Suez, Égypte" : "Suez, Egypt"}
          </a>
          <CairoHeroStatus availability={availability} />
        </div>
        <p className="red-hero-role">{t.hero.roles[1].title}</p>
        <p className="red-hero-introduction" aria-hidden="true">{fr ? "Moi, c’est" : "I’m"}</p>

        <ul className="rebirth-hero-socials" aria-label={fr ? "Réseaux sociaux" : "Social profiles"}>
          {heroSocials.map(link => <li key={link.label}>
            <a href={link.href} aria-label={link.label} title={link.label} target="_blank" rel="noopener noreferrer"
              data-social={link.label}>
              {link.image && <span aria-hidden="true" style={{ maskImage: `url(${link.image})` }} />}
            </a>
          </li>)}
        </ul>
        <a className="red-hero-primary" href={homeSectionHref(destination, visibility)}>{destinationLabel}</a>
        {visibility.projects && <a className="rebirth-project-count" href={homeSectionHref("#projects", visibility)}>
          <strong>{new Intl.NumberFormat(lang, { minimumIntegerDigits: 2 }).format(projectCount)}</strong>
          <span>{fr ? "Projets" : "Projects"}</span>
        </a>}
        {notice && <div className="rebirth-hero-notice">{notice}</div>}
      </div>
    </section>
  );
}
