"use client";

import { useState } from "react";
import {
  courseProgress, courseStatusLabels, footballTotals, milestoneCategories, milestoneCategoryLabels, milestoneText,
  type Milestone, type MilestoneEvent, type MilestoneLanguage,
} from "@/data/milestones";
import MilestoneArtwork from "./MilestoneArtwork";
import MilestoneWin from "./MilestoneWin";
import "./milestones.css";

const copy = {
  en:{
    back:"Back to portfolio", title:"BUDI Milestones", intro:"Football results, events I took part in, and what I’m learning now.",
    nav:"Milestone categories", languages:"Languages", featured:"Featured event", football:"Football",
    medals:["Gold medals","Silver medal","Total medals"], placements:["First-place results","Runner-up result"],
    first:"First place", second:"Second place", tournament:"Tournament", result:"Result", medal:"Medal",
    year:"Event year", allYears:"All dates", undated:"Date unconfirmed", organizedBy:"Organized by",
    empty:"Certificates will appear here when they’re officially issued and approved for publication.",
    learning:"View ongoing courses", verify:"Verify credential", evidence:"View certificate", related:"Related record",
    results:{participated:"Participation",qualified:"Qualified",finalist:"Finalist",ranked:"Ranked",winner:"Winner"},
  },
  fr:{
    back:"Retour au portfolio", title:"Réalisations BUDI", intro:"Mes résultats au football, mes participations et mes formations en cours.",
    nav:"Catégories", languages:"Langues", featured:"À la une", football:"Football",
    medals:["Médailles d’or","Médaille d’argent","Total des médailles"], placements:["Premières places","Deuxièmes places"],
    first:"Première place", second:"Deuxième place", tournament:"Tournoi", result:"Résultat", medal:"Médaille",
    year:"Année de l’événement", allYears:"Toutes les dates", undated:"Date à confirmer", organizedBy:"Organisation",
    empty:"Les certificats seront présentés ici après leur délivrance officielle et l’autorisation de les publier.",
    learning:"Voir les cours en cours", verify:"Vérifier le certificat", evidence:"Consulter le certificat", related:"Entrée associée",
    results:{participated:"Participation",qualified:"Qualifié",finalist:"Finaliste",ranked:"Classé",winner:"Vainqueur"},
  },
  ar:{
    back:"العودة للبورتفوليو", title:"إنجازات بودي", intro:"نتائجي في كرة القدم والفعاليات اللي شاركت فيها والكورسات اللي بتعلّمها دلوقتي.",
    nav:"أقسام الإنجازات", languages:"اللغات", featured:"الفعالية المميزة", football:"كرة القدم",
    medals:["ميداليات ذهبية","ميدالية فضية","إجمالي الميداليات"], placements:["المركز الأول","المركز الثاني"],
    first:"المركز الأول", second:"المركز الثاني", tournament:"البطولة", result:"المركز", medal:"الميدالية",
    year:"سنة الفعالية", allYears:"كل التواريخ", undated:"التاريخ قيد التأكيد", organizedBy:"تنظيم",
    empty:"الشهادات هتظهر هنا بعد إصدارها رسميًا والموافقة على نشرها.",
    learning:"شوف الكورسات الحالية", verify:"تحقق من الشهادة", evidence:"عرض الشهادة", related:"سجل مرتبط",
    results:{participated:"مشاركة",qualified:"تأهل",finalist:"وصل للنهائي",ranked:"حقق ترتيب",winner:"فائز"},
  },
} as const;

const sections = { certificate:"certificates", course:"courses", event:"events", competition:"awards" } as const;

function safeHref(value?: string) {
  return value && !/[\\\u0000-\u0020]/u.test(value) && /^(?:\/(?!\/)|https:\/\/)/i.test(value) ? value : undefined;
}

function EventEntry({ event, lang, date, position }: { event: MilestoneEvent; lang: MilestoneLanguage; date?: string; position:number }) {
  const title = milestoneText(event.title, lang);
  return <article id={event.id} className="milestone-event" data-featured={event.featured || undefined} data-accent={event.accent}>
    <div className="milestone-event-main">
      <span className="milestone-position" aria-hidden="true">{String(position).padStart(2,"0")}</span>
      {event.featured && <p className="milestone-feature-label">{copy[lang].featured}</p>}
      <h3>{title}</h3>
      <p className="milestone-event-meta">
        {date && <time dateTime={event.start}>{date}</time>}
        <span>{milestoneText(event.role, lang)}</span>
        {event.category && <span>{milestoneText(event.category, lang)}</span>}
      </p>
      {event.venue && <p>{milestoneText(event.venue, lang)}</p>}
      {event.organizer && <p className="milestone-organizer">{copy[lang].organizedBy} · {event.organizer}</p>}
      <p className="milestone-description">{milestoneText(event.description, lang)}</p>
    </div>
    <MilestoneArtwork record={event} />
  </article>;
}

export default function Milestones({ records, lang, dateLabels }: {
  records: Milestone[]; lang: MilestoneLanguage; dateLabels: Record<string, string>;
}) {
  const words = copy[lang];
  const [year, setYear] = useState("all");
  const competitions = records.filter(record => record.kind === "competition");
  const events = records.filter(record => record.kind === "event").sort((a, b) =>
    Number(Boolean(b.featured)) - Number(Boolean(a.featured)) || (b.start ?? "").localeCompare(a.start ?? ""));
  const years = [...new Set(events.flatMap(event => event.start ? [event.start.slice(0, 4)] : []))].sort().reverse();
  const courses = records.filter(record => record.kind === "course");
  const certificates = records.filter(record => record.kind === "certificate");
  const medals = footballTotals(records);
  const count = (kind: Milestone["kind"]) => records.filter(record => record.kind === kind).length;
  const recordById = new Map(records.map(record => [record.id, record]));

  return <main className="milestone-page" lang={lang} dir={lang === "ar" ? "rtl" : "ltr"}>
    <header className="milestone-header">
      <div className="milestone-topline">
        <a href={lang === "ar" ? "/en#milestones" : "/" + lang + "#milestones"}>{words.back}</a>
        <nav aria-label={words.languages}>
          {(["en","fr","ar"] as const).map(locale => <a key={locale} href={`/${locale}/milestones`} hrefLang={locale} lang={locale}
            aria-current={locale === lang ? "page" : undefined}>{({en:"EN",fr:"FR",ar:"عربي"})[locale]}</a>)}
        </nav>
      </div>
      <h1>{words.title}</h1>
      <p>{words.intro}</p>
      <nav className="milestone-index" aria-label={words.nav}>
        {milestoneCategories.map((kind, index) => <a key={kind} href={"#" + sections[kind]}>
          {milestoneCategoryLabels[lang][index]} <span>{String(count(kind)).padStart(2, "0")}</span>
        </a>)}
      </nav>
    </header>

    <section id="awards" className="milestone-section" aria-labelledby="awards-heading">
      <h2 id="awards-heading">{milestoneCategoryLabels[lang][3]}</h2>
      {medals.total > 0 && <>
        <p className="milestone-kicker">{words.football}</p>
        <dl className="milestone-medals">
          {[medals.gold, medals.silver, medals.total].map((value, index) => <div key={words.medals[index]} data-metal={["gold","silver","mixed"][index]}>
            {index < 2 && <span className="milestone-medal-shape" aria-hidden="true"><span>{index + 1}</span></span>}
            <dt>{words.medals[index]}</dt><dd>{String(value).padStart(2, "0")}</dd>
          </div>)}
        </dl>
        <ul className="milestone-placements">
          <li><strong>{medals.first}</strong> {words.placements[0]}</li>
          <li><strong>{medals.second}</strong> {words.placements[1]}</li>
        </ul>
      </>}
      <table className="milestone-results">
        <thead><tr><th scope="col">{words.tournament}</th><th scope="col">{words.result}</th><th scope="col">{words.medal}</th></tr></thead>
        <tbody>{competitions.map(record => <tr key={record.id} id={record.id}>
          <th scope="row">{milestoneText(record.title, lang)}
            {record.category && <small>{milestoneText(record.category, lang)}</small>}
            {dateLabels[record.id] && <small>{dateLabels[record.id]}</small>}
          </th>
          <td>{record.ranking === 1 ? words.first : record.ranking === 2 ? words.second : record.ranking ? `#${record.ranking}` : words.results[record.status]}</td>
          <td>{record.awards.map(award => <span key={award.id} data-medal={award.medal}>{milestoneText(award.title, lang)}</span>)}</td>
        </tr>)}</tbody>
      </table>
      {competitions.some(record => record.id === "science-football-level-two") && <MilestoneWin lang={lang} />}
    </section>

    <section id="events" className="milestone-section" aria-labelledby="events-heading">
      <div className="milestone-section-heading">
        <h2 id="events-heading">{milestoneCategoryLabels[lang][2]}</h2>
        {years.length > 1 && <label>{words.year} <select value={year} onChange={event => setYear(event.target.value)}>
          <option value="all">{words.allYears}</option>
          {years.map(option => <option key={option}>{option}</option>)}
          {events.some(event => !event.start) && <option value="undated">{words.undated}</option>}
        </select></label>}
      </div>
      {events.filter(event => year === "all" || (year === "undated" ? !event.start : event.start?.startsWith(year)))
        .map((event,index) => <EventEntry key={event.id} event={event} lang={lang} date={dateLabels[event.id]} position={index+1} />)}
    </section>

    <section id="courses" className="milestone-section" aria-labelledby="courses-heading">
      <h2 id="courses-heading">{milestoneCategoryLabels[lang][1]}</h2>
      <ol className="milestone-courses">
        {courses.map((course,index) => {
          const progress = courseProgress(course);
          const certificate = course.certificateId && recordById.get(course.certificateId);
          return <li key={course.id} id={course.id}>
            <div>
              <span className="milestone-position" aria-hidden="true">{String(index+1).padStart(2,"0")}</span>
              <p className="milestone-kicker">{course.provider} · {milestoneText(course.category, lang)}</p>
              <h3>{milestoneText(course.title, lang)}</h3>
              {dateLabels[course.id] && <time dateTime={course.start}>{dateLabels[course.id]}</time>}
              {course.description && <p className="milestone-description">{milestoneText(course.description, lang)}</p>}
              {certificate && <a href={"#" + certificate.id}>{words.related} · {milestoneText(certificate.title, lang)}</a>}
            </div>
            <p className="milestone-course-status">{courseStatusLabels[lang][course.status]}{progress !== undefined && ` · ${progress}%`}</p>
            <MilestoneArtwork record={course} />
          </li>;
        })}
      </ol>
    </section>

    <section id="certificates" className="milestone-section" aria-labelledby="certificates-heading">
      <h2 id="certificates-heading">{milestoneCategoryLabels[lang][0]}</h2>
      {certificates.length === 0 ? <div className="milestone-certificates-empty">
        <p>{words.empty}</p><a href="#courses">{words.learning}</a>
      </div> : certificates.map(certificate => {
        const related = certificate.relatedId && recordById.get(certificate.relatedId);
        return <article key={certificate.id} id={certificate.id} className="milestone-certificate">
          <h3>{milestoneText(certificate.title, lang)}</h3>
          <p>{certificate.issuer} · <time dateTime={certificate.issued}>{dateLabels[certificate.id]}</time>
            {certificate.credentialId && " · " + certificate.credentialId}</p>
          {safeHref(certificate.verification) && <a href={safeHref(certificate.verification)}>{words.verify}</a>}
          {safeHref(certificate.evidence) && <a href={safeHref(certificate.evidence)}>{words.evidence}</a>}
          {related && <a href={"#" + related.id}>{words.related} · {milestoneText(related.title, lang)}</a>}
        </article>;
      })}
    </section>
  </main>;
}
