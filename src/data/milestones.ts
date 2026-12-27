import { milestoneContent } from "./milestone-content";

export type MilestoneLanguage = "en" | "fr" | "ar";
type Localized = Record<"en" | "fr", string> & { ar?: string };
export type Organization = { name: string; logo?: string };
type Base = { id: string; title: Localized; published: boolean; aliases?: readonly string[] };
export type Course = Base & { kind:"course"; provider:string; category:string | Localized; description?:Localized; brands?:readonly Organization[]; start?:string; end?:string; completedUnits?:number; totalUnits?:number; status:"planned"|"in-progress"|"completed"|"awaiting-certificate"|"certified"|"completed-no-certificate"; certificateId?:string };
export type Certificate = Base & { kind:"certificate"; issuer:string; issued:string; credentialId?:string; evidence?:string; verification?:string; relatedId?:string };
export type MilestoneEvent = Base & { kind:"event"; category?:Localized; start?:string; end?:string; organizer?:string; venue?:Localized; role:Localized; description:Localized; brands?:readonly Organization[]; poster?:string; featured?:boolean; accent?:"green"|"art"|"film" };
export type Competition = Base & { kind:"competition"; date?:string; sport?:"football"; category?:Localized; status:"participated"|"qualified"|"finalist"|"ranked"|"winner"; ranking?:number; awards:readonly { id:string; title:Localized; medal?:"gold"|"silver" }[] };
export type Milestone = Course | Certificate | MilestoneEvent | Competition;

export const milestoneRecords: readonly Milestone[] = milestoneContent;
export const milestoneCategories = ["certificate","course","event","competition"] as const;
export const milestoneCategoryLabels = {
  en:["Certificates","Courses","Events","Competitions & awards"],
  fr:["Certificats","Cours","Événements","Concours et distinctions"],
  ar:["الشهادات","الكورسات","الفعاليات","البطولات والجوائز"],
} as const;

export const courseStatusLabels = {
  en:{ planned:"Planned","in-progress":"In progress",completed:"Completed","awaiting-certificate":"Awaiting certificate",certified:"Certified","completed-no-certificate":"Completed · No certificate" },
  fr:{ planned:"Prévu","in-progress":"En cours",completed:"Terminé","awaiting-certificate":"En attente du certificat",certified:"Certifié","completed-no-certificate":"Terminé · Sans certificat" },
  ar:{ planned:"مخطط له","in-progress":"قيد الدراسة",completed:"مكتمل","awaiting-certificate":"في انتظار الشهادة",certified:"موثّق بشهادة","completed-no-certificate":"مكتمل · بدون شهادة" },
} satisfies Record<MilestoneLanguage, Record<Course["status"], string>>;

export function milestoneText(value: Localized | string, lang: MilestoneLanguage) {
  return typeof value === "string" ? value : value[lang] ?? value.en;
}

export function milestoneDate(start: string | undefined, lang: MilestoneLanguage, end?: string) {
  if (!start) return undefined;
  const formatter = new Intl.DateTimeFormat({ en:"en-GB", fr:"fr-FR", ar:"ar-EG" }[lang], {
    day:"numeric", month:"long", year:"numeric", timeZone:"UTC",
  });
  const from = new Date(start + "T00:00:00Z");
  return end ? formatter.formatRange(from, new Date(end + "T00:00:00Z")) : formatter.format(from);
}

export function courseProgress(course: Course) {
  const { completedUnits, totalUnits } = course;
  if (completedUnits === undefined || totalUnits === undefined || !Number.isInteger(completedUnits)
      || !Number.isInteger(totalUnits) || totalUnits <= 0 || completedUnits < 0 || completedUnits > totalUnits) return undefined;
  return Math.round(100 * completedUnits / totalUnits);
}

export function footballTotals(records: readonly Milestone[]) {
  const results = records.filter((record): record is Competition => record.kind === "competition" && record.sport === "football");
  const medals = results.flatMap(record => record.awards);
  const gold = medals.filter(award => award.medal === "gold").length;
  const silver = medals.filter(award => award.medal === "silver").length;
  return { gold, silver, total: gold + silver, first: results.filter(record => record.ranking === 1).length, second: results.filter(record => record.ranking === 2).length };
}

export function publishedMilestones(records: readonly Milestone[] = milestoneRecords): Milestone[] {
  const byId = new Map<string,Milestone>();
  const credentials = new Set<string>();
  for (const row of records) {
    if (!row.published || !row.id || byId.has(row.id)) continue;
    if (row.kind === "certificate") {
      const fingerprint = [row.issuer, row.credentialId || row.title.en, row.credentialId ? "" : row.issued].join("|").normalize("NFKC").trim().toLowerCase();
      if (credentials.has(fingerprint)) continue;
      credentials.add(fingerprint);
    }
    byId.set(row.id,row);
  }
  return [...byId.values()].map(row => {
    if (row.kind === "course") {
      const linked = row.certificateId ? byId.get(row.certificateId) : undefined;
      const certificateId = linked?.kind === "certificate" && (!linked.relatedId || linked.relatedId === row.id) ? linked.id : undefined;
      return {...row, certificateId, status: row.status === "certified" && !certificateId ? "awaiting-certificate" : row.status};
    }
    if (row.kind === "certificate") {
      const linked = row.relatedId ? byId.get(row.relatedId) : undefined;
      return {...row, relatedId: linked?.kind === "course" || linked?.kind === "competition" ? linked.id : undefined};
    }
    if (row.kind === "competition") return {...row, awards:[...new Map(row.awards.map(award=>[award.id,award])).values()]};
    return row;
  });
}
