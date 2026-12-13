import { budiPortfolio } from "@/data/budi-portfolio";
import { raqibProject } from "@/data/raqib-project";
import { lamma, lammaProject } from "@/data/lamma-project";
import { alSheikh } from "@/data/al-sheikh-project";
import { projectCoverFor } from "@/data/project-covers";
import { projectSkillTechnologies } from "@/data/project-skill-relationships";
import { getProjectAvailability } from "@/lib/project-availability";
import { isPublicStudioProject, isRaqibProject, studioProjectHighlights, studioProjectLink, studioProjectTechnologies } from "@/lib/studio-projects";
import { dictionaries, type Lang } from "@/i18n/dictionaries";
import type { RemoteContent } from "@/lib/content";

function isBudiPortfolio(project: { id?: string; title: string; github: string }) {
  return project.id === "proj-budi-s" || /\/(?:budi-s-|budi-portfolio)\/?$/i.test(project.github) ||
    /^budi (?:platform|portfolio)$/i.test(project.title.trim());
}

const frenchCategories = new Map([
  ["Education", "Éducation"],
  ["Personal", "Personnel"],
  ["Healthcare SaaS", "SaaS médical"],
]);

export function showcaseProjects(content: RemoteContent | null, lang: Lang) {
  const fr = lang === "fr";
  const existing: (RemoteContent["projects"][number] | (typeof dictionaries)["en"]["projects"]["items"][number])[] = content ? content.projects.filter(isPublicStudioProject).sort((a,b) =>
    (a.sortOrder ?? 0) - (b.sortOrder ?? 0) || Number(b.featured) - Number(a.featured))
    : dictionaries[lang].projects.items.filter(isPublicStudioProject);
  const fallbackPortfolio = dictionaries[lang].projects.items.find(isBudiPortfolio);
  const signature = [lammaProject.github, alSheikh.repository].map(url => url.toLowerCase());
  const rows = existing.filter(project => !(
    ("id" in project && (project.id === lamma.id || project.id === alSheikh.id)) ||
    signature.includes(project.github.replace(/(?:\.git)?\/?$/, "").toLowerCase())
  ));
  if (fallbackPortfolio && !rows.some(isBudiPortfolio)) rows.push(fallbackPortfolio);
  rows.push(lammaProject);
  const projects = rows.map(project => {
    const remote = "id" in project ? project : undefined;
    const key = remote?.id ?? project.github ?? project.title;
    const budi = isBudiPortfolio(project);
    const title = budi ? "BUDI Portfolio" : fr && remote?.titleFr ? remote.titleFr : project.title;
    const raqib = isRaqibProject({ key, github:project.github, name:title });
    const demoComingSoon = raqib || key === lamma.id;
    const legacyLikeId = project.github || project.title;
    const isLamma = key === lamma.id;
    const likeId = isLamma ? key : content && Object.hasOwn(content.likes, key) && !Object.hasOwn(content.likes, legacyLikeId)
      ? key : (project.github || remote?.id || project.title);
    const availability = remote ? getProjectAvailability(remote) : { state:project.status === "completed" ? "available" : "in-progress", deadline:undefined };
    return {
      key, likeId, title, raqib, budi, lamma: key === lamma.id, featured:remote?.featured === true,
      sheikh: false, demoComingSoon, phone: undefined as string | undefined,
      category: isLamma && fr ? "Jeu de groupe" : fr ? frenchCategories.get(project.category) ?? project.category : project.category, year:project.year,
      summary:budi ? budiPortfolio[lang].summary : raqib ? raqibProject[lang].summary : fr && remote?.descFr ? remote.descFr : project.desc,
      tech:isLamma ? lammaProject.tech : studioProjectTechnologies({ github: project.github, title, tech: budi ? [] : project.tech, raqib, budi }),
      points:raqib ? raqibProject[lang].features : (fr && remote?.briefFr?.length ? remote.briefFr : remote?.briefEn)?.length
        ? (fr && remote?.briefFr?.length ? remote.briefFr : remote?.briefEn) : studioProjectHighlights(project.github,lang),
      role:budi ? budiPortfolio[lang].contribution : raqib ? undefined : fr ? remote?.roleFr || remote?.roleEn : remote?.roleEn,
      timeline:raqib ? raqibProject[lang].progress : budi ? undefined : fr ? remote?.timelineFr || remote?.timelineEn : remote?.timelineEn,
      impact:budi ? budiPortfolio[lang].stack : raqib ? undefined : fr ? remote?.impactFr || remote?.impactEn : remote?.impactEn,
      gallery:budi ? budiPortfolio.gallery : remote?.gallery ?? [],
      cover:budi ? budiPortfolio.gallery[0] : remote?.image || projectCoverFor(project.github),
      repo:budi ? budiPortfolio.repository : raqib ? raqibProject.repository : studioProjectLink(project.github),
      demo:budi ? budiPortfolio.url : demoComingSoon ? undefined : studioProjectLink(remote?.demo),
      status:budi ? "available" as const : raqib ? "in-progress" as const : availability.state,
      deadline:budi || raqib ? undefined : availability.deadline,
      likes:content && remote ? content.likes[likeId] ?? content.likes[key] ?? 0 : undefined,
    };
  });
  projects.push({
    key: alSheikh.id, likeId: alSheikh.id, title: alSheikh.title,
    lamma: false, sheikh: true, raqib: false, budi: false, featured: false, demoComingSoon: true,
    category: alSheikh[lang].category, summary: alSheikh[lang].summary, year: "2026",
    tech: Object.values(alSheikh.stack).flatMap(group => [...group]), points: [],
    role: alSheikh[lang].role, timeline: undefined, impact: undefined,
    gallery: alSheikh.gallery, cover: alSheikh.cover, phone: alSheikh.phone,
    repo: alSheikh.repository, demo: undefined, status: "in-progress", deadline: undefined,
    likes: content?.likes[alSheikh.id],
  });
  const seen = new Set<string>();
  return projects.filter(project => {
    const identity = project.budi ? "budi-portfolio" : project.raqib ? "raqib" :
      (project.repo?.replace(/\/$/, "") || project.key).normalize("NFKC").trim().toLowerCase();
    if (seen.has(identity)) return false;
    seen.add(identity);
    return true;
  }).map(project => ({ ...project, tech: projectSkillTechnologies(projectSlug(project), project.tech) }));
}


export const projectAnchor = (key: string) => "work-" + encodeURIComponent(key).replaceAll("%", "_");

export function projectSlug(project: { lamma?: boolean; sheikh?: boolean; budi?: boolean; raqib?: boolean; key: string }): string {
  if (project.lamma) return "lamma";
  if (project.sheikh) return alSheikh.slug;
  if (project.budi) return "budi-portfolio";
  if (project.raqib) return "raqib";
  const match = /^https?:\/\/[^/]+\/(?:[^/]+\/)*([^/?#]+)\/?$/i.exec(project.key);
  return (match?.[1] ?? project.key).normalize("NFC");
}
