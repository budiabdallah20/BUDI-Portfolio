"use client";

import { useEffect, useRef, useState, type MouseEvent, type RefObject } from "react";
import Image from "next/image";
import { ChevronDown, QrCode, X } from "lucide-react";
import BrandSignature from "@/components/BrandSignature";
import LangFlag from "@/components/layout/LangFlag";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { homeSectionHref, type HomeVisibility } from "@/config/home-visibility";
import { heroCopy, navLinks } from "@/data/portfolio";
import { useCinematicDialog } from "./useCinematicDialog";

const languages = ["en", "fr"] as const;

export default function CinematicNavbar({ header, floating, anchor, visibility, onAnchor }: {
  header: RefObject<HTMLElement | null>;
  floating: boolean;
  anchor: string;
  visibility: HomeVisibility;
  onAnchor: (event: MouseEvent<HTMLElement>) => void;
}) {
  const { lang, t, switchLanguage } = useLanguage();
  const fr = lang === "fr";
  const menu = useCinematicDialog();
  const qr = useCinematicDialog();
  const menuDialog = menu.dialog;
  const trigger = useRef<HTMLButtonElement>(null);
  const language = useRef<HTMLDetailsElement>(null);
  const signature = useRef<HTMLDetailsElement>(null);
  const [open, setOpen] = useState(false);
  const navLabel = fr ? "Navigation principale" : "Primary navigation";
  const labelOpen = fr ? "Ouvrir le menu" : "Open menu";
  const labelClose = fr ? "Fermer le menu" : "Close menu";
  const qrLabel = fr ? "Code QR du portfolio" : "Portfolio QR";
  const languageCode = lang.toUpperCase();

  useEffect(() => {
    const desktop = matchMedia("(min-width: 1200px)");
    const closeOnDesktop = () => { if (desktop.matches) menuDialog.current?.close(); };
    const closeDisclosures = (event: PointerEvent) => {
      if (!(event.target instanceof Node)) return;
      for (const details of [language.current, signature.current]) {
        if (details?.open && !details.contains(event.target)) details.open = false;
      }
    };
    desktop.addEventListener("change", closeOnDesktop);
    document.addEventListener("pointerdown", closeDisclosures);
    return () => {
      desktop.removeEventListener("change", closeOnDesktop);
      document.removeEventListener("pointerdown", closeDisclosures);
    };
  }, [menuDialog]);

  function followMobileLink(event: MouseEvent<HTMLAnchorElement>) {
    menu.close({ restoreFocus: false });
    onAnchor(event);
  }

  function closeMenu() {
    menu.restore();
    if (matchMedia("(min-width: 1200px)").matches) header.current?.querySelector<HTMLElement>(".cinema-brand")?.focus({ preventScroll: true });
    setOpen(false);
  }

  const links = navLinks.map(link => ({ ...link, href: homeSectionHref(link.href, visibility), label: t.nav[link.id] }));
  function cvQr(mobile = false) {
    return <div className="cinema-cv-qr" role="group" aria-label={fr ? "CV et partage" : "CV and sharing"}>
      <a className="cinema-nav-cv" href={heroCopy.tertiaryCta.href}>CV </a>
      <button type="button" className="cinema-qr-trigger" aria-label={qrLabel} title={qrLabel} aria-haspopup="dialog" aria-controls="cinema-qr-dialog" onClick={event => {
        if (mobile) menu.close({ restoreFocus: false });
        qr.show(mobile ? trigger.current ?? event.currentTarget : event.currentTarget);
      }}><QrCode size={19} aria-hidden="true" /></button>
    </div>;
  }

  return <header className="cinema-header" ref={header} data-floating={floating}>
    <nav className="cinema-header-inner" aria-label={navLabel} onClick={onAnchor}>
      <div className="cinema-brand-group budi-brand">
        <a className="cinema-brand" href="#home" aria-label={fr ? "BUDI, accueil" : "BUDI, home"}><BrandSignature variant="mark" /></a>
        <details className="cinema-brand-disclosure" ref={signature} onKeyDown={event => {
          if (event.key !== "Escape" || !event.currentTarget.open) return;
          event.preventDefault();
          event.currentTarget.open = false;
          event.currentTarget.querySelector("summary")?.focus();
        }}>
          <summary aria-label={fr ? "Signification de BUDI" : "What BUDI stands for"}><ChevronDown size={15} aria-hidden="true" /></summary>
          <div className="cinema-brand-popover"><BrandSignature /></div>
        </details>
      </div>
      <div className="cinema-desktop">
        {links.map((link, index) => <a key={link.id} href={link.href} aria-current={anchor === `#${link.id}` ? "location" : undefined}
          style={{ animationDelay: `${index * 70}ms` }}>{link.label}</a>)}
      </div>
      <div className="cinema-utilities">
        <details className="cinema-disclosure cinema-language" ref={language} onKeyDown={event => {
          if (event.key !== "Escape" || !event.currentTarget.open) return;
          event.preventDefault();
          event.currentTarget.open = false;
          event.currentTarget.querySelector("summary")?.focus();
        }}>
          <summary aria-label={`${languageCode} · ${fr ? "Choisir la langue" : "Choose language"}`}>
            {languageCode} <span className="cinema-language-status" aria-hidden="true" />
          </summary>
          <div className="cinema-popover">
            {languages.map(option => <button key={option} type="button" lang={option} aria-current={lang === option ? "true" : undefined} onClick={() => {
              if (language.current) language.current.open = false;
              if (option !== lang) switchLanguage(option, true);
              else language.current?.querySelector("summary")?.focus();
            }}><LangFlag lang={option} />{option === "fr" ? "Français" : "English"}</button>)}
          </div>
        </details>
        {cvQr()}
        <button type="button" className="cinema-burger" ref={trigger} aria-label={labelOpen} aria-expanded={open} aria-controls="cinema-mobile-menu" onClick={event => {
          menu.show(event.currentTarget);
          setOpen(true);
        }}><span /><span /><span /></button>
      </div>
    </nav>
    <dialog id="cinema-mobile-menu" className="cinema-menu" ref={menu.dialog} aria-label={navLabel}
      data-lenis-prevent onClose={closeMenu} onPointerDown={menu.backdropStart} onClick={menu.backdropClick}>
      <div className="cinema-menu-bar">
        <a href="#home" className="cinema-brand" aria-label={fr ? "BUDI, accueil" : "BUDI, home"} onClick={followMobileLink}><BrandSignature variant="mark" /></a>
        <button type="button" className="cinema-burger cinema-menu-close" data-dialog-focus aria-label={labelClose} onClick={() => menu.close()}>
          <span /><span /><span />
        </button>
      </div>
      <nav className="cinema-menu-list" aria-label={navLabel}>
        {links.map((link, index) => <a key={link.id} href={link.href} style={{ animationDelay: `${120 + index * 66}ms` }}
          aria-current={anchor === `#${link.id}` ? "location" : undefined} onClick={followMobileLink}>{link.label}</a>)}
      </nav>
      <div className="cinema-menu-tools">
        {languages.map(option => <button type="button" key={option} lang={option}
          aria-current={lang === option ? "true" : undefined} onClick={() => {
            if (option !== lang) switchLanguage(option, true);
          }}>{option === "fr" ? "Français" : "English"}</button>)}
        {cvQr(true)}
      </div>
    </dialog>
    <dialog ref={qr.dialog} id="cinema-qr-dialog" className="cinema-dialog cinema-qr-dialog" aria-labelledby="cinema-qr-heading"
      data-lenis-prevent onClose={qr.restore} onPointerDown={qr.backdropStart} onClick={qr.backdropClick}>
      <div className="cinema-dialog-inner">
        <div className="cinema-dialog-bar">
          <h2 id="cinema-qr-heading">{qrLabel}</h2>
          <button type="button" data-dialog-focus aria-label={fr ? "Fermer" : "Close"} onClick={() => qr.close()}><X size={21} /></button>
        </div>
        <a className="cinema-qr-image" href="https://budi-portfolio-dev.vercel.app" target="_blank" rel="noopener noreferrer">
          <span className="cinema-qr-frame"><Image src="/brand/budi-portfolio-qr.png" alt={qrLabel} width={222} height={222} unoptimized /></span>
          <span>budi-portfolio-dev.vercel.app</span>
        </a>
      </div>
    </dialog>
  </header>;
}
