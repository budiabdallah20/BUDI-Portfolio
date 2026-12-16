"use client";

import { useEffect, useId, useRef, useState, type RefObject } from "react";
import { ArrowUpRight, Download, Languages, Mail, Search, X } from "lucide-react";
import { isHomeAnchorVisible, type HomeVisibility } from "@/config/home-visibility";
import { siteConfig } from "@/config/site";
import { heroCopy, navLinks, profile, socialLinks } from "@/data/portfolio";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { useCinematicDialog } from "@/components/home/useCinematicDialog";
import { ShareFeedback, sharePublicUrl, type ShareStatus } from "./PortfolioShare";
import "./command-center.css";

export type CommandTarget = { label: string; href: string; keywords?: string };
type Item = { label: string; hint: string; keywords: string; href?: string; action?: () => void; icon?: typeof Search; download?: boolean };

export function useCommandShortcut(setOpen: (open: boolean) => void) {
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.defaultPrevented || event.isComposing || event.repeat || event.altKey || event.shiftKey ||
          !(event.metaKey || event.ctrlKey) || event.key.toLowerCase() !== "k") return;
      if (event.target instanceof Element && event.target.closest("input,textarea,select,[contenteditable]:not([contenteditable=false]),[role=textbox]")) return;
      if (document.querySelector("dialog[open]") || document.querySelector("[data-cinematic-page-content][inert]")) return;
      event.preventDefault();
      setOpen(true);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [setOpen]);
}

export default function CommandPalette({ open, onClose, visibility, targets = [], email = profile.email, trigger }: {
  open: boolean; onClose: () => void; visibility?: HomeVisibility;
  targets?: readonly CommandTarget[]; email?: string; trigger?: RefObject<HTMLButtonElement | null>;
}) {
  const { t, lang, switchLanguage } = useLanguage();
  const fr = lang === "fr";
  const id = useId();
  const panel = useCinematicDialog();
  const list = useRef<HTMLDivElement>(null);
  const [query, setQuery] = useState("");
  const [cursor, setCursor] = useState(0);
  const [sharing, setSharing] = useState<ShareStatus>();
  const shareUrl = `${siteConfig.url}/${lang}`;
  const title = fr ? "Centre de commandes" : "Command Center";
  const social = socialLinks.filter(link => link.label === "GitHub" || link.label === "LinkedIn");
  const commands: Item[] = [
    ...navLinks.filter(link => isHomeAnchorVisible(link.href, visibility)).map(link => ({
      label: t.nav[link.id], hint: fr ? "Section" : "Section", keywords: link.id + " navigate navigation", href: link.href,
    })),
    { label: fr ? "Page de soutien" : "Support page", hint: fr ? "Page" : "Page", keywords: "donation support don", href: `/${lang}/support` },
    { label: t.hero.downloadCv, hint: "CV", keywords: "resume résumé download télécharger", href: heroCopy.tertiaryCta.href, icon: Download, download: true },
    ...social.map(link => ({ label: link.label, hint: fr ? "Profil public" : "Public profile", keywords: "code repo social", href: link.href })),
    ...(/^[^\s?&#@]+@[^\s?&#@]+$/.test(email) ? [{ label: fr ? "Écrire à BUDI" : "Email BUDI", hint: "Email", keywords: "contact mail message", href: `mailto:${email}`, icon: Mail }] : []),
    { label: fr ? "Passer en anglais" : "Switch to French", hint: fr ? "EN" : "FR", keywords: "language langue français english", action: () => switchLanguage(fr ? "en" : "fr", true), icon: Languages },
    { label: fr ? "Partager le portfolio" : "Share portfolio", hint: fr ? "Lien public" : "Public link", keywords: "copy copier partager qr", action: () => { void sharePublicUrl(shareUrl).then(setSharing); } },
    ...targets.map(target => ({ label: target.label, hint: target.href.startsWith("#") ? (fr ? "Compétence" : "Technology") : (fr ? "Projet" : "Project"),
      keywords: target.keywords ?? "", href: target.href })),
  ];
  const normalize = (value: string) => value.normalize("NFD").replace(/\p{M}/gu, "").toLocaleLowerCase(lang);
  const tokens = normalize(query).trim().split(/\s+/).filter(Boolean);
  const filtered = commands.filter(item => tokens.every(token => normalize(item.label + " " + item.hint + " " + item.keywords).includes(token)));
  const current = Math.min(cursor, Math.max(0, filtered.length - 1));

  useEffect(() => {
    const active = document.activeElement;
    if (open && !panel.dialog.current?.open) panel.show(active instanceof HTMLElement && active !== document.body ? active : trigger?.current ?? document.body);
    if (!open && panel.dialog.current?.open) panel.close();
  });

  function run(item: Item) {
    if (item.action) { item.action(); return; }
    if (!item.href) return;
    if (item.download) {
      const link = document.createElement("a");
      link.href = item.href;
      link.download = "";
      link.click();
      panel.close();
      return;
    }
    if (item.href.startsWith("#")) {
      const target = document.getElementById(item.href.slice(1));
      if (target) {
        panel.close({ restoreFocus: false });
        if (!target.hasAttribute("tabindex") && !target.matches("a,button,input")) target.tabIndex = -1;
        target.focus({ preventScroll: true });
        if (location.hash !== item.href) history.pushState(null, "", item.href);
        window.dispatchEvent(new Event("hashchange"));
        target.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth", block: "start" });
        return;
      }
    }
    panel.close();
    location.assign(item.href);
  }

  return <dialog id="budi-command-center" className="command-center" ref={panel.dialog} aria-labelledby={id + "-title"} data-lenis-prevent
    onPointerDown={panel.backdropStart} onClick={panel.backdropClick}
    onKeyDown={event => {
      if (event.key !== "Escape") return;
      event.preventDefault();
      panel.close();
    }}
    onClose={() => { panel.restore(); setQuery(""); setCursor(0); setSharing(undefined); onClose(); }}>
    {open && <>
    <header>
      <h2 id={id + "-title"}>{title}</h2>
      <button type="button" className="command-close" onClick={() => panel.close()} aria-label={fr ? "Fermer les commandes" : "Close commands"}><X size={20} aria-hidden="true" /></button>
    </header>
    <div className="command-query">
      <Search size={20} aria-hidden="true" />
      <input data-dialog-focus type="search" role="combobox" autoComplete="off" value={query} onChange={event => { setQuery(event.target.value); setCursor(0); setSharing(undefined); }}
        aria-label={fr ? "Rechercher une commande" : "Search commands"} aria-controls={id + "-list"} aria-expanded={filtered.length > 0}
        aria-activedescendant={filtered.length ? id + "-" + current : undefined}
        placeholder={fr ? "Rechercher une commande…" : "Search commands…"}
        onKeyDown={event => {
          if (!filtered.length || event.nativeEvent.isComposing) return;
          if (event.key === "ArrowDown" || event.key === "ArrowUp") {
            event.preventDefault();
            const next = (current + (event.key === "ArrowDown" ? 1 : -1) + filtered.length) % filtered.length;
            setCursor(next);
            list.current?.children[next]?.scrollIntoView({ block: "nearest", behavior: "instant" });
          } else if (event.key === "Enter") { event.preventDefault(); run(filtered[current]); }
        }} />
    </div>
    <p className="command-sr" role="status">{fr ? `${filtered.length} résultats` : `${filtered.length} results`}</p>
    <div className="portfolio-share"><ShareFeedback status={sharing} url={shareUrl} fr={fr} /></div>
    {filtered.length === 0 && <p className="command-empty">{fr ? "Aucune commande. Essayez un projet ou une technologie." : "No commands match. Try a project or technology."}</p>}
    <div id={id + "-list"} ref={list} className="command-results" hidden={!filtered.length} role="listbox" aria-label={title}>
      {filtered.map((item, index) => {
        const Icon = item.icon ?? ArrowUpRight;
        return <div key={item.label + item.href} id={id + "-" + index} role="option" aria-selected={current === index}
          onPointerEnter={event => { if (event.pointerType === "mouse") setCursor(index); }} onClick={() => run(item)}>
          <Icon size={16} aria-hidden="true" /><span>{item.label}</span><small>{item.hint}</small>
        </div>;
      })}
    </div>
    <footer>{fr ? "↑ ↓ Naviguer · Entrée Ouvrir · Échap Fermer" : "↑ ↓ Navigate · Enter Open · Esc Close"}</footer>
    </>}
  </dialog>;
}
