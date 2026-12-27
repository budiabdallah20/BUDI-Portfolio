import { cache } from "react";
import { Onest } from "next/font/google";
import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight } from "lucide-react";

import { localizedPageMetadata } from "@/lib/public-metadata";
import LinkedData from "@/components/seo/LinkedData";
import { publicPageLinkedData } from "@/lib/linked-data";
import { LammaDetails, LammaMedia } from "@/components/sections/LammaProject";
import "@/components/sections/proof-archive.css";
import CaseGallery from "@/components/sections/CaseGallery";
import { studioServiceContactAnchor, studioServices } from "@/data/studio-services";
import { editorialSkills } from "@/data/editorial-skills";
import { alSheikh } from "@/data/al-sheikh-project";
import { lamma } from "@/data/lamma-project";
import { budiPortfolio } from "@/data/budi-portfolio";
import { formatPersonalDate } from "@/data/human-side";
import { fetchContent } from "@/lib/content";
import { canonicalTechnology } from "@/lib/skill-usage";
import { isLang } from "@/i18n/dictionaries";
import { projectSlug, showcaseProjects } from "@/data/showcase-projects";
import { Button } from "@/components/ui/button";
import {
  isProjectMedia, portfolioFeatures, projectMedia, ProjectLinks, ProjectLogo, ProjectStatusBadge, raqibPhone, Technologies, statusFor, storyFor,
} from "@/components/sections/ProjectPresentation";
import { ProjectVisual } from "@/components/sections/ProjectVisual";
import { CaseMilestones } from "@/components/personal/Milestones";
import "@/components/sections/project-gallery.css";
import "./case-study.css";

const onest = Onest({ subsets: ["latin"], variable: "--cinema-onest" });
type Props = { params: Promise<{ lang: string; slug: string }> };
export const dynamic = "force-dynamic";

const resolve = cache(async (lang: string, slug: string) => {
  if (!isLang(lang)) notFound();
  const content = await fetchContent({ engagement: false });
  const projects = showcaseProjects(content, lang);
  const index = projects.findIndex(project => projectSlug(project) === slug);
  if (index < 0) notFound();
  return { lang, content, project: projects[index], next: projects[index + 1] };
});

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const route = await params;
  const { lang, project } = await resolve(route.lang, route.slug);
  const suffix = "/projects/" + encodeURIComponent(projectSlug(project));
  return localizedPageMetadata(lang, suffix, `${project.title} · ${lang === "fr" ? "Étude de cas BUDI" : "BUDI case study"}`, project.summary, projectMedia(project));
}

export default async function CaseStudy({ params }: Props) {
  const route = await params;
  const { lang, content, project, next } = await resolve(route.lang, route.slug);
  const fr = lang === "fr";
  const slug = projectSlug(project);
  const caseClass = `project-case proof-case red-chapter ${onest.variable}`;
  const structuredCase = <LinkedData value={publicPageLinkedData({
    lang, suffix: "/projects/" + encodeURIComponent(projectSlug(project)), title: project.title, description: project.summary,
    work: project.lamma ? "SoftwareApplication" : project.raqib || project.sheikh || project.budi ? "WebApplication" : "CreativeWork",
  })} />;
  if (project.lamma) {
    return <main className={caseClass} data-project={slug}>
      {structuredCase}
      <article className="case-shell">
        <header className="case-utility">
          <Link href={`/${lang}#projects`}><ArrowLeft size={16} aria-hidden="true" />{fr ? "Retour aux projets" : "Back to projects"}</Link>
          <Link href={`/${fr ? "en" : "fr"}/projects/lamma`} hrefLang={fr ? "en" : "fr"}>{fr ? "English" : "Français"}</Link>
        </header>
        <header className="case-intro">
          <div className="case-identity">
            <p className="case-label">{fr ? "Étude de cas" : "Case study"}</p>
            <h1>LAMMA · <bdi lang="ar">لَمّة</bdi></h1>
            <p className="case-lead">{project.summary}</p>
          </div>
          <dl className="case-facts">
            <div><dt>{fr ? "Catégorie" : "Category"}</dt><dd>{project.category}</dd></div>
            <div><dt>{fr ? "État actuel" : "Current status"}</dt><dd><ProjectStatusBadge project={project} lang={lang} /></dd></div>
          </dl>
        </header>
        <div className="case-hero-frame"><LammaMedia lang={lang} /></div>
        <nav className="case-chapters" aria-label={fr ? "Sommaire" : "Chapters"}>
          <a href="#overview">{fr ? "Vue d’ensemble" : "Overview"}</a>
          <a href="#gallery">{fr ? "Galerie du projet" : "Project gallery"}</a>
        </nav>
        <section id="overview" className="case-lamma-overview">
          <h2 className="sr-only">{fr ? "Vue d’ensemble" : "Overview"}</h2>
          <LammaDetails project={project} lang={lang} showGallery={false} />
        </section>
        <CaseGallery images={lamma.gallery.map(frame => ({ src: frame.src, caption: frame[lang] }))} title={project.title} fr={fr} />
        <CaseMilestones slug={projectSlug(project)} lang={lang} />
      </article>
    </main>;
  }
  const story = storyFor(project, lang);
  const restaurant = project.sheikh ? alSheikh[lang] : undefined;
  const hero = projectMedia(project);
  const features = project.budi ? portfolioFeatures[lang] : project.points;
  const gallery = [...new Set([hero, ...(project.raqib ? [raqibPhone, "/images/projects/raqib-dashboard.jpg"] : []), ...project.gallery])].filter(isProjectMedia);
  const restaurantViews = fr ? ["Accueil", "Menu", "Commande", "Administration", "Espace livreur", "Vue mobile"] :
    ["Restaurant homepage", "Digital menu", "Checkout", "Administration workspace", "Courier workspace", "Mobile view"];
  const galleryFrames = gallery.map(src => {
    if (project.budi) {
      const caption = budiPortfolio.captions[budiPortfolio.gallery.indexOf(src)]?.[lang];
      if (caption) return { src, caption };
    }
    const index = restaurant ? alSheikh.gallery.indexOf(src) : -1;
    if (index >= 0) return { src, caption: restaurantViews[index] };
    if (project.raqib && src === raqibPhone) return { src, caption: fr ? "Portail étudiant, vue mobile" : "Student portal on mobile" };
    if (project.raqib && src.endsWith("raqib-dashboard.jpg")) return { src, caption: fr ? "Tableau de bord de RAQIB" : "RAQIB dashboard" };
    return src;
  });
  const service = studioServices.find(item => item.projectId === projectSlug(project));
  const stack = new Set(project.tech.map(canonicalTechnology));
  const relatedSkills = editorialSkills(content, lang).filter(skill => stack.has(skill.technology));
  const caseHref = (slug: string, target = lang) => "/" + target + "/projects/" + encodeURIComponent(slug);
  const homeHref = (section: string, anchor = section) => `/${lang}#${anchor}`;
  const labels = fr ? {
    back: "Retour aux projets", case: "Étude de cas", preview: "Aperçu du projet", chapters: "Sommaire",
    category: "Catégorie", role: "Contribution", year: "Année", time: "Calendrier", deadline: "Date prévue", status: "État actuel",
    overview: "Vue d’ensemble", challenge: "Enjeu", solution: "Approche", features: "Fonctionnalités", architecture: "Architecture et technologies",
    decisions: "Décisions de conception", gallery: "Galerie du projet", image: "Ouvrir l’image", services: "Service associé",
    skills: "Compétences associées", contact: "Parlons de votre projet", next: "Projet suivant",
  } : {
    back: "Back to projects", case: "Case study", preview: "Project preview", chapters: "Chapters",
    category: "Category", role: "Contribution", year: "Year", time: "Timeline", deadline: "Expected date", status: "Current status",
    overview: "Overview", challenge: "The challenge", solution: "Approach", features: "Capabilities", architecture: "Architecture & stack",
    decisions: "Design decisions", gallery: "Project gallery", image: "Open image", services: "Related service",
    skills: "Related skills", contact: "Discuss your project", next: "Next project",
  };
  const projectStatus = statusFor(project, fr);
  const deadline = project.deadline && Number.isFinite(Date.parse(project.deadline)) ? formatPersonalDate(project.deadline, lang) : undefined;
  const facts = [
    [labels.category, project.category], [labels.status, projectStatus], [labels.role, project.role],
    [labels.year, project.year], [labels.deadline, deadline],
  ].filter(([, value]) => !!value);
  const hasArchitecture = Boolean(story || project.tech.length || project.budi);
  const audience = project.raqib
    ? (fr ? "Étudiants, enseignants et administrateurs de la faculté." : "Faculty students, lecturers and administrators.")
    : restaurant ? (fr ? "Clients du restaurant, personnel et livreurs." : "Restaurant customers, staff and delivery couriers.")
    : project.budi ? (fr ? "Recruteurs, collaborateurs et personnes souhaitant découvrir le travail de Mohamed ou le contacter." : "Recruiters, collaborators and anyone who wants to explore Mohamed’s work or get in touch.") : undefined;
  const phases = project.raqib ? (fr ? ["Portail étudiant", "Espaces enseignants et administratifs", "Validation institutionnelle à venir"] :
    ["Student portal", "Lecturer and administrator workspaces", "Institutional validation pending"]) :
    restaurant ? (fr ? ["Menu et commande", "Gestion et livraison", "Vérification de bout en bout à venir"] :
      ["Menu and checkout", "Operations and delivery", "End-to-end verification pending"]) : undefined;
  const chapters = [
    ["overview", labels.overview, true],
    ["features", labels.features, Boolean(restaurant || features?.length)],
    ["architecture", labels.architecture, hasArchitecture],
    ["decisions", labels.decisions, Boolean(story)],
    ["timeline", labels.time, Boolean(phases || project.timeline)],
    ["gallery", labels.gallery, gallery.length > 1],
    ["status", labels.status, true],
  ] as const;

  return (
    <main className={caseClass} data-project={slug}>

      {structuredCase}
      <article className="case-shell">
        <header className="case-utility">
          <Link href={homeHref("projects")}><ArrowLeft size={16} aria-hidden="true" />{labels.back}</Link>
          <div className="project-actions">
            {(["en", "fr"] as const).filter(target => target !== lang).map(target =>
              <Link key={target} href={caseHref(projectSlug(project), target)} hrefLang={target}>
                {{ en:"English", fr:"Français" }[target]}
              </Link>
            )}
          </div>
        </header>

        <header className="case-intro">
          <div className="case-identity">
            <p className="case-label">{labels.case}</p>
            <h1>{project.title}{restaurant && <> · <bdi lang="ar">{alSheikh.arabicName}</bdi></>}</h1>
            <p className="case-lead">{project.summary}</p>
            <div className="project-actions"><ProjectLinks project={project} lang={lang} /></div>
          </div>
          <dl className="case-facts">
            {facts.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{label === labels.status ? <ProjectStatusBadge project={project} lang={lang} /> : value}</dd></div>)}
          </dl>
        </header>

        <div className="case-hero-frame">
          <ProjectVisual source={hero} title={project.title} category={project.category}
            caption={`${labels.preview} · ${project.title}`} phone={project.phone ?? project.raqib} eager wide />
        </div>
        <nav className="case-chapters" aria-label={labels.chapters}>
          {chapters.map(([id, label, available]) => available &&
            <a key={id} href={"#" + id}>{label}</a>)}
        </nav>

        <div className="case-content">
          <CaseMilestones slug={projectSlug(project)} lang={lang} />
          <section id="overview">
            <h2>{labels.overview}</h2>
            {audience && <p className="case-audience"><strong>{fr ? "Public concerné" : "Who it serves"}</strong> {audience}</p>}
            {story ? <dl className="case-story">
              <div><dt>{labels.challenge}</dt><dd>{story[0]}</dd></div>
              <div><dt>{labels.solution}</dt><dd>{story[1]}</dd></div>
            </dl> : <p>{restaurant?.description ?? project.summary}</p>}
          </section>
          {restaurant && <section id="features">
            <h2>{fr ? "Fonctionnalités intégrées en développement" : "Capabilities implemented in development"}</h2>
            <dl className="case-story">{restaurant.groups.map(([group, items]) =>
              <div key={group}><dt>{group}</dt><dd><ul>{items.map(item => <li key={item}>{item}</li>)}</ul></dd></div>
            )}</dl>
            <details className="signature-arabic" lang="ar" dir="rtl">
              <summary>عن مشروع الشيخ</summary>
              <ProjectStatusBadge project={project} lang="ar" />
              <p>{alSheikh.ar.category} · متاح قريبًا</p>
              <p>{alSheikh.ar.summary}</p><p>{alSheikh.ar.description}</p>
              <dl className="case-story">{alSheikh.ar.groups.map(([group, items]) =>
                <div key={group}><dt>{group}</dt><dd><ul>{items.map(item => <li key={item}>{item}</li>)}</ul></dd></div>
              )}</dl>
              <p>{alSheikh.ar.pending}</p>
            </details>
          </section>}
          {!!features?.length && <section id="features">
            <h2>{labels.features}</h2>
            <ul className="case-feature-grid">{features.map(feature => <li key={feature}>{feature}</li>)}</ul>
          </section>}
          {hasArchitecture && <section id="architecture">
            <h2>{labels.architecture}</h2>
            {story && <p>{story[2]}</p>}
            {project.raqib && <ol className="case-architecture-flow" aria-label={labels.architecture}>
              {(fr ? ["Espaces par rôle", "Application Next.js", "Dossiers via Prisma"] :
                ["Role-based workspaces", "Next.js application", "Records via Prisma"]).map(layer => <li key={layer}>{layer}</li>)}
            </ol>}
            {restaurant ? <dl className="signature-stack">{Object.values(alSheikh.stack).map((names, index) =>
              <div key={names[0]}><dt>{(fr ? ["Langages", "Frameworks et interface", "Données", "Bibliothèques", "Outils"] :
                ["Languages", "Frameworks & interface", "Data", "Libraries", "Development tools"])[index]}</dt>
                <dd><Technologies project={project} names={names} /></dd></div>
            )}</dl> : <Technologies project={project} />}
            {!!relatedSkills.length && <nav className="case-related-skills" aria-label={labels.skills}>
              {relatedSkills.map(skill => <Link key={skill.anchor} href={homeHref("skills", skill.anchor)}>{skill.name}</Link>)}
            </nav>}
          </section>}
          {story && <section id="decisions"><h2>{labels.decisions}</h2><p>{story[3]}</p></section>}
          {project.budi && <section aria-labelledby="portfolio-validation">
            <h2 id="portfolio-validation">{fr ? "Vérification et limites" : "Verification and limits"}</h2>
            <p>{fr ? "Les mesures du site sont datées. Ask BUDI se limite aux informations approuvées du portfolio. Les projets externes possèdent leur propre état de développement."
              : "The site publishes dated measurements. Ask BUDI answers from approved portfolio information. External projects have their own development status."}</p>
            <Link href={`/${lang}/quality`}>Quality Proof</Link>
            <Image src="/images/projects/budi-portfolio/ascension-quality.webp"
              alt={fr ? "Page Quality Proof et ses résultats de test" : "Published test results on the Quality Proof page"}
              width={1240} height={775} sizes="(max-width: 760px) 92vw, 930px" style={{ width:"100%", height:"auto" }} />
          </section>}
          {(phases || project.timeline) && <section id="timeline">
            <h2>{fr ? "Étapes de développement" : "Development stages"}</h2>
            {phases && <ol className="case-phase-list">{phases.map(phase => <li key={phase}>{phase}</li>)}</ol>}
            {project.timeline && <p>{project.timeline}</p>}
          </section>}
          {gallery.length > 1 && <CaseGallery images={galleryFrames} title={project.title} fr={fr} />}
          <section id="status">
            <h2>{labels.status}</h2>
            <p>{projectStatus}</p>
            {restaurant && <p>{restaurant.pending}</p>}
            {project.impact && <p>{project.impact}</p>}
            {service && <Link className="project-text-action" href={homeHref("services", "explore-" + service.key)}>
              {labels.services} · {service[lang].name}
            </Link>}
          </section>
        </div>
        <footer className="case-final">
          <div className="case-footer-brand"><ProjectLogo project={project} />
            <Button asChild className="work-primary"><Link href={homeHref("contact", service ? studioServiceContactAnchor(service.key) : "contact")}>{labels.contact}</Link></Button>
          </div>
          <div className="project-actions">
            <ProjectLinks project={project} lang={lang} />
            <Link className="project-text-action" href={homeHref("projects")}>{labels.back}</Link>
          </div>
          {next && <Link className="case-next" href={caseHref(projectSlug(next))}>
            <span className="case-label">{labels.next}</span><strong>{next.title}</strong><ArrowUpRight size={22} aria-hidden="true" />
          </Link>}
        </footer>
      </article>
    </main>
  );
}
