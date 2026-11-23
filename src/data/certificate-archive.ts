import type { AdminCert } from "@/components/admin/store";

export type Credential = Pick<AdminCert, "id" | "titleEn" | "titleFr" | "image"> & Partial<AdminCert>;

const offlineStudies: Credential[] = [
  { id: "study-english", titleEn: "English language · B2 theme", titleFr: "Anglais · thème B2", image: "/images/certificates/study-english.svg" },
  { id: "study-microsoft", titleEn: "Technology learning paths", titleFr: "Parcours technologiques", image: "/images/certificates/study-microsoft.svg" },
  { id: "study-cyber", titleEn: "Introduction to Cybersecurity", titleFr: "Introduction à la cybersécurité", image: "/images/certificates/study-cyber.svg" },
  { id: "study-network", titleEn: "Networking Basics", titleFr: "Fondamentaux des réseaux", image: "/images/certificates/study-network.svg" },
];

export function certificateArchive(remote?: AdminCert[]) {
  const published = (remote ?? []).filter(cert => cert.visible !== false);
  const isStudy = (cert: Credential) => /^study-/i.test(cert.id);
  const credentials = published.filter(cert => !isStudy(cert) && Boolean(cert.titleEn?.trim() || cert.titleFr?.trim()))
    .sort((a, b) => Number(b.featured) - Number(a.featured) || (b.issueDate || b.year || "").localeCompare(a.issueDate || a.year || ""));
  const studies = remote ? published.filter(isStudy) : offlineStudies;
  return { credentials, studies, total: credentials.length + studies.length, offline: !remote };
}
