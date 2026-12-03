import { editorialSkills } from "@/data/editorial-skills";
import { projectSlug, showcaseProjects } from "@/data/showcase-projects";
import { studioServiceMatches, studioServices } from "@/data/studio-services";
import type { Lang } from "@/i18n/dictionaries";
import type { RemoteContent } from "@/lib/content";
import { techLogo } from "@/data/techLogos";
import { canonicalTechnology, skillMatchesTech } from "@/lib/skill-usage";

export function cinematicServices(content: RemoteContent | null, lang: Lang) {
  const projects = showcaseProjects(content, lang);
  const skills = editorialSkills(content, lang);
  return studioServices.map(service => {
    const project = projects.find(item => projectSlug(item) === service.projectId);
    const record = content?.services.find(row => row.visible !== false &&
      [row.title, row.titleFr].some(title => title && studioServiceMatches(service.key, title)));
    const listed = skills.filter(skill => {
      const configured = service.skillIds.some(id => id === skill.technology) ||
        record?.tags.some(tag => skillMatchesTech(skill.name, tag));
      return configured && (!project || project.tech.some(tag => skillMatchesTech(skill.name, tag)) ||
        record?.tags.some(tag => skillMatchesTech(skill.name, tag)));
    });
    const candidates = [...(project?.tech ?? []), ...(record?.tags ?? [])];
    const mapped = new Map<string, { name: string; logo?: string; anchor?: string }>();
    for (const skill of listed) mapped.set(skill.technology, skill);
    for (const name of candidates) {
      const id = canonicalTechnology(name);
      const logo = techLogo(name);
      const configured = service.skillIds.some(key => key === id) ||
        (logo && record?.tags.some(tag => skillMatchesTech(name, tag)));
      if (mapped.has(id) || !configured) continue;
      mapped.set(id, { name, logo: logo ?? undefined });
    }
    return {
      service,
      project,
      skills: [...mapped.values()],
    };
  });
}
