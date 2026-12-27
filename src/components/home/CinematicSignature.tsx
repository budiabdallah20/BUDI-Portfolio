import type { ReactNode } from "react";
import { profile } from "@/data/portfolio";

export default function CinematicSignature({ children, enabled }: { children: ReactNode; enabled: boolean }) {
  return <>
    {children}
    {enabled && <div id="signature" className="red-signature" tabIndex={-1} role="region" aria-label={profile.name}>
      <p className="red-signature-name" aria-hidden="true">Mohamed <em>Abdallah</em></p>
    </div>}
  </>;
}
