import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import HomeBrandLink from "@/components/layout/HomeBrandLink";
import BrandSignature from "@/components/BrandSignature";
import CinematicSupport from "@/components/sections/CinematicSupport";
import { paymentsFromSettings } from "@/components/WorkStatus";
import { localizedPageMetadata } from "@/lib/public-metadata";
import LinkedData from "@/components/seo/LinkedData";
import { publicPageLinkedData } from "@/lib/linked-data";
import { supportMethods } from "@/data/support-methods";
import { isLang } from "@/i18n/dictionaries";
import { fetchSupportSettings } from "@/lib/content";
import "@/components/sections/support-page.css";

type Props = { params: Promise<{ lang: string }> };
export const dynamic = "force-dynamic";

const copy = {
  en: {
    title: "Support the journey", emphasis: "the journey", lead: "Support",
    description: "If you enjoy what I build, your support helps me keep creating and sharing my projects.",
    back: "Back to the portfolio", methods: "Find a payment method", gratitude: "Thank you for being part of it.",
    note: "Contributions are optional. Your payment provider handles the transfer.",
  },
  fr: {
    title: "Soutenir l’aventure", emphasis: "l’aventure", lead: "Soutenir",
    description: "Si mon travail vous plaît, votre soutien m’aide à continuer de créer et de partager mes projets.",
    back: "Retour au portfolio", methods: "Choisir un moyen de paiement", gratitude: "Merci de faire partie de l’aventure.",
    note: "Votre contribution est facultative. Le prestataire de paiement se charge du transfert.",
  },
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  if (!isLang(lang)) return {};
  return localizedPageMetadata(lang, "/support", `${copy[lang].title} · BUDI`, copy[lang].description);
}

export default async function SupportPage({ params }: Props) {
  const { lang } = await params;
  if (lang === "ar") redirect("/en/support");
  if (!isLang(lang)) notFound();
  const fr = lang === "fr";
  const text = copy[lang];
  const settings = await fetchSupportSettings();
  const methods = supportMethods(paymentsFromSettings(settings), settings?.vodafoneNumber, process.env.BUDI_INSTAPAY_LINK);

  return <main className="support-page" lang={lang}>
    <LinkedData value={publicPageLinkedData({ lang, suffix: "/support", title: text.title, description: text.description })} />
    <div className="support-page-shell">
      <header className="support-page-header">
        <HomeBrandLink lang={lang} className="support-page-brand" />
        <Link className="support-entry-link" href={`/${fr ? "en" : "fr"}/support`} lang={fr ? "en" : "fr"} hrefLang={fr ? "en" : "fr"}>{fr ? "English" : "Français"}</Link>
      </header>
      <div className="support-page-intro">
        <div>
          <h1>{text.lead} <em>{text.emphasis}</em></h1>
          <p>{text.description}</p>
          <p>{text.note}</p>
          <a className="support-entry-link support-primary-link" href="#support-methods-heading">{text.methods}</a>
        </div>
        <div className="support-orbit" aria-hidden="true">
          <span className="support-orbit-ring" />
          <BrandSignature variant="mark" />
        </div>
      </div>
      <CinematicSupport methods={methods} />
      <div className="support-page-end">
        <p>{text.gratitude}</p>
        <Link className="support-entry-link" href={`/${lang}#support`}>{text.back}</Link>
      </div>
    </div>
  </main>;
}
