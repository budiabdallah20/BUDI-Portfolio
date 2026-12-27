import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isLang } from "@/i18n/dictionaries";
import { profile } from "@/data/portfolio";
import { localizedPageMetadata } from "@/lib/public-metadata";
import "@/components/sections/support-page.css";

const copy = {
  en: {
    title: "Privacy & terms", back: "Back to BUDI", contact: "Questions about privacy or permissions?",
    site: "Site privacy", bot: "Ask BUDI privacy", terms: "Terms of use",
    siteBody: "This portfolio stores your language, sound preference and welcome state in your browser. The hosting provider may process request and diagnostic data to deliver the site. External demo, social and payment links take you to providers with their own privacy practices. The portfolio does not process payments.",
    botBody: "Ask BUDI matches questions against portfolio information in your browser. The browser fetches that information without sending the question. Saved conversations use encrypted browser storage where available, and you can remove them through Clear history or by clearing site data. If you opt into the optional session notification when it is offered, it sends a session identifier and consent, without your conversation.",
    speech: "The welcome can be read aloud on request. Voice availability and speech processing depend on your browser and operating system.",
    termsBody: "Reuse of the BUDI logo or visual identity requires prior written permission, except where permitted by law. Do not use the mark to impersonate BUDI or imply endorsement. Unauthorized use may be challenged under applicable law. Third-party assets and marks belong to their respective owners and remain subject to their own terms.",
  },
  fr: {
    title: "Confidentialité et conditions", back: "Retour à BUDI", contact: "Une question sur la confidentialité ou les autorisations ?",
    site: "Confidentialité du site", bot: "Confidentialité d’Ask BUDI", terms: "Conditions d’utilisation",
    siteBody: "Le portfolio enregistre la langue, les préférences audio et l’état de l’accueil dans votre navigateur. L’hébergeur peut traiter des données de requête et de diagnostic pour fournir le site. Les démos, réseaux sociaux et moyens de paiement externes ont leurs propres règles de confidentialité. Le portfolio ne traite pas les paiements.",
    botBody: "Ask BUDI compare vos questions aux informations du portfolio dans votre navigateur, sans envoyer le texte de vos questions lors de la récupération de ces informations. Les conversations conservées sont chiffrées dans le navigateur lorsque celui-ci le permet. Vous pouvez effacer l’historique dans l’assistant ou supprimer les données du site. Si vous acceptez la notification facultative lorsqu’elle est proposée, seuls un identifiant de session et votre consentement sont envoyés, sans votre conversation.",
    speech: "L’accueil peut être lu à voix haute sur demande. Les voix disponibles et leur traitement dépendent du navigateur et du système.",
    termsBody: "La réutilisation du logo ou de l’identité visuelle BUDI nécessite une autorisation écrite préalable, sauf autorisation prévue par la loi. Toute usurpation d’identité ou fausse impression de partenariat est interdite. Un usage non autorisé peut être contesté selon le droit applicable. Les ressources et marques de tiers appartiennent à leurs propriétaires respectifs.",
  },
};

type Props = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  return isLang(lang) ? localizedPageMetadata(lang, "/legal", `${copy[lang].title} · BUDI`, copy[lang].bot) : {};
}

export default async function LegalPage({ params }: Props) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const text = copy[lang];
  return <main className="support-page budi-legal" lang={lang}>
    <div className="support-page-shell">
      <a className="support-entry-link" href={`/${lang}`}>{text.back}</a>
      <h1>{text.title}</h1>
      <section id="site-privacy"><h2>{text.site}</h2><p>{text.siteBody}</p><p>{text.speech}</p></section>
      <section id="ask-budi-privacy"><h2>{text.bot}</h2><p>{text.botBody}</p></section>
      <section id="terms"><h2>{text.terms}</h2><p>{text.termsBody}</p></section>
      <a className="support-entry-link" href={`mailto:${profile.email}`}>{text.contact}</a>
    </div>
  </main>;
}
