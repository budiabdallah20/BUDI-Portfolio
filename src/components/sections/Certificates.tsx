import { useLanguage } from "@/components/providers/LanguageProvider";
import SectionIndexBackdrop from "@/components/home/SectionIndexBackdrop";
import { Award } from "lucide-react";
import ProofHeading from "./ProofHeading";
import "./proof-archive.css";

export default function Certificates() {
  const { lang } = useLanguage();
  const fr = lang === "fr";
  return <section id="certificates" className="cinema-section proof-section" aria-labelledby="certificates-heading">
    <SectionIndexBackdrop section="certificates" />
    <div className="cinema-section-inner">
      <ProofHeading id="certificates-heading" eyebrow={fr ? "Certificats" : "Certificates"}
        lines={fr ? ["Archives des", "réalisations"] : ["Archive of", "achievements"]} />
      <div className="proof-certificates-empty">
        <Award size={28} aria-hidden="true" />
        <div>
          <h3>{fr ? "Certificats bientôt disponibles" : "Certificates coming soon"}</h3>
          <p>{fr ? "Les certificats vérifiés seront ajoutés ici." : "Verified certificates will be added here."}</p>
        </div>
      </div>
    </div>
  </section>;
}
