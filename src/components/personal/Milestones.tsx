import Image from "next/image";
import {
  formatPersonalDate,
  milestonesFor,
  publicHttpsUrl,
  type ProjectMilestone,
} from "@/data/human-side";
import type { Lang } from "@/i18n/dictionaries";
import "./personal.css";

const labels: Record<Lang, Record<ProjectMilestone["kind"], string>> = {
  en: {
    website: "My first website",
    code: "My first line of code",
    repository: "My first GitHub repository",
    deployment: "My first deployment",
    "full-stack": "My first full-stack project",
    university: "My first university project",
    team: "My first team collaboration",
  },
  fr: {
    website: "Mon premier site web",
    code: "Ma première ligne de code",
    repository: "Mon premier dépôt GitHub",
    deployment: "Mon premier déploiement",
    "full-stack": "Mon premier projet full-stack",
    university: "Mon premier projet universitaire",
    team: "Ma première collaboration",
  },
};

export function MilestoneLabels({ slug, lang }: { slug: string; lang: Lang }) {
  return milestonesFor(slug).map((item) => (
    <span key={item.kind} className="human-milestone-label">
      {labels[lang][item.kind]}
    </span>
  ));
}

export function CaseMilestones({ slug, lang }: { slug: string; lang: Lang }) {
  const fr = lang === "fr";
  return milestonesFor(slug).map((item) => {
    const repo = publicHttpsUrl(item.repositoryUrl);
    const live = publicHttpsUrl(item.liveUrl);
    return (
      <section
        key={item.kind}
        className="human-case-milestone"
        aria-labelledby={"milestone-" + item.kind}
      >
        <p className="human-kicker">{labels[lang][item.kind]}</p>
        <h2 id={"milestone-" + item.kind}>{item.title[lang]}</h2>
        {item.createdOn && <p>
          <time dateTime={item.createdOn}>
            {formatPersonalDate(item.createdOn, lang)}
          </time>
        </p>}
        {item.story && <p>{item.story[lang]}</p>}
        {(item.challenges || item.lessons || !!item.originalStack?.length) && <dl>
          {item.challenges && <>
            <dt>{fr ? "Premiers défis" : "Early challenges"}</dt>
            <dd>{item.challenges[lang]}</dd>
          </>}
          {item.lessons && <>
            <dt>{fr ? "Leçons apprises" : "Lessons learned"}</dt>
            <dd>{item.lessons[lang]}</dd>
          </>}
          {!!item.originalStack?.length && (
            <>
              <dt>{fr ? "Technologies d’origine" : "Original stack"}</dt>
              <dd>{item.originalStack.join(" · ")}</dd>
            </>
          )}
        </dl>}
        {item.screenshots && (
          <div className="human-milestone-comparison">
            {[item.screenshots.original, item.screenshots.current].map(
              (image, index) =>
                image && (
                  <figure key={index}>
                    <Image
                      src={image.src}
                      alt={image.alt[lang]}
                      width={image.width}
                      height={image.height}
                      sizes="(max-width: 750px) 94vw, 50vw"
                    />
                    <figcaption>
                      {index === 0
                        ? fr
                          ? "Avant"
                          : "Before"
                        : fr
                          ? "Après"
                          : "After"}
                    </figcaption>
                  </figure>
                ),
            )}
          </div>
        )}
        {(repo || live) && <div className="human-links">
          {repo && (
            <a href={repo} target="_blank" rel="noopener noreferrer">
              {fr ? "Dépôt d’origine" : "Original repository"} ↗
            </a>
          )}
          {live && (
            <a href={live} target="_blank" rel="noopener noreferrer">
              {fr ? "Site d’origine" : "Original website"} ↗
            </a>
          )}
        </div>}
      </section>
    );
  });
}
