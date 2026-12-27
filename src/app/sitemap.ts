import type { MetadataRoute } from "next";
import { siteConfig } from "@/config/site";
import { fetchContent } from "@/lib/content";
import { projectSlug, showcaseProjects } from "@/data/showcase-projects";
import { localizedAlternates, milestoneAlternates } from "@/lib/public-metadata";
import { publishedMilestones } from "@/data/milestones";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  if (process.env.VERCEL_ENV === "preview") return [];
  const content = await fetchContent({ engagement: false });
  const en = new Set(showcaseProjects(content, "en").map(projectSlug));
  const fr = new Set(showcaseProjects(content, "fr").map(projectSlug));
  const slugs = [...new Set([...en, ...fr])].sort();
  const languagePairs = ["", "/support", "/legal", ...slugs.filter(slug => en.has(slug) && fr.has(slug)).map(slug => "/projects/" + encodeURIComponent(slug))];
  const localized = languagePairs.flatMap(suffix => (["en", "fr"] as const).map(lang => ({
    url: `${siteConfig.url}/${lang}${suffix}`,
    alternates: { languages: localizedAlternates(lang, suffix).languages! },
  })));
  const singleLanguageProjects = slugs.filter(slug => en.has(slug) !== fr.has(slug)).map(slug => ({
    url: `${siteConfig.url}/${en.has(slug) ? "en" : "fr"}/projects/${encodeURIComponent(slug)}`,
  }));
  const milestones = publishedMilestones().length > 0 ? (["en","fr","ar"] as const).map(lang => ({
    url:`${siteConfig.url}/${lang}/milestones`,
    alternates:{ languages:milestoneAlternates(lang).languages! },
  })) : [];
  return [...localized, ...singleLanguageProjects, ...milestones, { url: `${siteConfig.url}/security` }];
}
