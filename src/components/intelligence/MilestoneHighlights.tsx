import {
  courseStatusLabels, milestoneDate, milestoneText, publishedMilestones,
} from "@/data/milestones";
import type { Lang } from "@/i18n/dictionaries";
import MilestoneArtwork from "./MilestoneArtwork";
import MilestoneWin from "./MilestoneWin";

const eventOrder = ["green-ai-hackathon", "artopia", "vs-film"];

export default function MilestoneHighlights({ lang }: { lang: Lang }) {
  const records = publishedMilestones();
  const courses = records.filter(record => record.kind === "course");
  const events = eventOrder.flatMap(id => records.filter(record => record.kind === "event" && record.id === id));
  const award = records.find(record => record.kind === "competition" && record.id === "science-football-level-two");
  const fr = lang === "fr";
  const archive = `/${lang}/milestones`;

  return <section id="milestones" className="cinema-section milestones-teaser" aria-labelledby="milestones-heading">
    <div className="cinema-section-inner">
      <h2 id="milestones-heading">{fr ? "Réalisations" : "Milestones"}</h2>
      <div className="milestone-highlights">
        <div>
          <h3>{fr ? "Cours" : "Courses"}</h3>
          <ol className="milestone-timeline">{courses.map((course, index) => <li key={course.id} data-milestone-highlight={course.id}>
            <span className="milestone-timeline-index" aria-hidden="true">{String(index + 1).padStart(2,"0")}</span>
            <a href={archive + "#" + course.id}>
              <MilestoneArtwork record={course} />
              <span className="milestone-highlight-name">{milestoneText(course.title,lang)}</span>
            </a>
            <span>{courseStatusLabels[lang][course.status]}</span>
          </li>)}</ol>
        </div>
        <div>
          <h3>{fr ? "Événements" : "Events"}</h3>
          <ol className="milestone-timeline">{events.map((event, index) => event.kind === "event" && <li key={event.id} data-milestone-highlight={event.id}>
            <span className="milestone-timeline-index" aria-hidden="true">{String(index + 1).padStart(2,"0")}</span>
            <a href={archive + "#" + event.id}>
              <MilestoneArtwork record={event} />
              <span className="milestone-highlight-name">{milestoneText(event.title,lang)}</span>
            </a>
            {event.start && <time dateTime={event.start}>{milestoneDate(event.start,lang,event.end)}</time>}
          </li>)}</ol>
        </div>
        {award?.kind === "competition" && <div className="milestone-highlight-award">
          <h3>{fr ? "Distinction" : "Award"}</h3>
          <ul><li data-milestone-highlight={award.id}>
            <div>
              <a href={archive + "#" + award.id}>{milestoneText(award.title,lang)}</a>
              {award.ranking === 1 && <strong>{fr ? "Première place" : "First place"}</strong>}
              {award.awards.map(medal => <span key={medal.id} className="milestone-award-metal">{milestoneText(medal.title,lang)}</span>)}
            </div>
            <MilestoneWin lang={lang} />
          </li></ul>
        </div>}
      </div>
      <a className="milestones-archive-link" href={archive}>{fr ? "Voir toutes les réalisations" : "View all milestones"}</a>
    </div>
  </section>;
}
