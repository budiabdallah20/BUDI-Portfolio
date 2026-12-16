"use client";

import { useRef, type ReactNode } from "react";
import Image from "next/image";

import BrandSignature from "@/components/BrandSignature";
import { FooterDetails } from "@/components/personal/BeyondOrdinary";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { useCinematicReveals } from "@/components/home/useCinematicReveals";
import { homeSectionHref, isHomeAnchorVisible, type HomeVisibility } from "@/config/home-visibility";
import { navLinks, personal, profile, socialLinks } from "@/data/portfolio";
import type { AcademicStatus } from "@/lib/education";
import "../sections/cinematic-finale.css";

export default function CinematicFooter({ academic, year, visibility, children }: {
  academic: AcademicStatus; year: string; visibility: HomeVisibility; children: ReactNode;
}) {
  const { lang, t } = useLanguage();
  const fr = lang === "fr";
  const root = useRef<HTMLElement>(null);
  const current = academic.stages.find(stage => stage.status === "current");
  const school = personal.education[0];
  useCinematicReveals(root);

  return <footer ref={root} id="footer" className="finale-footer" aria-label={fr ? "Pied de page" : "Footer"}>
    <div className="cinema-section-inner">
      <div className="finale-signature">
        <div className="finale-signature-brand" data-cinema-reveal="picture">
          <BrandSignature variant="expanded" />
          <p>{profile.name}<span>{t.hero.roles[1].title}</span></p>
        </div>
        <figure className="finale-portrait" data-cinema-reveal="picture">
          <Image src="/images/general/contact-editorial-portrait.webp" alt={t.hero.photoAlt} width={780} height={1040}
            sizes="(max-width: 640px) 75vw, (max-width: 1440px) 32vw, 440px" />
        </figure>
      </div>
      <FooterDetails lang={lang} />
      <div className="finale-footer-grid">
        <nav aria-label={fr ? "Navigation du pied de page" : "Footer navigation"}>
          <h2>{fr ? "Navigation" : "Explore"}</h2>
          <ul className="finale-footer-nav">
            {navLinks.filter(item => isHomeAnchorVisible(item.href, visibility)).map(item => <li key={item.id}><a href={item.href}>{t.nav[item.id]}</a></li>)}
            <li><a href={`/${lang}/support`}>{fr ? "Soutien" : "Support"}</a></li>
            <li><a href="#budi-now">BUDI Now</a></li>
            <li><a href={homeSectionHref("#my-setup", visibility, "about")}>{fr ? "Mon espace de travail" : "My Setup"}</a></li>
            <li><a href="#father-prayer">{fr ? "Une prière pour mon père" : "A Prayer for My Father"}</a></li>
          </ul>
        </nav>
        <div className="finale-footer-education">
          <h2>{fr ? "Formation" : "Education"}</h2>
          <div className="finale-footer-logos">
            <Image src="/images/education/suez-official.png" width={48} height={48} alt={school.school[lang]} />
            <Image src="/images/education/science-official.jpg" width={48} height={48} alt={school.faculty[lang]} />
          </div>
          <p><strong>{school.school[lang]}</strong></p>
          <p>{school.faculty[lang]} · {school.department[lang]}</p>
          {current && <p>{fr ? current.labelFr : current.labelEn} · {current.period}</p>}
        </div>
        <div>
          <h2>{fr ? "Réseaux" : "Social links"}</h2>
          <ul className="finale-footer-socials">
            {socialLinks.filter(link => link.external).map(link => <li key={link.label}>
              <a href={link.href} aria-label={link.label} title={link.label} target="_blank" rel="noopener noreferrer"
                style={{ "--brand":link.badgeColor } as React.CSSProperties}>
                {link.image ? <Image src={link.image} width={19} height={19} alt="" /> : link.label}
              </a>
            </li>)}
          </ul>
          <a className="finale-footer-contact" href={homeSectionHref("#contact",visibility)}>{t.nav.contact}</a>
        </div>
      </div>
      {children}
      <div className="finale-footer-legal">
        <p>© {year} {profile.name}</p>
        <div>
          <a href="/images/museum/credits.html">{fr ? "Crédits et licences" : "Credits and licenses"}</a>
          <a href="/security">{fr ? "Sécurité du site" : "Site security"}</a>
        </div>
        <a href="#home" className="finale-backtop">{fr ? "Retour en haut" : "Back to top"}</a>
      </div>
    </div>
  </footer>;
}
