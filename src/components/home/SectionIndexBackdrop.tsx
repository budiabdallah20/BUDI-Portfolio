import { showPublicCertificates } from "@/config/home-visibility";

const indices = { about: "02", services: "03", projects: "04", skills: "05", certificates: "06", contact: showPublicCertificates ? "07" : "06" } as const;

export default function SectionIndexBackdrop({ section }: { section: keyof typeof indices }) {
  return <span className="section-index-backdrop" aria-hidden="true"><span>{indices[section]}</span></span>;
}
