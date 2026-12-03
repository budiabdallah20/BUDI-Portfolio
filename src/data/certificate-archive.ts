import type { AdminCert } from "@/components/admin/store";

export type Credential = Pick<AdminCert, "id" | "titleEn" | "titleFr" | "image"> & Partial<AdminCert>;

// Public release is intentionally held pending owner confirmation. CMS records
// are kept in the private dashboard and can be reviewed without public exposure.
export const publishedCredentials: readonly AdminCert[] = [];

export function isSampleCredential(item: Pick<Credential, "id" | "code" | "image">) {
  const seededCode = /^(?:cert-)?cert-(?:aws-24|meta-23|google-23|coursera-23|ibm-24|ms-24)$/i;
  return /^study-/i.test(item.id) || seededCode.test(item.id) || seededCode.test(item.code ?? "") ||
    /^\/images\/certificates\/(?:study-[^/]+|cert-[123]|aws|meta|google|coursera|ibm|ms)\.svg$/i.test(item.image);
}

function normalized(value?: string) {
  return (value ?? "").normalize("NFKC").trim().replace(/\s+/g, " ").toLowerCase();
}

export function eligibleIssuedCredentials(credentials: Credential[]) {

  const ids = new Set<string>();
  const records = new Set<string>();
  const issued: Credential[] = [];
  for (const item of credentials) {
    const id = normalized(item.id);
    const title = normalized(item.titleEn || item.titleFr);
    if (item.visible === false || isSampleCredential(item) || !title) continue;
    const evidence = [item.image, item.pdf, item.verify].some(value => value?.match(/^(?:\/(?![\/\\])|https:\/\/|data:(?:image\/|application\/pdf))/i));
    if (!evidence && !(item.code?.trim() && (item.issuerEn?.trim() || item.issuerFr?.trim()))) continue;
    const issuer = normalized(item.issuerEn || item.issuerFr);
    const date = normalized(item.issueDate || item.year);
    const fingerprints = [JSON.stringify([issuer, title, date])];
    if (item.code?.trim()) fingerprints.push(JSON.stringify([issuer, normalized(item.code)]));

    const duplicate = ids.has(id) || fingerprints.some(record => records.has(record));
    ids.add(id);
    for (const record of fingerprints) records.add(record);
    if (!duplicate) issued.push(item);
  }
  return issued;
}
