import type { Lang } from "@/i18n/dictionaries";
import { prayer } from "@/data/memorial";
import CopyPrayer from "./CopyPrayer";
import "./remembrance.css";

export function Prayer({ lang }: { lang: Lang }) {
  const local = prayer[lang];
  const arabic = prayer.ar;
  return (
    <section id="father-prayer" className="human-chapter legacy-prayer" tabIndex={-1} aria-labelledby="prayer-title">
      <div className="human-wrap">
        <div className="legacy-prayer-panel">
          <div>
            <h2 id="prayer-title">{local.title}</h2>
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
      </div>
    </section>
  );
}
