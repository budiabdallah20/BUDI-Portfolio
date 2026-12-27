import type { Metadata } from "next";
import Image from "next/image";
import { headers } from "next/headers";

import { heroCopy, profile, socialLinks } from "@/data/portfolio";
import { publicIdentity, siteConfig } from "@/config/site";
import "./connect.css";

export const metadata: Metadata = {
  title: "BUDI — Connect",
  description: "Mohamed Abdallah (BUDI), frontend developer from Suez, Egypt — photo, contact channels and social profiles in one place.",
  robots: { index: false, follow: true },
};

/**
 * Standalone contact page reached by scanning the portfolio QR code.
 * One self-contained card: photo, identity, direct contact actions and
 * every official social profile. Deliberately not linked from navigation.
 */
export default async function ConnectPage({ searchParams }: { searchParams: Promise<{ lang?: string }> }) {
  const lang = (await searchParams).lang === "fr" ? "fr" : "en";
  const fr = lang === "fr";
  const fromPhonePreview = process.env.NODE_ENV === "development" && (await headers()).get("x-budi-contact-lan") === "1";
  const back = (fromPhonePreview ? siteConfig.url : "") + "/" + lang;
  const whatsapp = socialLinks.find(link => link.label === "WhatsApp");
  return (
    <main className="connect-page" lang={lang}>
      <article className="connect-card">
        <div className="connect-photo">
          <Image src="/images/general/connect-portrait.webp" alt={profile.name}
            width={1000} height={984} priority unoptimized />
          <span className="connect-photo-shade" aria-hidden="true" />
        </div>
        <div className="connect-body">
          <h1>{profile.name}</h1>
          <p className="connect-role">{publicIdentity[lang].role}</p>
          <p className="connect-location">{fr ? "Suez, Égypte" : "Suez, Egypt"}</p>

          <div className="connect-actions">
            {whatsapp && <a className="connect-action connect-action--primary" href={whatsapp.href} target="_blank" rel="noopener noreferrer">WhatsApp</a>}
            <a className="connect-action" href={`mailto:${profile.email}`}>{fr ? "Courriel" : "Email"}</a>
            <a className="connect-action" href={heroCopy.tertiaryCta.href}>CV</a>
          </div>

          <ul className="connect-socials" aria-label={fr ? "Réseaux sociaux" : "Social profiles"}>
            {socialLinks.filter(link => link.external && link !== whatsapp).map(link => (
              <li key={link.label}>
                <a href={link.href} target="_blank" rel="noopener noreferrer" aria-label={link.label} title={link.label}
                  style={{ backgroundColor: link.badgeColor }} data-bleach={link.bleachGlyph || undefined}>
                  {link.image && <Image src={link.image} alt="" width={22} height={22} loading="eager" unoptimized />}
                </a>
              </li>
            ))}
          </ul>

          <p className="connect-foot">
            <a href={back}>{fr ? "Voir le portfolio" : "Visit the portfolio"}</a>
          </p>
        </div>
      </article>
    </main>
  );
}
