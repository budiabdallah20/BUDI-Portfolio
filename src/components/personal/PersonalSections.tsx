import Image from "next/image";
import { Laptop } from "lucide-react";
import type { Lang } from "@/i18n/dictionaries";
import { publicHttpsUrl, setupContent, type NowContent, type PersonalStatus } from "@/data/human-side";
import { AssetWithFallback } from "./PersonalInteractions";
import "./personal.css";

const statusLabels: Record<Lang, Record<PersonalStatus, string>> = {
  en: { building: "Building", studying: "Studying", learning: "Learning", available: "Available", break: "Taking a break" },
  fr: { building: "En création", studying: "En études", learning: "En apprentissage", available: "Disponible", break: "En pause" },
};

export function BudiNow({ lang, data }: { lang: Lang; data: NowContent }) {
  const { project } = data;
  const href = publicHttpsUrl(project.publicUrl);
  return (
    <aside id="budi-now" className="hero-now" tabIndex={-1} aria-label="BUDI Now">
      <p className="hero-now-label">{lang === "fr" ? "En développement" : "Currently Building"}</p>
      <h2>
        {href ? <a href={href} target="_blank" rel="noopener noreferrer"><AssetWithFallback src={project.logo} name={project.name} width={223} height={56} /></a>
          : <AssetWithFallback src={project.logo} name={project.name} width={223} height={56} />}
        {project.arabicName && <bdi lang="ar">{project.arabicName}</bdi>}
      </h2>
      <p className="hero-now-status">{data.status === "building" ? project.status[lang] : statusLabels[lang][data.status]}</p>
    </aside>
  );
}

export function MySetup({ lang }: { lang: Lang }) {
  const fr = lang === "fr";
  const { laptop, tools } = setupContent;
  return (
    <section className="about-setup" id="my-setup" tabIndex={-1} aria-labelledby="my-setup-title">
      <h3 id="my-setup-title" className="cinema-small-heading">{fr ? "Mon espace de travail" : "My Setup"}</h3>
      <article className="human-hardware-card">
        <div className="human-hardware-label"><Laptop size={20} aria-hidden="true" />{laptop.category[lang]}</div>
        <h4>{laptop.name[lang]}</h4>
        <dl>{laptop.specs.map(spec => <div key={spec.label.en}><dt>{spec.label[lang]}</dt><dd>{spec.value[lang]}</dd></div>)}</dl>
      </article>
      <dl className="human-tools">
        {tools.map((row) => (
          <div key={row.label.en}>
            <dt>{row.label[lang]}</dt>
            <dd>{row.names.map((tool) => (
              <span key={tool.name}>{tool.icon && <Image src={tool.icon} alt="" width={16} height={16} />}{tool.name}</span>
            ))}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
