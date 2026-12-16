"use client";

import { useState } from "react";

export type ShareStatus = "copied" | "shared" | "manual" | undefined;

export async function sharePublicUrl(url: string): Promise<ShareStatus> {
  if (navigator.share && (!navigator.canShare || navigator.canShare({ url }))) {
    try {
      await navigator.share({ title: "BUDI Portfolio", url });
      return "shared";
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") return;
    }
  }
  try {
    await navigator.clipboard.writeText(url);
    return "copied";
  } catch {
    return "manual";
  }
}

export function ShareFeedback({ status, url, fr }: { status: ShareStatus; url: string; fr: boolean }) {
  return <>
    <p role="status">{status === "copied" ? (fr ? "Lien copié." : "Link copied.") :
      status === "shared" ? (fr ? "Partage terminé." : "Shared.") :
      status === "manual" ? (fr ? "Sélectionnez le lien pour le copier." : "Select the link to copy it.") : ""}</p>
    {status === "manual" && <input type="url" value={url} readOnly onFocus={event => event.currentTarget.select()}
      aria-label={fr ? "Lien public du portfolio" : "Public portfolio link"} />}
  </>;
}

export function PortfolioShare({ url, fr }: { url: string; fr: boolean }) {
  const [status, setStatus] = useState<ShareStatus>();
  async function share() {
    setStatus(undefined);
    setStatus(await sharePublicUrl(url));
  }
  return <div className="portfolio-share">
    <button type="button" onClick={() => void share()}>{fr ? "Partager le portfolio" : "Share portfolio"}</button>
    <ShareFeedback status={status} url={url} fr={fr} />
  </div>;
}
