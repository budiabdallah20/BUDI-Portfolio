"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { ArrowUpRight, Check, Copy, Quote } from "lucide-react";
import type { Lang } from "@/i18n/dictionaries";
import { railDateSuffix, type SitePayments } from "@/components/WorkStatus";
import { socialLinks } from "@/data/portfolio";
import "./creative-phase.css";
import "./support-desk.css";

const contact = {
  en: {
    label:"Contact", hero:"Make the first move",
    slogan:"No risk. No story.",
    voice:"Mohamed Abdallah", email:"Email me", whatsapp:"Chat on WhatsApp", copy:"Copy email",
    copied:"Email copied.", failed:"Copy unavailable.", selected:"Selected service",
  },
  fr: {
    label:"Contact", hero:"Faisons le premier pas",
    slogan:"Sans risque, pas d’histoire.",
    voice:"Mohamed Abdallah", email:"M’écrire", whatsapp:"Écrire sur WhatsApp", copy:"Copier l’adresse",
    copied:"Adresse copiée.", failed:"Copie indisponible.", selected:"Service sélectionné",
  },
} as const;

const contactSocials = socialLinks.filter(link => link.label === "LinkedIn" || link.label === "GitHub");

export function ContactStudio({ locale, email, emailHref, whatsappHref, topic }: {
  locale: Lang;
  email: string;
  emailHref: string;
  whatsappHref: string;
  topic?: string;
}) {
  const text = contact[locale];
  const [status, setStatus] = useState("");
  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(email);
      setStatus(text.copied);
    } catch {
      const field = document.createElement("textarea");
      const trigger = document.activeElement;
      field.value = email;
      field.style.cssText = "position:fixed;inset:0;opacity:0;pointer-events:none";
      document.body.append(field);
      field.select();
      try {
        setStatus(document.execCommand("copy") ? text.copied : text.failed);
      } catch {
        setStatus(text.failed);
      } finally {
        field.remove();
        if (trigger instanceof HTMLElement) trigger.focus({ preventScroll: true });
      }
    }
  }

  return <>
    <header className="creative-masthead">
      <div className="creative-kicker">{text.label}<ArrowUpRight size={18} aria-hidden="true" /></div>
      <div className="creative-masthead-row"><h2 id="contact-heading">{text.hero}</h2></div>
    </header>
    <div className="creative-exhibition creative-frame contact-letter">
      <figure className="contact-signature">
        <Quote size={38} strokeWidth={1.4} aria-hidden="true" />
        <blockquote lang="en"><p>Be fearless when everyone is brave, and be brave when everyone is afraid.</p></blockquote>
        <figcaption><span>{text.slogan}</span><span>{text.voice}</span></figcaption>
      </figure>
      <div className="contact-letter-actions">
        {topic && <p className="creative-kicker">{text.selected} · {topic}</p>}
        <a className="contact-channel-card" href={whatsappHref} target="_blank" rel="noopener noreferrer">
          <span><Image src="/icons/whatsapp.svg" width={26} height={26} alt="" /></span>
          <strong>{text.whatsapp}</strong><ArrowUpRight size={18} aria-hidden="true" />
        </a>
        <div className="contact-email-card">
          <a className="contact-channel-card" href={emailHref}>
            <span><Image src="/icons/gmail.svg" width={26} height={26} alt="" /></span>
            <div><strong>{text.email}</strong><small dir="ltr">{email}</small></div><ArrowUpRight size={18} aria-hidden="true" />
          </a>
          <button type="button" aria-label={text.copy} title={text.copy} onClick={() => void copyEmail()}><Copy size={18} aria-hidden="true" /></button>
        </div>
        <div className="contact-priority-socials">
          {contactSocials.map(link => <a key={link.label} href={link.href} target="_blank" rel="noopener noreferrer">
            {link.image && <Image src={link.image} alt="" width={20} height={20} />}
            <span>{link.label}</span><ArrowUpRight size={14} aria-hidden="true" />
          </a>)}
        </div>
        <p className="contact-clipboard" role="status">{status}</p>
      </div>
    </div>
  </>;
}

const support = {
  en: { heading:"Support the work", eyebrow:"Support", active:"Available", soon:"Coming soon", off:"On hold", copy:"Copy account", copied:"Copied successfully.", unavailable:"Couldn’t copy. Select the account to copy it.", donate:"Donate", visit:"Visit InstaPay", wallet:"Wallet or account", vodafone:"Send directly to the Vodafone Cash wallet from Egypt.", taptap:"Send from abroad. Choose Egypt, then Vodafone Cash as the mobile wallet.", instapay:"Send an instant bank transfer through the InstaPay app." },
  fr: { heading:"Soutenir mon travail", eyebrow:"Soutien", active:"Disponible", soon:"Bientôt", off:"En pause", copy:"Copier le compte", copied:"Compte copié avec succès.", unavailable:"Impossible de copier. Sélectionnez le compte pour le copier.", donate:"Faire un don", visit:"Visiter InstaPay", wallet:"Portefeuille ou compte", vodafone:"Envoyez directement vers le portefeuille Vodafone Cash depuis l’Égypte.", taptap:"Depuis l’étranger, choisissez l’Égypte puis Vodafone Cash comme portefeuille mobile.", instapay:"Effectuez un virement bancaire instantané dans l’application InstaPay." },
} as const;
const supportDesk = {
  en: { intro: "Choose the service you use to see transfer instructions and availability.", methods: "Support methods", sheet: "Transfer details", pending: "Transfer details will appear when this method is ready.", paused: "Transfers through this method are currently on hold." },
  fr: { intro: "Choisissez votre service pour consulter les instructions et sa disponibilité.", methods: "Moyens de soutien", sheet: "Détails du transfert", pending: "Les informations apparaîtront lorsque ce moyen sera disponible.", paused: "Les transferts par ce moyen sont actuellement en pause." },
} as const;

const rails = [
  { id:"vodafone", name:"Vodafone Cash", logo:"/icons/vodafone.svg", href:"https://vodafonecash.vodafone.com.eg/" },
  { id:"taptap", name:"TapTap Send", logo:"/icons/taptapsend.png", href:"https://www.taptapsend.com/" },
  { id:"instapay", name:"InstaPay", logo:"/icons/InstaPay.png", href:"https://www.instapay.eg/?lang=en" },
] as const;

type SupportMethod = (typeof rails)[number]["id"];

export function EditorialSupport({ locale, payments, instaPayHref }: {
  locale: Lang;
  payments: SitePayments;
  instaPayHref?: string;
}) {
  const text = support[locale];
  const desk = supportDesk[locale];
  const [selection, setSelection] = useState<SupportMethod>();
  const [feedback, setFeedback] = useState<{ id: SupportMethod; copied: boolean } | null>(null);
  const copyRequest = useRef(0);
  const item = rails.find(option => option.id === selection) ?? rails.find(option => payments[option.id].state === "active") ?? rails[0];
  const rail = payments[item.id];
  const active = rail.state === "active";
  const instaPay = item.id === "instapay";
  const donate = active && (!instaPay || Boolean(instaPayHref || rail.account));
  const href = donate && instaPay && instaPayHref ? instaPayHref : item.href;
  const notice = feedback?.id === item.id ? feedback : null;
  const CopyIcon = notice?.copied ? Check : Copy;

  useEffect(() => {
    if (!feedback) return;
    const timer = window.setTimeout(() => setFeedback(null), 3800);
    return () => window.clearTimeout(timer);
  }, [feedback]);

  async function copyAccount(id: SupportMethod, account: string) {
    const request = ++copyRequest.current;
    let copied = false;
    try {
      await navigator.clipboard.writeText(account);
      copied = true;
    } catch {
      // The visible account remains selectable when clipboard access is denied.
    }
    if (request === copyRequest.current) setFeedback({ id, copied });
  }
  return <section id="support" className="creative-section editorial-support support-desk" aria-labelledby="support-heading">
    <div className="creative-wrap">
      <header><p className="creative-kicker">{text.eyebrow}</p><h2 id="support-heading">{text.heading}</h2><p>{desk.intro}</p></header>
      <div className="support-desk-layout">
        <div className="support-methods" role="group" aria-label={desk.methods}>
          {rails.map(option => <button key={option.id} type="button" data-payment={option.id}
            aria-pressed={item.id === option.id} aria-controls="support-transfer-details"
            onClick={() => { copyRequest.current++; setFeedback(null); setSelection(option.id); }}>
            <span className="support-method-logo"><Image src={option.logo} width={40} height={36} alt="" unoptimized /></span>
            <span className="support-method-name"><strong>{option.name}</strong>
              <small data-state={payments[option.id].state}>{text[payments[option.id].state]}</small>
            </span>
            <ArrowUpRight size={17} aria-hidden="true" />
          </button>)}
        </div>
        <article className="support-transfer" id="support-transfer-details" aria-labelledby="support-transfer-title" data-payment={item.id}>
          <header className="support-ticket-header">
            <div><p>{desk.sheet}</p><h3 id="support-transfer-title" aria-live="polite">{item.name}</h3></div>
            <span className="support-method-logo"><Image src={item.logo} width={40} height={36} alt="" unoptimized /></span>
          </header>
          <div className="support-ticket-body">
            <p className="support-ticket-instructions">{text[item.id]}</p>
            {!active && <div className="support-ticket-state">
              <strong>{text[rail.state]}{rail.state === "soon" && rail.at ? railDateSuffix(rail.at, locale) : ""}</strong>
              <p>{rail.state === "soon" ? desk.pending : desk.paused}</p>
            </div>}
            {active && rail.account && <div className="support-mini-account">
              <div className="support-account-label">
                {!notice && text.wallet}
                <span className="support-feedback" role="status" data-copied={notice?.copied}>
                  {notice ? (notice.copied ? text.copied : text.unavailable) : null}
                </span>
              </div>
              <bdi>{rail.account}</bdi>
              <button type="button" aria-label={`${text.copy} · ${item.name}`} onClick={() => void copyAccount(item.id, rail.account)}>
                <CopyIcon size={17} aria-hidden="true" />
              </button>
            </div>}
            {(donate || instaPay) && <a className={donate ? "support-donate" : "support-provider-link"} href={href}
              target="_blank" rel="noopener noreferrer" aria-label={donate ? `${text.donate} · ${item.name}` : undefined}>
              {donate ? text.donate : text.visit}<ArrowUpRight size={17} aria-hidden="true" />
            </a>}
          </div>
        </article>
      </div>
    </div>
  </section>;
}
