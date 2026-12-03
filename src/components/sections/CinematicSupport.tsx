"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { ArrowUpRight, Copy, LockKeyhole } from "lucide-react";
import { useLanguage } from "@/components/providers/LanguageProvider";
import type { SitePayments } from "@/components/WorkStatus";
import { useCinematicReveals } from "@/components/home/useCinematicReveals";
import SectionIndexBackdrop from "@/components/home/SectionIndexBackdrop";
import { supportMethods, type SupportMethodId } from "@/data/support-methods";
import ProofHeading from "./ProofHeading";
import "./cinematic-finale.css";

const copy = {
  en: {
    heading: "Support", donate: "Donate", copy: "Copy",
    available: "Available", unavailable: "Unavailable",
    closed: "This method is temporarily closed.", missing: "Recipient details are pending.",
    copied: "Recipient copied.", failed: "Select the recipient details to copy manually.",
    verify: "Confirm the recipient and amount in the app before sending.",
    noAccount: "Not shared", paymentLink: "Payment link", configured: "Configured", pending: "Pending",
    vodafone: { label: "Egyptian mobile wallet", account: "Wallet number", instructions: "Use Wallet Transfer in the Ana Vodafone app." },
    taptap: { label: "International transfer", account: "Receiving wallet", instructions: "Choose Egypt, then select Vodafone Cash as the receiving wallet." },
    instapay: { label: "Instant bank transfer · Egypt", account: "InstaPay address (IPA)", instructions: "Use the payment link or enter the InstaPay address to choose the recipient." },
  },
  fr: {
    heading: "Soutien", donate: "Faire un don", copy: "Copier",
    available: "Disponible", unavailable: "Indisponible",
    closed: "Ce moyen de paiement est temporairement fermé.", missing: "Les coordonnées du destinataire sont en attente.",
    copied: "Destinataire copié.", failed: "Sélectionnez les coordonnées pour les copier manuellement.",
    verify: "Vérifiez le destinataire et le montant dans l’application avant l’envoi.",
    noAccount: "Non publiée", paymentLink: "Lien de paiement", configured: "Configuré", pending: "En attente",
    vodafone: { label: "Portefeuille mobile égyptien", account: "Numéro du portefeuille", instructions: "Choisissez le transfert vers un portefeuille dans Ana Vodafone." },
    taptap: { label: "Transfert international", account: "Portefeuille destinataire", instructions: "Choisissez l’Égypte, puis Vodafone Cash comme portefeuille destinataire." },
    instapay: { label: "Virement instantané · Égypte", account: "Adresse InstaPay (IPA)", instructions: "Utilisez le lien de paiement ou saisissez l’adresse InstaPay du destinataire." },
  },
};

export default function CinematicSupport({ payments, wallet, instaPayHref }: {
  payments: SitePayments; wallet?: string; instaPayHref?: string;
}) {
  const { lang } = useLanguage();
  const text = copy[lang];
  const root = useRef<HTMLElement>(null);
  const request = useRef(0);
  const [feedback, setFeedback] = useState<{ id: SupportMethodId; result: "copied" | "failed" }>();
  const methods = supportMethods(payments, wallet, instaPayHref);
  useCinematicReveals(root);

  async function copyDestination(id: SupportMethodId, destination: string) {
    const token = ++request.current;
    let result: "copied" | "failed" = "failed";
    try {
      await navigator.clipboard.writeText(destination);
      result = "copied";
    } catch { /* The destination remains selectable. */ }
    if (token === request.current) setFeedback({ id, result });
  }

  return (
    <section ref={root} id="support" className="cinema-section finale-section" aria-labelledby="support-heading">
      <SectionIndexBackdrop section="support" />
      <div className="cinema-section-inner">
        <ProofHeading id="support-heading" eyebrow={text.heading} lines={lang === "fr" ? ["Soutenir", "le travail"] : ["Support", "the work"]} />
        <div className="finale-donation" data-cinema-reveal="body">
          {methods.map(method => {
            const details = text[method.id];
            const available = method.status === "available";
            const destination = method.account ?? method.direct;
            const description = available ? details.instructions : method.status === "unavailable" ? text.closed : text.missing;

            return (
              <article key={method.id} className="finale-donation-card" data-payment={method.id} data-ready={available}
                aria-labelledby={`support-${method.id}-title`}>
                <header>
                  <span className="finale-provider-mark">
                    <Image src={method.logo} width={44} height={44} alt="" unoptimized />
                  </span>
                  <span className="finale-transfer-status">
                    {available ? <span aria-hidden="true" /> : <LockKeyhole size={12} aria-hidden="true" />}
                    {available ? text.available : text.unavailable}
                  </span>
                </header>
                <div className="finale-donation-title">
                  <h3 id={`support-${method.id}-title`}>{method.name}</h3>
                  <p>{details.label}</p>
                </div>
                <dl className="finale-transfer-details">
                  <div>
                    <dt>{details.account}</dt>
                    <dd><bdi>{method.account ?? text.noAccount}</bdi></dd>
                  </div>
                  {method.id === "instapay" && <div>
                    <dt>{text.paymentLink}</dt>
                    <dd>{method.direct ? <bdi>{method.account ? text.configured : method.direct}</bdi> : text.pending}</dd>
                  </div>}
                </dl>
                <p className="finale-donation-instructions">{description}</p>
                <div className="finale-donation-actions">
                  {available ? (
                    <a className="finale-donate" href={method.direct ?? method.provider} target="_blank" rel="noopener noreferrer">
                      {text.donate}<ArrowUpRight size={16} aria-hidden="true" />
                    </a>
                  ) : (
                    <button className="finale-donate" type="button" disabled>
                      {text.donate}<LockKeyhole size={16} aria-hidden="true" />
                    </button>
                  )}
                  <button className="finale-copy" type="button" disabled={!destination}
                    onClick={() => destination && void copyDestination(method.id, destination)}>
                    <Copy size={15} aria-hidden="true" />{text.copy}
                  </button>
                </div>
                <p className="finale-feedback" role="status">
                  {feedback?.id === method.id && destination ? text[feedback.result] : ""}
                </p>
              </article>
            );
          })}
        </div>
        <p className="finale-donation-note">{text.verify}</p>
      </div>
    </section>
  );
}
