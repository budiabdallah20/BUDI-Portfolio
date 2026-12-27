"use client";

import { profile } from "@/data/portfolio";
import { useCinematicPreloader } from "./useCinematicPreloader";
import "./red-entry.css";

export default function EditorialLoader({ onReady }: { onReady: (animateEntrance: boolean) => void }) {
  const overlay = useCinematicPreloader(onReady);

  return (
    <div className="cinema-loader red-aperture" ref={overlay} lang="en" data-cinematic-loader data-phase="idle">
      <div className="rebirth-intro-lockup" aria-hidden="true">
        <span className="red-aperture-mark">
          <span className="rebirth-mark-half rebirth-mark-left">{profile.displayName}</span>
          <span className="rebirth-mark-half rebirth-mark-right">{profile.displayName}</span>
        </span>
      </div>
      <div className="rebirth-intro-meter" role="progressbar" aria-label="Loading portfolio"
        aria-valuemin={0} aria-valuemax={100} aria-valuenow={0}>
        <span aria-hidden="true" data-intro-value>0</span><span aria-hidden="true">%</span>
      </div>
    </div>
  );
}
