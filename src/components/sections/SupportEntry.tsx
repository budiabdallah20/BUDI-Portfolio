import Link from "next/link";
import { HeartHandshake } from "lucide-react";
import BrandSignature from "@/components/BrandSignature";
import type { Lang } from "@/i18n/dictionaries";
import "./support-page.css";

export default function SupportEntry({ lang }: { lang: Lang }) {
  const fr = lang === "fr";
  return <section id="support" className="support-entry" aria-labelledby="support-entry-title">
    <div className="support-entry-card">
      <div className="support-entry-mark" aria-hidden="true"><BrandSignature variant="mark" /><HeartHandshake size={23} /></div>
      <div>
        <h2 id="support-entry-title">{fr ? "Soutenir l’aventure" : "Support the journey"}</h2>
        <p>{fr ? "Si mon travail vous plaît, votre soutien m’aide à continuer de créer et de partager mes projets." :
          "If you enjoy what I build, your support helps me keep creating and sharing my projects."}</p>
      </div>
      <Link className="support-entry-link" href={`/${lang}/support`} prefetch={false}>{fr ? "Voir les moyens de soutien" : "View ways to support"}</Link>
    </div>
  </section>;
}
