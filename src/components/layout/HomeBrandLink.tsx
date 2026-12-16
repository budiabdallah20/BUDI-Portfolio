import { ArrowUp } from "lucide-react";
import type { MouseEventHandler } from "react";
import BrandSignature from "@/components/BrandSignature";
import type { Lang } from "@/i18n/dictionaries";
import "./home-brand-link.css";

export default function HomeBrandLink({ lang, className, onHome = false, onClick }: {
  lang: Lang;
  className: string;
  onHome?: boolean;
  onClick?: MouseEventHandler<HTMLAnchorElement>;
}) {
  return <a className={`${className} home-brand-link`} href={onHome ? "#home" : `/${lang}#home`}
    aria-label={lang === "fr" ? "BUDI · Haut de l’accueil" : "BUDI · Top of homepage"} onClick={onClick}>
    <span className="home-brand-wordmark"><BrandSignature variant="mark" /></span>
    <ArrowUp className="home-brand-arrow" size={21} aria-hidden="true" />
  </a>;
}
