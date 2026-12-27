import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isLang } from "@/i18n/dictionaries";
import report from "@/data/quality-report.json";
import "@/components/intelligence/intelligence.css";

type QualityReport={
  date:string|null;environment:string;revision:string|null;
  checks:{name:string;status:"pass"|"fail";passed?:number;failed?:number}[];
  lighthouse:{device:string;performance:number|null;accessibility:number|null;bestPractices:number|null;seo:number|null;lcpMs:number|null;cls:number|null;tbtMs?:number|null}[];
};
const evidence:QualityReport=report as QualityReport;
export const metadata:Metadata={title:"Quality Proof",robots:{index:false,follow:true}};
export default async function QualityPage({params}:{params:Promise<{lang:string}>}){
  const {lang}=await params;
  if(!isLang(lang))notFound();
  const fr=lang==="fr";
  const unavailable=fr?"Indisponible":"Unavailable";
  return <main className="budi-intelligence-page">
    <a href={"/"+lang}>{fr?"Retour au portfolio":"Back to portfolio"}</a>
    <h1>Quality Proof</h1>
    <p>{fr?"Mesures d’une exécution datée du portfolio.":"Recorded checks from a dated run of the portfolio."}</p>
    {evidence.date?<p><time dateTime={evidence.date}>{new Intl.DateTimeFormat(lang,{dateStyle:"long",timeZone:"UTC"}).format(new Date(evidence.date))}</time> · {evidence.environment}{evidence.revision && " · "+evidence.revision}</p>:<p>{fr?"Aucun résultat validé.":"No verified measurements yet."}</p>}
    {evidence.checks.map(check=><details key={check.name} open>
      <summary>{check.name} · {check.status==="pass"?(fr?"Réussi":"Passed"):(fr?"Échec":"Failed")}</summary>
      {check.passed!==undefined && <p>{check.passed} {fr?"réussis":"passed"} · {check.failed??0} {fr?"échoués":"failed"}</p>}
    </details>)}
    {evidence.lighthouse.map(run=><details open key={run.device}><summary>Lighthouse · {run.device}</summary>
      <dl>{([["Performance",run.performance],[fr?"Accessibilité":"Accessibility",run.accessibility],[fr?"Bonnes pratiques":"Best Practices",run.bestPractices],["SEO",run.seo],["LCP",run.lcpMs === null ? null : run.lcpMs+" ms"],["CLS",run.cls],["TBT",run.tbtMs == null ? null : run.tbtMs+" ms"]] as const).map(([label,value])=><div key={label}><dt>{label}</dt><dd>{value??unavailable}</dd></div>)}</dl>
    </details>)}
    <p>{fr?"Lighthouse fournit des mesures de laboratoire. L’INP sur le terrain et l’indexation dans Google sont mesurés séparément.":"Lighthouse reports lab measurements. Field INP and Google indexing are measured separately."}</p>
  </main>;
}
