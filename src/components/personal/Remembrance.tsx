"use client";

import { ArrowUpRight, X } from "lucide-react";
import { useCinematicDialog } from "@/components/home/useCinematicDialog";
import type { Lang } from "@/i18n/dictionaries";
import { prayer } from "@/data/memorial";
import CopyPrayer from "./CopyPrayer";
import "./remembrance.css";

export function Prayer({ lang }: { lang: Lang }) {
  const local = prayer[lang];
  const arabic = prayer.ar;
  const modal = useCinematicDialog();
  const title = lang === "fr" ? "Une prière pour mon père" : "A Prayer for My Father";
  const close = lang === "fr" ? "Fermer la prière" : "Close prayer";
  return (
    <div id="father-prayer" className="legacy-prayer">
      <button className="legacy-prayer-trigger" type="button" aria-haspopup="dialog" aria-controls="father-prayer-dialog"
        onClick={event => modal.show(event.currentTarget)}>
        {title}<ArrowUpRight size={16} aria-hidden="true" />
      </button>
      <dialog id="father-prayer-dialog" className="legacy-prayer-dialog" aria-labelledby="prayer-title" data-lenis-prevent
        ref={modal.dialog} onClose={modal.restore} onPointerDown={modal.backdropStart} onClick={modal.backdropClick}>
        <div className="legacy-prayer-panel">
          <header className="legacy-prayer-header">
            <h2 id="prayer-title">{title}</h2>
            <button type="button" data-dialog-focus aria-label={close} onClick={() => modal.close()}>
              <X size={20} aria-hidden="true" />
            </button>
          </header>
          <div className="legacy-prayer-translation">
            <h3>{local.title}</h3>
            <p>{local.request}</p>
            <p className="legacy-ending">{local.text}</p>
          </div>
          <div lang="ar" dir="rtl" className="legacy-arabic">
            <h3 className="legacy-arabic-title">{arabic.title}</h3>
            <p>{arabic.request}</p>
            <p id="father-prayer-text" className="legacy-ending">{arabic.text}</p>
          </div>
          <CopyPrayer text={arabic.text} label={local.copy} copied={local.copied} select={local.select} />
        </div>
      </dialog>
    </div>
  );
}
