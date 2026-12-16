"use client";

import { useEffect, useRef, useState, type MouseEvent, type RefObject } from "react";
import Image from "next/image";
import { ChevronDown, QrCode, Search, X } from "lucide-react";
import BrandSignature from "@/components/BrandSignature";
import HomeBrandLink from "@/components/layout/HomeBrandLink";
import LangFlag from "@/components/layout/LangFlag";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { homeSectionHref, isHomeAnchorVisible, type HomeVisibility } from "@/config/home-visibility";
import { heroCopy, navLinks, socialLinks } from "@/data/portfolio";
import { useCinematicDialog } from "./useCinematicDialog";
import CommandPalette, { useCommandShortcut, type CommandTarget } from "@/components/layout/CommandPalette";
import { PortfolioShare } from "@/components/layout/PortfolioShare";
import { siteConfig } from "@/config/site";

const languages = ["en", "fr"] as const;

export default function CinematicNavbar({ header, floating, anchor, visibility, commands, email }: {
  header: RefObject<HTMLElement | null>;
  floating: boolean;
  anchor: string;
  visibility: HomeVisibility;
  commands: readonly CommandTarget[];
  email: string;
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
  const [commandOpen, setCommandOpen] = useState(false);
  const commandTrigger = useRef<HTMLButtonElement>(null);
  useCommandShortcut(setCommandOpen);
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
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    menu.close({ restoreFocus: false });
  }

  function closeMenu() {
    menu.restore();
    if (matchMedia("(min-width: 1200px)").matches) header.current?.querySelector<HTMLElement>(".cinema-brand")?.focus({ preventScroll: true });
    setOpen(false);
  }

  const links = navLinks.filter(link => isHomeAnchorVisible(link.href, visibility))
    .map(link => ({ ...link, href: homeSectionHref(link.href, visibility), label: t.nav[link.id] }));
  function cvQr(mobile = false) {
    return <div className="cinema-cv-qr" role="group" aria-label={fr ? "CV et partage" : "CV and sharing"}>
      <a className="cinema-nav-cv" href={heroCopy.tertiaryCta.href} aria-label={fr ? "Consulter le CV" : "View CV"}>CV</a>
      <button type="button" className="cinema-qr-trigger" aria-label={qrLabel} title={qrLabel} aria-haspopup="dialog" aria-controls="cinema-qr-dialog" onClick={event => {
        if (mobile) menu.close({ restoreFocus: false });
        qr.show(mobile ? trigger.current ?? event.currentTarget : event.currentTarget);
      }}><QrCode size={19} aria-hidden="true" /></button>
    </div>;
  }

  return <header className="cinema-header" ref={header} data-floating={floating}>
    <nav className="cinema-header-inner" aria-label={navLabel}>
      <div className="cinema-brand-group budi-brand">
        <HomeBrandLink lang={lang} className="cinema-brand" onHome />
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
        <button ref={commandTrigger} className="cinema-command-trigger" type="button"
          aria-label={fr ? "Centre de commandes" : "Command Center"} aria-haspopup="dialog" aria-controls="budi-command-center"
          aria-keyshortcuts="Control+K Meta+K" title={fr ? "Commandes (Ctrl ou ⌘+K)" : "Commands (Ctrl or ⌘+K)"}
          onClick={() => setCommandOpen(true)}><Search size={19} aria-hidden="true" /></button>
        <details className="cinema-disclosure cinema-language" ref={language} onKeyDown={event => {
          if (event.key !== "Escape" || !event.currentTarget.open) return;
          event.preventDefault();
          event.currentTarget.open = false;
          event.currentTarget.querySelector("summary")?.focus();
        }}>
          <summary aria-label={`${languageCode} · ${fr ? "Choisir la langue" : "Choose language"}`}>
            {languageCode} <ChevronDown size={14} aria-hidden="true" />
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
        <HomeBrandLink lang={lang} className="cinema-brand" onHome onClick={followMobileLink} />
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
            else menu.close();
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
        <div className="cinema-business-card">
          <BrandSignature variant="mark" />
          <p><strong>{siteConfig.author}</strong><br />{t.hero.roles[1].title}</p>
          <div>
            {socialLinks.filter(link => link.label === "GitHub" || link.label === "LinkedIn")
              .map(link => <a key={link.label} href={link.href} target="_blank" rel="noopener noreferrer">{link.label}</a>)}
            <a href={heroCopy.tertiaryCta.href}>CV</a>
          </div>
          <PortfolioShare url={`${siteConfig.url}/${lang}`} fr={fr} />
        </div>
      </div>
    </dialog>
    <CommandPalette open={commandOpen} onClose={() => setCommandOpen(false)} visibility={visibility} targets={commands} email={email} trigger={commandTrigger} />
  </header>;
}
