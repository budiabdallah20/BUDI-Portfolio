"use client";

import { useEffect, useRef, useState, type MouseEvent, type RefObject } from "react";
import Image from "next/image";
import { ChevronDown, QrCode } from "lucide-react";
import HomeBrandLink from "@/components/layout/HomeBrandLink";
import LangFlag from "@/components/layout/LangFlag";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { homeSectionHref, isHomeAnchorVisible, type HomeVisibility } from "@/config/home-visibility";
import { heroCopy, navLinks } from "@/data/portfolio";
import { useCinematicDialog } from "./useCinematicDialog";
import CommandPalette, { useCommandShortcut, type CommandTarget } from "@/components/layout/CommandPalette";
import "./nav-innovation.css";

const languages = ["en", "fr"] as const;

export default function CinematicNavbar({ header, floating, anchor, visibility, commands, email, connectQr, connectReady, milestones }: {
  header: RefObject<HTMLElement | null>;
  floating: boolean;
  anchor: string;
  visibility: HomeVisibility;
  commands: readonly CommandTarget[];
  email: string;
  connectQr: string;
  connectReady: boolean;
  milestones: boolean;
}) {
  const { lang, t, switchLanguage } = useLanguage();
  const fr = lang === "fr";
  const menu = useCinematicDialog();
  const qr = useCinematicDialog();
  const menuDialog = menu.dialog;
  const trigger = useRef<HTMLButtonElement>(null);
  const language = useRef<HTMLDetailsElement>(null);
  const [open, setOpen] = useState(false);
  const [commandOpen, setCommandOpen] = useState(false);
  useCommandShortcut(setCommandOpen);
  const navLabel = fr ? "Navigation principale" : "Primary navigation";
  const labelOpen = fr ? "Ouvrir le menu" : "Open menu";
  const labelClose = fr ? "Fermer le menu" : "Close menu";
  const qrLabel = fr ? "Code QR du portfolio" : "Portfolio QR";
  const languageCode = lang.toUpperCase();
  const scrollProgress = useRef<HTMLSpanElement>(null);

  // Thin progress strip under the navbar, proportional to page scroll.
  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const value = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      if (scrollProgress.current) scrollProgress.current.style.transform = `scaleX(${value})`;
    };
    const queue = () => { if (!frame) frame = requestAnimationFrame(update); };
    update();
    window.addEventListener("scroll", queue, { passive: true });
    window.addEventListener("resize", queue);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", queue);
      window.removeEventListener("resize", queue);
    };
  }, []);

  useEffect(() => {
    const desktop = matchMedia("(min-width: 801px)");
    const closeOnDesktop = () => { if (desktop.matches) menuDialog.current?.close(); };
    const closeDisclosures = (event: PointerEvent) => {
      if (!(event.target instanceof Node)) return;
      const details = language.current;
      if (details?.open && !details.contains(event.target)) details.open = false;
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
    if (matchMedia("(min-width: 801px)").matches) header.current?.querySelector<HTMLElement>(".cinema-brand")?.focus({ preventScroll: true });
    setOpen(false);
  }

  const links = navLinks.flatMap(link => [
    ...(link.id === "contact" && milestones ? [{ id: "milestones", href: "#milestones", label: fr ? "Réalisations" : "Milestones" }] : []),
    ...(isHomeAnchorVisible(link.href, visibility) ? [{ ...link, href: homeSectionHref(link.href, visibility), label: t.nav[link.id] }] : []),
  ]);
  const activeChapter = links.find(link => link.href === anchor)?.label ?? t.nav.home;
  function cvQr(mobile = false) {
    return <div className="cinema-cv-qr" role="group" aria-label={fr ? "CV et partage" : "CV and sharing"}>
      <a className="cinema-nav-cv" href={heroCopy.tertiaryCta.href} aria-label={fr ? "Consulter le CV" : "View CV"}>CV</a>
      <button type="button" className="cinema-qr-trigger" aria-label={qrLabel} title={qrLabel} disabled={!connectReady} aria-haspopup="dialog" aria-controls="cinema-qr-dialog" onClick={event => {
        if (mobile) menu.close({ restoreFocus: false });
        qr.show(mobile ? trigger.current ?? event.currentTarget : event.currentTarget);
      }}><QrCode size={19} aria-hidden="true" /></button>
    </div>;
  }

  return <header className="cinema-header" ref={header} data-floating={floating}>
    <nav className="cinema-header-inner" aria-label={navLabel} aria-keyshortcuts="Control+K Meta+K">
      <div className="cinema-brand-group budi-brand">
        <a href="#home" className="cinema-brand rebirth-masthead-wordmark" aria-label={fr ? "BUDI · Accueil" : "BUDI · Home"}>
          <svg viewBox="0 0 139 44" aria-hidden="true"><path fill="currentColor" fillRule="evenodd" d="M0 0h27l8 8v10l-5 4 5 4v10l-8 8H0Zm11 10v8h12v-8Zm0 16v8h12v-8ZM41 0h11v33h13V0h11v36l-8 8H49l-8-8ZM82 0h25l9 9v26l-9 9H82Zm11 11v22h12V11ZM124 0h15v44h-15z" /></svg>
        </a>
      </div>
      <div className="cinema-desktop">
        {links.map((link, index) => <a key={link.id} href={link.href} aria-current={anchor === `#${link.id}` ? "location" : undefined}
          className={link.id === "contact" ? "cinema-nav-contact" : undefined}
          style={{ animationDelay: `${index * 70}ms` }}>{link.label}</a>)}
      </div>
      <button type="button" className="cinema-burger rebirth-current-chapter" ref={trigger}
        aria-label={`${labelOpen} · ${activeChapter}`} aria-expanded={open} aria-controls="cinema-mobile-menu" onClick={event => {
          menu.show(event.currentTarget);
          setOpen(true);
        }}>{activeChapter}</button>
      <div className="cinema-utilities">
        <details className="cinema-disclosure cinema-language" ref={language} onKeyDown={event => {
          if (event.key !== "Escape" || !event.currentTarget.open) return;
          event.preventDefault();
          event.currentTarget.open = false;
          event.currentTarget.querySelector("summary")?.focus();
        }}>
          <summary aria-label={`${languageCode} · ${fr ? "Choisir la langue" : "Choose language"}`}>
            <LangFlag lang={lang} />{languageCode} <ChevronDown size={14} aria-hidden="true" />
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
      </div>
    </nav>
    <span className="cinema-scroll-progress" aria-hidden="true"><span ref={scrollProgress} /></span>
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
            menu.close();
            if (option !== lang) switchLanguage(option, true);
          }}>{option === "fr" ? "Français" : "English"}</button>)}
        {cvQr(true)}
      </div>
    </dialog>
    <dialog ref={qr.dialog} id="cinema-qr-dialog" className="cinema-qr-dialog" aria-label={qrLabel}
      data-lenis-prevent onClose={qr.restore} onPointerDown={qr.backdropStart} onClick={qr.backdropClick}>
      <div className="cinema-qr-matte">
        <Image className="cinema-qr-code" src={connectQr} width={480} height={480} unoptimized
          alt={fr ? "Code à scanner pour ouvrir la carte de contact de Mohamed Abdallah" : "Scan to open Mohamed Abdallah’s contact card"} />
      </div>
      <button type="button" className="sr-only" data-dialog-focus onClick={() => qr.close()}>{fr ? "Fermer" : "Close"}</button>
    </dialog>
    <CommandPalette open={commandOpen} onClose={() => setCommandOpen(false)} visibility={visibility} targets={commands} email={email} />
  </header>;
}
