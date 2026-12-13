"use client";

import BrandSignature from "@/components/BrandSignature";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { useCinematicPreloader } from "./useCinematicPreloader";

export default function EditorialLoader({ onReady }: { onReady: (animateEntrance: boolean) => void }) {
  const { lang } = useLanguage();
  const { overlay, counter } = useCinematicPreloader(onReady);

  return <div className="cinema-loader" ref={overlay} data-cinematic-loader data-phase="idle">
    <span className="sr-only" role="status">{lang === "fr" ? "Chargement du portfolio" : "Loading portfolio"}</span>
    <div className="cinema-loader-lockup" aria-hidden="true">
      <div className="cinema-loader-brand"><BrandSignature variant="mark" /></div>
      <div className="cinema-loader-count"><span ref={counter}>0</span>%</div>
    </div>
  </div>;
}
