import type { Lang } from "@/i18n/dictionaries";

const principles = [
  { en: ["Be fearless.", "Be fearless when everyone's courageous, and be courageous when everyone's fearful."], fr: ["Oser sans crainte.", "Sois sans crainte quand tout le monde est courageux, et sois courageux quand tout le monde a peur."], ar: "كن بلا خوف حين يكون الجميع شجعانًا، وكن شجاعًا حين يخاف الجميع." },
  { en: ["No risk. No story.", "Nothing worth remembering comes from staying comfortable."], fr: ["Sans risque, pas d’histoire.", "Rien de mémorable ne naît du seul confort."], ar: "بلا مخاطرة، لا توجد حكاية تستحق أن تُروى." },
  { en: ["Discipline over motivation.", "Keep showing up, even when the excitement disappears."], fr: ["La discipline avant la motivation.", "Continue, même quand l’enthousiasme disparaît."], ar: "استمر حتى عندما يغيب الحماس، فالانضباط هو ما يصنع الفارق." },
  { en: ["Build with purpose.", "Create things that matter, not things that merely impress."], fr: ["Créer avec intention.", "Crée des choses qui comptent, au-delà de la simple impression."], ar: "اصنع أشياء لها قيمة، لا أشياء هدفها الإبهار فقط." },
  { en: ["Stay humble. Keep growing.", "Every achievement is a reason to be grateful, not a reason to stop."], fr: ["Rester humble. Continuer à grandir.", "Chaque réussite invite à la gratitude et à poursuivre ses efforts."], ar: "كن ممتنًا لكل إنجاز، ومتواضعًا أمام كل ما لم تتعلمه بعد." },
] as const;

export function BudiCode({ lang }: { lang: Lang }) {
  return <section id="budi-code" tabIndex={-1} className="budi-code" data-cinema-reveal="body" aria-labelledby="budi-code-title">
    <h3 id="budi-code-title" className="cinema-small-heading">The BUDI Code</h3>
    <ol>{principles.map((principle, index) => <li key={principle.en[0]}>
      <span className="budi-code-index" aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>
      <h4>{principle[lang][0]}</h4>
      <p>{principle[lang][1]}</p>
      <p lang="ar" dir="rtl">{principle.ar}</p>
    </li>)}</ol>
  </section>;
}

export const firstPortfolioGitRecord = "2026-10-09";

export function FooterDetails({ lang }: { lang: Lang }) {
  const fr = lang === "fr";
  return <div className="budi-footer-details">
    <figure className="budi-verse">
      <blockquote lang="ar" dir="rtl">﴿ وَأَنْ لَيْسَ لِلْإِنسَانِ إِلَّا مَا سَعَىٰ ﴾</blockquote>
      <p>{fr ? "Et chacun n’aura que le fruit de ses efforts." : "And that each person will have only what they strove for."}</p>
      <figcaption><a href="https://quran.com/53/39" lang="ar" dir="rtl">سورة النجم — الآية ٣٩</a><span aria-hidden="true">53:39</span></figcaption>
    </figure>
    <div className="budi-built-since">
      <p className="human-kicker">{fr ? "Depuis les débuts" : "Built Since"}</p>
      <p>{fr ? "Historique Git conservé depuis " : "Git history on record since "}<time dateTime={firstPortfolioGitRecord}>{
        new Intl.DateTimeFormat(lang, { month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(firstPortfolioGitRecord))
      }</time>.</p>
    </div>
  </div>;
}
