"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { ArrowUpRight, Copy, LockKeyhole } from "lucide-react";
import { useLanguage } from "@/components/providers/LanguageProvider";
import type { PublicSupportMethod, SupportMethodId } from "@/data/support-methods";
import { SupportCounter, type SupportCounterConfig } from "./SupportCounter";
import "./cinematic-finale.css";

const copy = {
  en: {
    heading: "Payment methods", donate: "Open payment provider", copy: "Copy",
    available: "Available", unavailable: "Unavailable",
    closed: "This method is temporarily closed.", missing: "Recipient details are pending.",
    copied: "Payment details copied.", failed: "Copy blocked. Select the address above or use the provider link.",
    verify: "Confirm the recipient and amount in the app before sending.",
    noAccount: "Not shared", paymentLink: "Payment link", configured: "Configured", pending: "Pending",
    vodafone: { label: "Egyptian mobile wallet", account: "Wallet number", instructions: "Use Wallet Transfer in the Ana Vodafone app." },
    taptap: { label: "International transfer", account: "Receiving wallet", instructions: "Choose Egypt, then select Vodafone Cash as the receiving wallet." },
    instapay: { label: "Instant bank transfer · Egypt", account: "InstaPay address (IPA)", instructions: "Use the payment link or enter the InstaPay address to choose the recipient." },
  },
  fr: {
    heading: "Moyens de paiement", donate: "Ouvrir le prestataire", copy: "Copier",
    available: "Disponible", unavailable: "Indisponible",
    closed: "Ce moyen de paiement est temporairement fermé.", missing: "Les coordonnées du destinataire sont en attente.",
    copied: "Coordonnées copiées.", failed: "Copie bloquée. Sélectionnez l’adresse ou utilisez le lien du prestataire.",
    verify: "Vérifiez le destinataire et le montant dans l’application avant l’envoi.",
    noAccount: "Non publiée", paymentLink: "Lien de paiement", configured: "Configuré", pending: "En attente",
    vodafone: { label: "Portefeuille mobile égyptien", account: "Numéro du portefeuille", instructions: "Choisissez le transfert vers un portefeuille dans Ana Vodafone." },
    taptap: { label: "Transfert international", account: "Portefeuille destinataire", instructions: "Choisissez l’Égypte, puis Vodafone Cash comme portefeuille destinataire." },
    instapay: { label: "Virement instantané · Égypte", account: "Adresse InstaPay (IPA)", instructions: "Utilisez le lien de paiement ou saisissez l’adresse InstaPay du destinataire." },
  },
};

export default function CinematicSupport({ methods, counters }: {
  methods: readonly PublicSupportMethod[];
  counters?: Readonly<Partial<Record<SupportMethodId, SupportCounterConfig>>>;
}) {
  const { lang } = useLanguage();
  const text = copy[lang];
  const request = useRef(0);
  const [feedback, setFeedback] = useState<{ id: SupportMethodId; result: "copied" | "failed" }>();

  async function copyDestination(id: SupportMethodId, destination: string) {
    const token = ++request.current;
    setFeedback(undefined);
    let result: "copied" | "failed" = "failed";
    try {
      await navigator.clipboard.writeText(destination);
      result = "copied";
    } catch { /* The destination remains selectable. */ }
    if (token === request.current) setFeedback({ id, result });
  }

  return (
    <section className="support-methods" aria-labelledby="support-methods-heading">
        <h2 id="support-methods-heading">{text.heading}</h2>
        <div className="finale-donation">
          {methods.map(method => {
            const details = text[method.id];
            const available = method.status === "available";
            const destination = method.account ?? method.direct;
            const description = available ? details.instructions : method.status === "unavailable" ? text.closed : text.missing;

            return (
              <article key={method.id} className="finale-donation-card" data-payment={method.id} data-ready={available}
                style={{ "--provider-color": method.color } as React.CSSProperties}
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
                    <dd>{method.direct ? text.configured : text.pending}</dd>
                  </div>}
                </dl>
                <p className="finale-donation-instructions">{description}</p>
                <div className="finale-donation-actions">
                  {available ? (
                    <a className="finale-donate" href={method.direct ?? method.provider} target="_blank" rel="noopener noreferrer"
                      aria-label={`${text.donate} · ${method.name}`}>
                      {text.donate}<ArrowUpRight size={16} aria-hidden="true" />
                    </a>
                  ) : (
                    <button className="finale-donate" type="button" disabled aria-label={`${text.donate} · ${method.name}`}>
                      {text.donate}<LockKeyhole size={16} aria-hidden="true" />
                    </button>
                  )}
                  <button className="finale-copy" type="button" disabled={!destination} aria-label={`${text.copy} · ${method.name}`}
                    onClick={() => destination && void copyDestination(method.id, destination)}>
                    <Copy size={15} aria-hidden="true" />{text.copy}
                  </button>
                </div>
                <p className="finale-feedback" role="status">
                  {feedback?.id === method.id && destination ? text[feedback.result] : ""}
                </p>
                <SupportCounter config={counters?.[method.id]} lang={lang} />
              </article>
            );
          })}
        </div>
        <p className="finale-donation-note">{text.verify}</p>
    </section>
  );
}
