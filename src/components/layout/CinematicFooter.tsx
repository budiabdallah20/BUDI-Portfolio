"use client";

import type { ReactNode } from "react";
import Image from "next/image";
import { ArrowUp } from "lucide-react";

import { FooterDetails } from "@/components/personal/BeyondOrdinary";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { homeSectionHref, isHomeAnchorVisible, type HomeVisibility } from "@/config/home-visibility";
import { navLinks, profile, socialLinks } from "@/data/portfolio";
import { publishedMilestones } from "@/data/milestones";
import "../sections/cinematic-finale.css";

const footerSocials = new Set(["GitHub", "LinkedIn", "Instagram"]);

export default function CinematicFooter({ year, visibility, children }: {
  year: string; visibility: HomeVisibility; children: ReactNode;
}) {
  const { lang, t } = useLanguage();
  const fr = lang === "fr";
  return <footer id="footer" className="finale-footer" data-cinema-reveal="footer" aria-label={fr ? "Pied de page" : "Footer"}>
    <div className="cinema-section-inner">
      <div className="finale-signature">
        <div className="finale-signature-brand">
          <a href="#home" className="finale-signed-name" aria-label={`${profile.name} · ${fr ? "Accueil" : "Home"}`}>
            <span>{profile.name}</span>
            <svg viewBox="0 0 240 32" aria-hidden="true"><path d="M4 24 C 44 6, 84 30, 124 13 S 200 28, 236 10" pathLength={100} /></svg>
          </a>
        </div>
        <a href="#home" className="finale-backtop">{fr ? "Retour en haut" : "Back to top"}<ArrowUp size={16} aria-hidden="true" /></a>
      </div>
      <div className="finale-footer-grid">
        <nav aria-label={fr ? "Navigation du pied de page" : "Footer navigation"}>
          <h2>{fr ? "Navigation" : "Explore"}</h2>
          <ul className="finale-footer-nav">
            {navLinks.filter(item => item.id !== "contact" && isHomeAnchorVisible(item.href, visibility)).map(item => <li key={item.id}><a href={item.href}>{t.nav[item.id]}</a></li>)}
            <li><a href={`/${lang}/support`}>{fr ? "Soutien" : "Support"}</a></li>
            {publishedMilestones().length > 0 && <li><a href={`/${lang}/milestones`}>{fr ? "Réalisations" : "Milestones"}</a></li>}
            {visibility.contact && <li><a href={homeSectionHref("#contact",visibility)}>{t.nav.contact}</a></li>}
            <li><a href="#budi-now">BUDI Now</a></li>
          </ul>
        </nav>
        <div>
          <h2>{fr ? "Réseaux" : "Social links"}</h2>
          <ul className="finale-footer-socials">
            {socialLinks.filter(link => footerSocials.has(link.label)).map(link => <li key={link.label}>
              <a href={link.href} aria-label={link.label} title={link.label} target="_blank" rel="noopener noreferrer"
                style={{ "--brand":link.badgeColor } as React.CSSProperties}>
                {link.image ? <Image src={link.image} width={19} height={19} alt="" /> : link.label}
              </a>
            </li>)}
          </ul>
        </div>
        <nav aria-label={fr ? "Informations légales" : "Legal"}>
          <h2>{fr ? "Mentions légales" : "Legal"}</h2>
          <ul className="finale-footer-nav">
            <li><a href={`/${lang}/legal#site-privacy`}>{fr ? "Confidentialité du site" : "Site privacy"}</a></li>
            <li><a href={`/${lang}/legal#ask-budi-privacy`}>{fr ? "Confidentialité d’Ask BUDI" : "Ask BUDI privacy"}</a></li>
            <li><a href={`/${lang}/legal#terms`}>{fr ? "Conditions d’utilisation" : "Terms of use"}</a></li>
          </ul>
        </nav>
      </div>
      <div className="finale-remembrance">
        <FooterDetails lang={lang} />
        {children}
      </div>
      <div className="finale-footer-legal">
        <p className="finale-copyright"><strong>{fr ? "Conçu et développé par" : "Designed and built by"} {profile.name}</strong><br />© {year} BUDI</p>
        <div>
          <a href="/images/museum/credits.html">{fr ? "Crédits et licences" : "Credits and licenses"}</a>
          <a href="/security">{fr ? "Sécurité du site" : "Site security"}</a>
          <a href={`/${lang}/quality`}>Quality Proof</a>
        </div>
      </div>
    </div>
  </footer>;
}
