"use client";

import Image from "next/image";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { liveFramePhotos } from "@/data/live-frame";
import "./live-frame.css";

const copy = {
  en: { eyebrow: "Live frames", title: ["Life in", "frames"], hint: "Hover to pause" },
  fr: { eyebrow: "Frames de vie", title: ["Moments", "de vie"], hint: "Survolez pour mettre en pause" },
} as const;

/**
 * Live Frame — an infinite marquee of owner photos between About and
 * Services. The track renders the list twice; CSS translates it by -50%.
 * Under reduced motion it becomes a plain horizontally scrollable row.
 */
export default function LiveFrame() {
  const { lang } = useLanguage();
  const text = copy[lang];
  return (
    <section className="live-frame" aria-labelledby="live-frame-title">
      <div className="live-frame-head">
        <p className="live-frame-eyebrow" aria-hidden="true"><span className="ln" /><span>{text.eyebrow}</span></p>
        <h2 id="live-frame-title">{text.title[0]} <em>{text.title[1]}</em></h2>
        <span className="live-frame-hint" aria-hidden="true">{text.hint}</span>
      </div>
      <div className="live-frame-viewport" tabIndex={0} role="region" aria-label={text.eyebrow}>
        <div className="live-frame-track">
          {[0, 1].map(copyIndex => (
            <ul key={copyIndex} className="live-frame-list" aria-hidden={copyIndex === 1 || undefined}>
              {liveFramePhotos.map((photo, index) => (
                <li key={photo.src} className="live-frame-card" data-tilt={index % 2 ? "right" : "left"}>
                  <Image src={photo.src} alt={copyIndex === 0 ? photo.alt[lang] : ""} width={photo.width} height={photo.height}
                    sizes="(max-width: 640px) 62vw, (max-width: 1100px) 34vw, 380px"
                    loading={copyIndex === 0 && index < 3 ? "eager" : "lazy"} />
                  <span className="live-frame-caption" aria-hidden="true">{photo.caption[lang]}</span>
                </li>
              ))}
            </ul>
          ))}
        </div>
      </div>
    </section>
  );
}
