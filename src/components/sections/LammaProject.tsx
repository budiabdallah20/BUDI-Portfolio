import Image from "next/image";
import { LockKeyhole } from "lucide-react";
import { lamma, lammaApkUrl } from "@/data/lamma-project";
import type { Lang } from "@/i18n/dictionaries";
import { ProjectLinks, ProjectStatusBadge, Technologies, type Project } from "./ProjectPresentation";
import "./lamma-project.css";

export function LammaMedia({ lang }: { lang: Lang }) {
  return <div className="lamma-media">
    <div className="lamma-media-brand">
      <Image src={lamma.icon} alt="" width={52} height={52} />
      <Image src={lamma.wordmark} alt="لَمّة" width={150} height={58} />
    </div>
    <div className="lamma-phones">
      {lamma.gallery.filter(item => item.src === lamma.cover || item.src.endsWith("/poster.webp")).map(item => <div className="lamma-phone" key={item.src}>
        <Image src={item.src} alt={item[lang]} width={360} height={780} sizes="(max-width:650px) 36vw, 155px" />
      </div>)}
    </div>
  </div>;
}

const copy = {
  en: {
    objective: "The concept", goal: "Make it easy to start a party game in the same room, even without a connection. LAMMA blends acting, guessing and local group competition with Egyptian Arabic design.",
    games: "Game experiences", implemented: "Implemented in development", planned: "Planned", contribution: "My technical contribution",
    work: "Built three local game engines, a shared scoring and replay model, private handoffs and the Egyptian Arabic mobile interface.",
    current: ["Spy supports secret roles, private ballots and a runoff for tied suspects.", "Guessing offers individual and team matches with ten hints per question, private answer locks and scores from 100 to 10.", "Films & Series alternates acting turns, with a private ticket and 30 seconds to prepare before the acting timer starts.", "Bundled content, preferences, setup drafts, resumable matches and results history are stored on the device."],
    next: ["Password remains outside the current playable lineup.", "Verify performance and offline play on Android devices, then publish the signed and tested APK."],
    roadmap: "Roadmap", route: "Game flows are playable in development. Android device testing and public packaging are pending.",
    gallery: "Development previews", stack: "Technology stack", release: "Android™ availability",
    soon: "Coming Soon", download: "Download App", notice: "LAMMA is under development. A public APK will be available after the Android release is ready.",
  },
  fr: {
    objective: "Le concept", goal: "Lancer facilement une partie ensemble, même sans connexion. LAMMA mêle mime, devinettes et compétition locale dans une interface en arabe égyptien.",
    games: "Modes de jeu", implemented: "Déjà intégré en développement", planned: "Prévu", contribution: "Ma contribution technique",
    work: "Trois moteurs de jeu locaux, un modèle commun de scores et de reprise, des passages d’écran confidentiels et une interface mobile en arabe égyptien.",
    current: ["Espion propose des rôles secrets, des votes privés et un second tour en cas d’égalité.", "Devinettes se joue en solo ou en équipes avec dix indices par question, des réponses privées et un barème de 100 à 10 points.", "Films et séries alterne les tours de mime, avec un billet privé et 30 secondes de préparation avant le début du chronomètre.", "Le contenu embarqué, les préférences, les brouillons, les parties et l’historique restent sur l’appareil."],
    next: ["Le jeu du mot de passe reste hors de la sélection jouable actuelle.", "Vérifier les performances et le jeu hors connexion sur Android, puis publier l’APK signé et testé."],
    roadmap: "Feuille de route", route: "Les parties sont jouables en développement. Les essais sur Android et la distribution publique restent à faire.",
    gallery: "Aperçus de développement", stack: "Technologies", release: "Disponibilité Android™",
    soon: "Bientôt disponible", download: "Télécharger l’application", notice: "LAMMA est en développement. Un APK public sera proposé lorsque la version Android sera prête.",
  },
};

export function LammaDetails({ project, lang, showGallery = true }: { project: Project; lang: Lang; showGallery?: boolean }) {
  const t = copy[lang];
  const apk = lammaApkUrl(lamma.download.apkUrl);
  const android = <Image src="/icons/tech/android.svg" alt="" width={24} height={24} />;
  return <div className="lamma-details">
    <div className="lamma-detail-overview">
      <Image src={lamma.icon} alt="" width={64} height={64} />
      <div><ProjectStatusBadge project={project} lang={lang} /><p>{project.summary}</p></div>
    </div>
    <ProjectLinks project={project} lang={lang} />
    <details className="signature-arabic" lang="ar" dir="rtl">
      <summary>عن لَمّة</summary>
      <ProjectStatusBadge project={project} lang="ar" />
      <p>{lamma.summaryAr}</p><p>{lamma.descriptionAr}</p>
      <p>الألعاب المتاحة أثناء التطوير هي جاسوس وتخمين وأفلام ومسلسلات. تدعم اللعبة اللعب على جهاز واحد دون اتصال، مع حفظ المباريات والنتائج محليًا.</p>
      <p>متاح قريبًا · الإصدار العام بعد التحقق من التوقيع والتثبيت على أندرويد.</p>
    </details>
    <section><h3>{t.objective}</h3><p>{t.goal}</p></section>
    <section><h3>{t.games}</h3><ul className="lamma-game-list">{lamma.games.map(game =>
      <li key={game.ar}><strong lang="ar" dir="rtl">{game.ar}</strong><span>{game[lang]}</span><small>{lang === "fr" ? game.modeFr : game.modeEn}</small></li>,
    )}</ul></section>
    <div className="lamma-detail-columns">
      <section><h3>{t.implemented}</h3><ul>{t.current.map(item => <li key={item}>{item}</li>)}</ul></section>
      <section><h3>{t.planned}</h3><ul>{t.next.map(item => <li key={item}>{item}</li>)}</ul></section>
    </div>
    <section><h3>{t.contribution}</h3><p>{t.work}</p></section>
    <section><h3>{t.stack}</h3><Technologies project={project} /></section>
    {showGallery && <section><h3>{t.gallery}</h3><div className="lamma-gallery">{lamma.gallery.map(item =>
      <figure key={item.src}><div className="lamma-phone"><Image src={item.src} alt={item[lang]} width={360} height={780} sizes="(max-width:650px) 40vw, 190px" /></div><figcaption>{item[lang]}</figcaption></figure>,
    )}</div></section>}
    <section><h3>{t.roadmap}</h3><p>{t.route}</p></section>
    <section className="lamma-release">
      <div><h3>{t.release}</h3><p>{apk ? "Android APK" : t.notice}</p></div>
      {apk ? <a className="proof-primary" href={apk}>{android}{t.download}</a>
        : <div><button type="button" className="proof-primary" disabled>{android}{t.download}<LockKeyhole size={15} aria-hidden="true" /></button>
          <span className="lamma-release-state">{t.soon}</span></div>}
      <small className="lamma-attribution">Android is a trademark of Google LLC. The Android robot is reproduced from work created and shared by Google and used under the Creative Commons 3.0 Attribution License.</small>
    </section>
  </div>;
}
