import Image from "next/image";
import type { MilestoneLanguage } from "@/data/milestones";
import "./milestone-artwork.css";

export default function MilestoneWin({ lang }: { lang: MilestoneLanguage }) {
  const text = {
    en:{ medal:"Gold medal", faculty:"Faculty of Science", university:"Suez University" },
    fr:{ medal:"Médaille d’or", faculty:"Faculté des sciences", university:"Université de Suez" },
    ar:{ medal:"ميدالية ذهبية", faculty:"كلية العلوم", university:"جامعة السويس" },
  }[lang];
  return <div className="milestone-win-marks">
      <span className="milestone-win-medal" role="img" aria-label={text.medal}><b aria-hidden="true">1</b></span>
      <Image src="/images/milestones/science-official.webp" alt={text.faculty} width={56} height={56} unoptimized />
      <Image src="/images/milestones/suez-official.webp" alt={text.university} width={56} height={56} unoptimized />
  </div>;
}
