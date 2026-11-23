"use client";

import { useRef, useState, type ReactNode } from "react";
import Image from "next/image";
import { Dialog } from "radix-ui";
import { ArrowDownRight, ArrowUpRight, ChevronLeft, ChevronRight, Download, Expand, FileText, Search, X, ZoomIn, ZoomOut } from "lucide-react";
import type { Lang } from "@/i18n/dictionaries";
import type { certificateArchive, Credential } from "@/data/certificate-archive";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { Button } from "@/components/ui/button";
import SectionCounter from "./SectionCounter";
import "./creative-phase.css";
import "./certificate-inspection.css";

const copy = {
  en: {
    label: "Credentials", heading: ["The credential", "vault"],
    intro: "Issued credentials and design studies from my learning archive.",
    preview: "Preview document", record: "Exhibit details", studyInfo: "An independent design study from the portfolio. This exhibit does not represent an issued credential.",
    recordInfo: "Document information", missingDetails: "The archive has no additional metadata for this record.",
    design: "View design", studies: "Design studies", study: "Design study · not issued", published: "Gallery entries", empty: "No credentials published yet.", unavailable: "Credential records are temporarily unavailable.",
    noMatches: "No credentials match your search.", all: "All years", search: "Search credentials", details: "View credential",
    close: "Close credential", verify: "Open verification link", original: "Open original image", download: "Download credential",
    noImage: "Document preview unavailable", issuer: "Issuer", date: "Issued", reference: "Credential ID", expiry: "Expiry",
    skills: "Related skills", more: "Show more", viewSkills: "Explore skills", exhibits: "Archive exhibits",
    zoomIn: "Enlarge document", zoomOut: "Fit document", verified: "Verification link available",
    previous: "Previous exhibit", next: "Next exhibit",
  },
  fr: {
    label: "Certifications", heading: ["Le cabinet des", "certifications"],
    intro: "Certifications délivrées et études de design issues de mon parcours.",
    preview: "Aperçu du document", record: "Fiche de l’exposé", studyInfo: "Étude de design indépendante réalisée pour le portfolio. Cette pièce ne représente pas une certification délivrée.",
    recordInfo: "Informations du document", missingDetails: "L’archive ne contient pas d’autres informations sur cette pièce.",
    design: "Voir le design", studies: "Études de design", study: "Étude de design · non délivrée", published: "Entrées de la galerie", empty: "Aucune certification publiée pour le moment.", unavailable: "Les certifications sont temporairement indisponibles.",
    noMatches: "Aucune certification ne correspond à votre recherche.", all: "Toutes les années", search: "Rechercher une certification", details: "Voir la certification",
    close: "Fermer la certification", verify: "Ouvrir le lien de vérification", original: "Ouvrir l’image originale", download: "Télécharger le document",
    noImage: "Aperçu du document indisponible", issuer: "Organisme", date: "Délivrée", reference: "Identifiant", expiry: "Expiration",
    skills: "Compétences associées", more: "Afficher plus", viewSkills: "Explorer les compétences", exhibits: "Pièces exposées",
    zoomIn: "Agrandir le document", zoomOut: "Ajuster le document", verified: "Lien de vérification disponible",
    previous: "Pièce précédente", next: "Pièce suivante",
  },
} as const;

const PAGE_SIZE = 6;
// Published study rows store the same SVGs as these local originals.
const bundledStudies = new Set(["study-english", "study-microsoft", "study-cyber", "study-network"]);
const publicUrl = (value?: string) => value?.match(/^(?:\/(?![\\/])|https?:\/\/)/i) ? value : undefined;
const imageSource = (value?: string) => publicUrl(value) || (value?.match(/^data:image\/(?:png|jpe?g|webp|gif|avif);base64,/i) ? value : undefined);

function formatDate(value: string | undefined, lang: Lang) {
  if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return undefined;
  const date = new Date(value + "T00:00:00Z");
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value
    ? new Intl.DateTimeFormat(lang, { dateStyle: "long", timeZone: "UTC" }).format(date)
    : undefined;
}

function ArchiveShelf({ label, count, lang, children }: { label: string; count: number; lang: Lang; children: ReactNode }) {
  const track = useRef<HTMLDivElement>(null);
  const [position, setPosition] = useState(0);
  const current = Math.min(position, count - 1);
  const words = copy[lang];
  const number = new Intl.NumberFormat(lang, { minimumIntegerDigits: 2 });

  function pick(index: number) {
    track.current?.children[index]?.scrollIntoView({
      behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
      block: "nearest",
      inline: "start",
    });
  }

  return <>
    <div ref={track} className="creative-credential-grid" role="region" aria-label={label} tabIndex={0}
      onScroll={event => {
        const track = event.currentTarget;
        const width = track.firstElementChild?.getBoundingClientRect().width;
        if (!width) return;
        const gap = parseFloat(getComputedStyle(track).columnGap) || 0;
        const index = Math.round(Math.abs(track.scrollLeft) / (width + gap));
        setPosition(Math.max(0, Math.min(count - 1, index)));
      }}>
      {children}
    </div>
    {count > 1 && <div className="noir-archive-controls">
      <button type="button" aria-label={words.previous} disabled={current === 0} onClick={() => pick(current - 1)}><ChevronLeft size={18} aria-hidden="true" /></button>
      <span>{number.format(current + 1)} / {number.format(count)}</span>
      <button type="button" aria-label={words.next} disabled={current === count - 1} onClick={() => pick(current + 1)}><ChevronRight size={18} aria-hidden="true" /></button>
    </div>}
  </>;
}

function CredentialImage({ source, title, fallback, large, zoomed }: {
  source?: string; title: string; fallback: string; large?: boolean; zoomed?: boolean;
}) {
  const [failed, setFailed] = useState(false);
  return (
    <span className="creative-credential-media" data-large={large}>
      {source && !failed
        ? <Image src={source} alt={title} fill sizes={zoomed ? "1200px" : large ? "(max-width: 680px) 88vw, 660px" : "(max-width: 620px) 88vw, 390px"}
            unoptimized={!source.startsWith("/")} onError={() => setFailed(true)} />
        : <span><FileText aria-hidden="true" size={30} />{fallback}</span>}
    </span>
  );
}

function CredentialCard({ cert, index, lang, study = false }: { cert: Credential; index: number; lang: Lang; study?: boolean }) {
  const words = copy[lang];
  const [zoomed, setZoomed] = useState(false);
  const opener = useRef<HTMLButtonElement>(null);
  const title = (lang === "fr" ? cert.titleFr : cert.titleEn) || cert.titleEn || cert.titleFr;
  const issuer = (lang === "fr" ? cert.issuerFr : cert.issuerEn) || cert.issuerEn || cert.issuerFr;
  const issue = formatDate(cert.issueDate, lang) || (/^\d{4}$/.test(cert.year ?? "") ? cert.year : undefined);
  const expiry = formatDate(cert.expiry, lang);
  const file = publicUrl(cert.pdf) || imageSource(cert.pdf) || (cert.pdf?.startsWith("data:application/pdf;base64,") ? cert.pdf : undefined);
  const bundledStudy = study && bundledStudies.has(cert.id) && cert.image?.startsWith("data:image/svg+xml;base64,")
    ? "/images/certificates/" + cert.id + ".svg"
    : undefined;
  const media = imageSource(cert.image) || bundledStudy || (cert.pdf?.match(/\.(?:png|jpe?g|webp|avif)(?:[?#]|$)|^data:image\//i) ? imageSource(cert.pdf) : undefined);
  const issuerLogo = imageSource(cert.verifyLogo);
  const verify = publicUrl(cert.verify);
  const skills = [...new Set([...(cert.linkedSkills ?? []), ...(cert.skills ?? [])].filter(Boolean))];
  const facts = study ? [] : [[words.issuer, issuer], [words.date, issue], [words.reference, cert.code], [words.expiry, expiry]]
    .filter(([, value]) => Boolean(value));

  return (
    <Dialog.Root onOpenChange={open => { if (!open) setZoomed(false); }}>
      <article className="creative-credential-card creative-frame" data-section-reveal>
        <div className="noir-exhibit-lamp" aria-hidden="true"><span /></div>
        <div className="creative-credential-bar"><span>{String(index + 1).padStart(2, "0")}</span>{!study && issue && <span>{issue}</span>}</div>
        <Dialog.Trigger className="noir-archive-preview" aria-label={`${words.preview} · ${title}`}
          onClick={event => { opener.current = event.currentTarget; }}>
          <CredentialImage key={media} source={media} title={title} fallback={words.noImage} />
          <span className="noir-preview-mark"><Expand size={17} aria-hidden="true" /></span>
        </Dialog.Trigger>
        <div className="creative-credential-meta">
          {study ? <p className="creative-kicker">{words.study}</p> : issuer && <p className="creative-kicker">{issuerLogo && <Image src={issuerLogo} width={22} height={22} alt="" unoptimized={!issuerLogo.startsWith("/")} />}{issuer}</p>}
          <h3>{title}</h3>
          {!study && verify && <p>{words.verified}</p>}
        {!!skills.length && <p>{skills.slice(0, 3).join(" · ")}</p>}
          <Dialog.Trigger asChild onClick={event => { opener.current = event.currentTarget as HTMLButtonElement; }}>
            <Button type="button" className="creative-cta" aria-label={`${study ? words.design : words.details} · ${title}`}>{study ? words.design : words.details}<ArrowUpRight aria-hidden="true" /></Button>
            </Dialog.Trigger>
        </div>
      </article>
      <Dialog.Portal>
        <Dialog.Overlay className="creative-credential-overlay" />
        <Dialog.Content className="creative-credential-dialog noir-inspection" onCloseAutoFocus={event => {
          if (!opener.current?.isConnected) return;
          event.preventDefault();
          opener.current.focus();
        }}>
          <header>
            <div><p className="noir-inspection-kicker">{words.record}</p><Dialog.Title>{title}</Dialog.Title></div>
            <Dialog.Close asChild><button type="button" className="creative-close" aria-label={words.close}><X aria-hidden="true" size={20} /></button></Dialog.Close>
          </header>
          <div className="noir-inspection-layout">
            <div className="noir-inspection-viewer">
              <div className="noir-inspection-toolbar">
                <span>{words.preview}</span>
                {media && <button type="button" aria-pressed={zoomed} onClick={() => setZoomed(!zoomed)}>
                  {zoomed ? <ZoomOut size={17} aria-hidden="true" /> : <ZoomIn size={17} aria-hidden="true" />}
                  {zoomed ? words.zoomOut : words.zoomIn}
                </button>}
              </div>
              <div className="noir-document-scroll" data-zoomed={zoomed} tabIndex={zoomed ? 0 : undefined} aria-label={title} role="region">
                <CredentialImage key={media} source={media} title={title} fallback={words.noImage} large zoomed={zoomed} />
              </div>
            </div>
            <aside className="noir-inspection-notes">
              <h3>{study ? words.study : words.recordInfo}</h3>
              <Dialog.Description>{study ? words.studyInfo : facts.length ? title : words.missingDetails}</Dialog.Description>
              {!!facts.length && <dl className="creative-credential-facts">
                {facts.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
              </dl>}
              {!!skills.length && <div className="creative-dossier-skills"><h4>{words.skills}</h4><p>{skills.join(" · ")}</p></div>}
              <div className="creative-dossier-actions">
                {!study && verify && <a href={verify} target="_blank" rel="noopener noreferrer">{words.verify}<ArrowUpRight size={15} aria-hidden="true" /></a>}
                {media && publicUrl(media) && <a href={media} target="_blank" rel="noopener noreferrer">{words.original}<ArrowUpRight size={15} aria-hidden="true" /></a>}
                {!study && (file || media) && <a href={file || media} download={`credential-${cert.id.replace(/[^\w-]/g, "-")}`} target="_blank" rel="noopener noreferrer">{words.download}<Download size={15} aria-hidden="true" /></a>}
              </div>
            </aside>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

export default function Certificates({ archive }: { archive: ReturnType<typeof certificateArchive> }) {
  const { lang } = useLanguage();
  const words = copy[lang];
  const [year, setYear] = useState("");
  const [query, setQuery] = useState("");
  const [limit, setLimit] = useState(PAGE_SIZE);
  const { credentials, studies, total, offline } = archive;
  const years = [...new Set(credentials.map(cert => cert.year).filter(year => /^\d{4}$/.test(year)))].sort().reverse();
  const activeYear = years.includes(year) ? year : "";
  const search = query.trim().toLocaleLowerCase(lang);
  const filtered = credentials.filter(cert => (!activeYear || cert.year === activeYear) &&
    [cert.titleEn, cert.titleFr, cert.issuerEn, cert.issuerFr, ...(cert.skills ?? []), ...(cert.linkedSkills ?? [])]
      .some(text => text?.toLocaleLowerCase(lang).includes(search)));

  return (
    <section id="certificates" className="creative-section noir-archive" aria-labelledby="certificates-heading">
      <div className="creative-wrap">
        <header className="creative-masthead">
          <div className="creative-kicker">{words.label}<ArrowDownRight size={18} aria-hidden="true" /></div>
          <div className="creative-masthead-row">
            <div><h2 id="certificates-heading" data-section-reveal>{words.heading[0]} <em>{words.heading[1]}</em></h2>
              <p className="noir-archive-intro">{words.intro}</p></div>
            <SectionCounter count={total} label={words.published} />
          </div>
        </header>
        <div className="creative-exhibition creative-frame">
          {credentials.length >= 4 && (
            <div className="creative-credential-controls">
              {years.length > 1 && <select aria-label={words.all} value={activeYear} onChange={event => { setYear(event.target.value); setLimit(PAGE_SIZE); }}>
                <option value="">{words.all}</option>
                {years.map(value => <option key={value}>{value}</option>)}
              </select>}
              <label><Search size={16} aria-hidden="true" /><span className="sr-only">{words.search}</span>
                <input type="search" placeholder={words.search} value={query} onChange={event => { setQuery(event.target.value); setLimit(PAGE_SIZE); }} />
              </label>
              <span role="status">{Math.min(filtered.length, limit)} / {filtered.length}</span>
            </div>
          )}
          {filtered.length
            ? <ArchiveShelf label={words.exhibits} count={Math.min(filtered.length, limit)} lang={lang}>{filtered.slice(0, limit).map((cert, index) =>
                <CredentialCard key={cert.id} cert={cert} index={index} lang={lang} />
              )}</ArchiveShelf>
            : offline ? <p className="noir-archive-notice">{words.unavailable}</p>
              : !studies.length || !!credentials.length ? <div className="creative-credential-empty">
              <div className="creative-empty-icon" aria-hidden="true"><FileText size={32} strokeWidth={1.2} /></div>
              <p>{credentials.length ? words.noMatches : words.empty}</p>
              {!credentials.length && <a href="?sections=all#skills">{words.viewSkills}<ArrowUpRight size={15} aria-hidden="true" /></a>}
            </div> : null}
          {filtered.length > limit && <Button type="button" className="creative-cta creative-more" onClick={() => setLimit(limit + PAGE_SIZE)}>{words.more}</Button>}
          {!!studies.length && <div className="credential-study-shelf">
            <h3>{words.studies}</h3>
            <ArchiveShelf label={words.studies} count={studies.length} lang={lang}>{studies.map((cert, index) =>
              <CredentialCard key={cert.id} cert={cert} index={index} lang={lang} study />
            )}</ArchiveShelf>
          </div>}
        </div>
      </div>
    </section>
  );
}
