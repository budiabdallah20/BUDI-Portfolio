import { publishedCredentials } from "@/data/certificate-archive";

const optionalSections = ["about", "projects", "skills", "certificates", "contact", "footer"] as const;
type OptionalSection = (typeof optionalSections)[number];

export type HomeVisibility = Record<OptionalSection, boolean>;

export const publicCertificatesEnabled = false;
export const showPublicCertificates = publicCertificatesEnabled && publishedCredentials.length > 0;

export const completeHomeVisibility: HomeVisibility = {
  about: true,
  projects: true,
  skills: true,
  certificates: showPublicCertificates,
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
