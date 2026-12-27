"use client";

import { useEffect, useEffectEvent, useMemo, useRef, useState } from "react";
import { flushSync } from "react-dom";
import Link from "next/link";
import TechnologyIcon from "@/components/TechnologyIcon";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { skillMatchesTech } from "@/lib/skill-usage";
import { editorialSkills } from "@/data/editorial-skills";
import { skillContribution } from "@/data/skill-contributions";
import { projectSlug, showcaseProjects } from "@/data/showcase-projects";
import type { RemoteContent } from "@/lib/content";
import "./skills-museum.css";
import "./skill-camera.css";

const exhibitHash = "#exhibit-";

type Exhibit = ReturnType<typeof editorialSkills>[number];

function ExhibitObject({ skill }: { skill: Exhibit }) {
  return <span className="skill-museum-object" data-technology={skill.technology} aria-hidden="true">
    <TechnologyIcon name={skill.name} src={skill.logo} size={48} loading="lazy" />
  </span>;
}

export default function EditorialSkills({ content }: { content: RemoteContent | null }) {
  const { lang } = useLanguage();
  const fr = lang === "fr";
  const entries = useMemo(() => {
    const projects = [...new Map(showcaseProjects(content, lang).map(project => [projectSlug(project), project])).values()];
    const order = new Intl.Collator(lang, { sensitivity: "base", numeric: true });
    return editorialSkills(content, lang).map(skill => ({
      ...skill,
      projects: projects.filter(project => project.tech.some(tag => skillMatchesTech(skill.name, tag))),
    })).sort((a, b) => b.projects.length - a.projects.length || order.compare(a.name, b.name) || a.anchor.localeCompare(b.anchor, "en"));
  }, [content, lang]);
  const [activeKey, setActiveKey] = useState<string>();
  const [zoomOut, setZoomOut] = useState(false);
  const [zoomBack, setZoomBack] = useState(false);
  const zoomOrigin = useRef({ x: 50, y: 50 });
  const zoomTimers = useRef<number[]>([]);
  const gallery = useRef<HTMLDivElement>(null);
  const studio = useRef<HTMLElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const origin = useRef<HTMLButtonElement>(null);
  const active = entries.find(entry => entry.anchor === activeKey);
  const anchors = new Set(entries.map(entry => entry.anchor));

  function projectMetric(count: number) {
    const label = fr ? (count === 1 ? "projet" : "projets") : (count === 1 ? "project" : "projects");
    return `${count} ${label}`;
  }

  function changeView(key: string | undefined, restoreGallery = true) {
    if (key === activeKey) return;
    const marked = origin.current;
    flushSync(() => setActiveKey(key));
    const target = key ? studio.current : marked && !marked.closest("[hidden]") ? marked : gallery.current;
    const focus = key ? heading.current : target;
    if (key || restoreGallery) {
      target?.scrollIntoView({ block: "start", behavior: "instant" });
      focus?.focus({ preventScroll: true });
    }
    if (!key && restoreGallery && focus) {
      // A native history traversal can focus the hash target after popstate.
      requestAnimationFrame(() => {
        if (focus.isConnected && !studio.current &&
            (document.activeElement === document.body || document.activeElement === gallery.current?.closest("#skills"))) {
          focus.focus({ preventScroll: true });
        }
      });
    }
  }

  const syncLocation = useEffectEvent(() => {
    const hash = location.hash;
    const key = hash.startsWith(exhibitHash) ? hash.slice(exhibitHash.length) : undefined;
    const entry = entries.find(item => item.anchor === key);
    const previous = activeKey;
    const opener = origin.current;
    if (entry) {
      if (entry.anchor !== activeKey) changeView(entry.anchor);
      return;
    }
    const returnsToGallery = !hash || hash === "#skills" || (opener && hash === `#${opener.id}`);
    if (previous) changeView(undefined, Boolean(returnsToGallery));

    const target = hash && document.getElementById(hash.slice(1));
    if (target && gallery.current?.contains(target) && (target.closest("[hidden]") || previous)) {
      requestAnimationFrame(() => {
        target.scrollIntoView({ block: "start", behavior: "instant" });
      });
    } else if (target && previous && hash !== "#skills") {
      requestAnimationFrame(() => target.scrollIntoView({ block: "start", behavior: "instant" }));
    }
  });

  useEffect(() => {
    const sync = () => syncLocation();
    const frame = requestAnimationFrame(sync);
    window.addEventListener("hashchange", sync);
    window.addEventListener("popstate", sync);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("hashchange", sync);
      window.removeEventListener("popstate", sync);
    };
  }, []);

  useEffect(() => () => { zoomTimers.current.forEach(timer => window.clearTimeout(timer)); }, []);

  function show(key: string, opener: HTMLButtonElement) {
    origin.current = opener;
    history.pushState(history.state, "", exhibitHash + key);
    const galleryEl = gallery.current;
    if (!galleryEl || matchMedia("(prefers-reduced-motion: reduce)").matches) {
      changeView(key);
      return;
    }
    // Camera push-in: scale the whole hall toward the chosen exhibit, then
    // land on the study screen which settles from the same point.
    const g = galleryEl.getBoundingClientRect();
    const b = opener.getBoundingClientRect();
    zoomOrigin.current = {
      x: ((b.left + b.width / 2 - g.left) / Math.max(g.width, 1)) * 100,
      y: ((b.top + b.height / 2 - g.top) / Math.max(g.height, 1)) * 100,
    };
    setZoomOut(true);
    zoomTimers.current.push(window.setTimeout(() => {
      setZoomOut(false);
      changeView(key);
    }, 520));
  }

  function returnToGallery() {
    history.replaceState(history.state, "", "#skills");
    if (!active || matchMedia("(prefers-reduced-motion: reduce)").matches) {
      changeView(undefined);
      return;
    }
    setZoomBack(true);
    zoomTimers.current.push(window.setTimeout(() => {
      setZoomBack(false);
      changeView(undefined);
    }, 280));
  }

  return (
    <section id="skills" className="cinema-section skills-museum" data-exhibit-open={Boolean(active)} aria-labelledby={active ? "skill-museum-study-title" : "skills-heading"}>
      <div className="skill-museum-shell">
        <header className="skill-museum-header" hidden={Boolean(active)} data-cinema-reveal="skill-heading">
          <div>
            <p className="skill-museum-eyebrow" aria-hidden="true"><span className="ln" /><span className="num">04</span><span>{fr ? "Compétences" : "Skills"}</span></p>
            <h2 id="skills-heading">{fr ? "Mes outils" : "Tools I"} <em>{fr ? "au quotidien" : "build with"}</em></h2>
            <p>{fr ? "Explorez les outils que j’utilise et leur rôle dans mes projets." : "Explore the tools I build with and how I use them in real projects."}</p>
          </div>
        </header>
        <div ref={gallery} tabIndex={-1} hidden={Boolean(active)} className={zoomOut ? "skill-camera-out" : undefined}
          style={zoomOut ? { transformOrigin: `${zoomOrigin.current.x}% ${zoomOrigin.current.y}%` } : undefined}>
          <div className="skill-museum-hall" hidden={!entries.length}>
            <ul className="skill-museum-shelves">
              {entries.map(skill => (
                <li key={skill.anchor} id={skill.legacyAnchor && !anchors.has(skill.legacyAnchor) ? skill.legacyAnchor : undefined}>
                  <button type="button" id={skill.anchor} className="skill-museum-exhibit" data-skill-card data-project-count={skill.projects.length}
                    onClick={event => show(skill.anchor, event.currentTarget)}>
                    <ExhibitObject skill={skill} />
                    <span className="skill-museum-label"><strong>{skill.name}</strong></span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {active && <article ref={studio} className={`skill-museum-study${zoomBack ? " skill-camera-back" : ""}`} aria-labelledby="skill-museum-study-title" onKeyDown={event => {
          if (event.key === "Escape") {
            event.preventDefault();
            returnToGallery();
          }
        }}>
          <div className="skill-museum-study-nav">
            <button type="button" className="skill-museum-back" onClick={returnToGallery}>{fr ? "Toutes les compétences" : "All skills"}</button>
          </div>
          <div className="skill-museum-study-layout skill-camera-in" key={active.anchor}
            style={{ transformOrigin: `${zoomOrigin.current.x}% 40%` }}>
            <div className="skill-museum-study-stage">
              <ExhibitObject skill={active} />
              <h2 id="skill-museum-study-title" tabIndex={-1} ref={heading}>{active.name}</h2>
            </div>
            <div className="skill-museum-study-copy">
              <p className="skill-study-label" aria-hidden="true"><span className="ln" />{fr ? "À propos" : "About this skill"}</p>
              <p className="skill-study-lead">{active.detail || (fr ? "Aucune description publiée pour cette compétence." : "A description has yet to be published for this skill.")}</p>
              <h3>{fr ? "Projets associés" : "Related work"}{active.projects.length > 0 && <span className="skill-museum-metric">{projectMetric(active.projects.length)}</span>}</h3>
              {active.projects.length ? <ul className="skill-museum-work">{active.projects.map(project => {
                const contribution = skillContribution(project, active.name, lang);
                return <li key={project.key}>
                  <strong>{project.title}</strong>
                  <p><b>{fr ? "Contribution" : "How I used this skill"}</b> {contribution || (fr ? "Les détails de cette contribution seront ajoutés prochainement." : "Contribution details coming soon.")}</p>
                  <Link href={`/${lang}/projects/${encodeURIComponent(projectSlug(project))}`}>{fr ? "Lire l’étude de cas" : "Read case study"}</Link>
                </li>;
              })}</ul> : <p>{fr ? "Aucun projet documenté pour cette compétence." : "No documented projects for this skill."}</p>}
            </div>
          </div>
        </article>}
      </div>
    </section>
  );
}
