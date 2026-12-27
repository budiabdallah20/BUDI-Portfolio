"use client";

import { useState, useSyncExternalStore } from "react";
import { ArrowUpRight, Copy, Mail } from "lucide-react";
import Image from "next/image";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { isAvailableInCairo, type SiteAvailability } from "@/components/WorkStatus";
import { useNow } from "@/hooks/useNow";
import { socialLinks } from "@/data/portfolio";
import { studioServiceContactAnchor, studioScopeContactAnchor, studioServices } from "@/data/studio-services";
import "./cinematic-finale.css";

const whatsApp = socialLinks.find(link => link.label === "WhatsApp");
const professional = socialLinks.filter(link => link.label === "GitHub" || link.label === "LinkedIn");

function subscribe(onChange: () => void) {
  window.addEventListener("hashchange", onChange);
  window.addEventListener("popstate", onChange);
  return () => {
    window.removeEventListener("hashchange", onChange);
    window.removeEventListener("popstate", onChange);
  };
}
const currentHash = () => location.hash.slice(1);
const initialHash = () => "";

export default function CinematicContact({ email, availability }: { email: string; availability?: SiteAvailability }) {
  const { lang } = useLanguage();
  const fr = lang === "fr";
  const now = useNow(60_000);
  const workStatus = now ? (isAvailableInCairo(now) ? "available" : "unavailable") : availability?.status;
  const hash = useSyncExternalStore(subscribe, currentHash, initialHash);
  const service = studioServices.find(item => hash === studioServiceContactAnchor(item.key) || hash === studioScopeContactAnchor(item.key));
  const subject = service?.[lang].name;
  const emailHref = `mailto:${email}${subject ? "?subject=" + encodeURIComponent(subject) : ""}`;
  const wa = whatsApp && new URL(whatsApp.href);
  if (wa && subject) wa.searchParams.set("text", fr ? `Bonjour, je souhaite parler du service suivant : ${subject}.` : `Hi, I’d like to discuss this service: ${subject}.`);
  const [feedback, setFeedback] = useState<"copied" | "blocked">();
  const emailLabel = fr ? "Envoyer un e-mail" : "Send an email";
  const copyLabel = fr ? "Copier l’adresse e-mail" : "Copy email address";

  async function copyEmail() {
    try { await navigator.clipboard.writeText(email); setFeedback("copied"); }
    catch { setFeedback("blocked"); }
  }

  return <section id="contact" className="cinema-section finale-section" aria-labelledby="contact-heading">
    <div className="cinema-section-inner finale-contact-grid">
      <div className="finale-contact-title">
        <p className="finale-kicker">Contact</p>
        <h2 id="contact-heading">{fr ? <>Parlons de <em>votre projet.</em></> : <>Let’s talk about <em>your project.</em></>}</h2>
        <div className="finale-contact-intro" data-cinema-reveal="body">
          <p>{fr ? "Parlez-moi de ce que vous souhaitez construire ou améliorer." : "Tell me what you want to build or improve."}</p>
          {workStatus && <p className="finale-availability" data-state={workStatus}>
            {workStatus === "available" ? fr ? "Disponible pour de nouveaux projets" : "Available for new projects"
              : fr ? "Indisponible pour le moment" : "Currently unavailable"}
          </p>}
          <a className="proof-primary finale-contact-primary" href={emailHref}><Mail size={17} aria-hidden="true" />{emailLabel}</a>
        </div>
      </div>
      <aside className="finale-contact-panel" aria-label={fr ? "Coordonnées et réseaux" : "Contact channels"} data-cinema-reveal="body">
        {studioServices.flatMap(item => [studioServiceContactAnchor(item.key), studioScopeContactAnchor(item.key)]).map(id =>
          <span key={id} id={id} className="finale-contact-anchor" tabIndex={-1} />)}
        {subject && <div className="finale-context">
          <p>{fr ? "Service sélectionné" : "Selected service"}<strong>{subject}</strong></p>
          <a href="#contact">{fr ? "Effacer" : "Clear"}</a>
        </div>}
        <div className="finale-address">
          <div><span>{fr ? "E-mail" : "Email"}</span><a href={emailHref}><bdi>{email}</bdi></a></div>
          <button type="button" aria-label={copyLabel} onClick={() => void copyEmail()}><Copy size={19} aria-hidden="true" /></button>
        </div>
        <p className="finale-feedback" role="status">{feedback === "copied" ? fr ? "Adresse copiée." : "Email copied."
          : feedback === "blocked" ? fr ? "Copie bloquée. Sélectionnez l’adresse ci-dessus." : "Copy blocked. Select the address above." : ""}</p>
        <ul className="finale-channels">
          {[...(wa && whatsApp ? [{ ...whatsApp, href: wa.href }] : []), ...professional].map(link =>
            <li key={link.label}><a href={link.href} target="_blank" rel="noopener noreferrer" style={{ "--brand": link.badgeColor } as React.CSSProperties}>
              {link.image && <span className="finale-channel-icon"><Image src={link.image} width={21} height={21} alt="" /></span>}
              <span>{link.label}</span>
              <ArrowUpRight size={15} aria-hidden="true" />
            </a></li>)}
        </ul>
        <a className="finale-support-link" href={`/${lang}/support`}>{fr ? "Soutenir le travail" : "Support the work"}</a>
      </aside>
    </div>
  </section>;
}
