import { showcaseProjects } from "@/data/showcase-projects";
import { eligibleIssuedCredentials, type Credential } from "@/data/certificate-archive";
import type { Lang } from "@/i18n/dictionaries";
import type { RemoteContent } from "@/lib/content";

export function publishedProjectCount(content: RemoteContent | null, lang: Lang) {
  return showcaseProjects(content, lang).length;
}

export function issuedCredentialCount(credentials: Credential[], offline: boolean) {
  return offline ? null : eligibleIssuedCredentials(credentials).length;
}