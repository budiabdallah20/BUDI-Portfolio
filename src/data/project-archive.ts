/** Internal publication overlay. The original CMS row, source and media stay in place. */
export const dentalArchive = {
  status: "archived",
  keys: ["proj-budi-dental", "proj-dental-system", "dental-system"],
  repository: "https://github.com/budiabdallah20/dental-system",
  media: "/images/projects/budi-dental.svg",
} as const;

export function isArchivedProject(project: { id?: string; title: string; titleFr?: string; github?: string }) {
  return dentalArchive.keys.some(key => key === project.id?.toLowerCase()) ||
    project.github?.replace(/\/$/, "").toLowerCase() === dentalArchive.repository ||
    [project.title, project.titleFr].some(title => /^budi\s+dental\b/i.test(title?.trim() ?? ""));
}
