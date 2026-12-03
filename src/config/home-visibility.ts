const optionalSections = ["about", "projects", "skills", "certificates", "contact", "footer"] as const;
type OptionalSection = (typeof optionalSections)[number];

export type HomeVisibility = Record<OptionalSection, boolean>;

export const completeHomeVisibility: HomeVisibility = {
  about: true,
  projects: true,
  skills: true,
  certificates: true,
  contact: true,
  footer: true,
};

export function homeSectionHref(
  href: string,
  visibility?: HomeVisibility,
  section = optionalSections.find(key => href === `#${key}`),
): string {
  return section && visibility?.[section] === false ? `?sections=all${href}` : href;
}

export function isHomeAnchorVisible(href: string, visibility?: HomeVisibility): boolean {
  return homeSectionHref(href, visibility) === href;
}
