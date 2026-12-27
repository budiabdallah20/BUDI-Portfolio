import {
  courseStatusLabels, footballTotals, milestoneDate, milestoneText, publishedMilestones,
  type Competition, type MilestoneLanguage,
} from "@/data/milestones";
import type { KnowledgeEntry } from "@/lib/ask-budi";
import type { Lang } from "@/i18n/dictionaries";

const languages = ["ar", "en", "fr"] as const;

function localized(answer: (lang: MilestoneLanguage) => string) {
  return { ar:answer("ar"), en:answer("en"), fr:answer("fr") };
}

export function milestoneKnowledge(siteLanguage: Lang): KnowledgeEntry[] {
  const records = publishedMilestones();
  const totals = footballTotals(records);
  const awards = records.filter((item): item is Competition => item.kind === "competition" && item.sport === "football");
  const events = records.filter(item => item.kind === "event");
  const courses = records.filter(item => item.kind === "course");
  const certificates = records.filter(item => item.kind === "certificate");
  const action = (anchor: string) => [{
    label: siteLanguage === "fr" ? "Réalisations" : "Milestones",
    href: `/${siteLanguage}/milestones` + (anchor ? "#" + anchor : ""),
  }];
  const titleList = (items: typeof records, lang: MilestoneLanguage) => items.map(item => milestoneText(item.title, lang)).join(lang === "ar" ? "، " : " · ");

  return [
    {
      id:"milestones", aliases:["انجازات","انجازاته","بطولات وفعاليات","achievements","milestones","realisations"],
      answers:{
        ar:`في الإنجازات هتلاقي ${totals.total} ميداليات كرة قدم، و${events.length} فعاليات، و${courses.length} مسارات تعلّم.`,
        en:`Milestones includes ${totals.total} football medals, ${events.length} events and ${courses.length} learning tracks.`,
        fr:`La page présente ${totals.total} médailles de football, ${events.length} événements et ${courses.length} parcours de formation.`,
      }, actions:action(""),
    },
    {
      id:"football-awards", aliases:["ميداليه","ميداليه كام","ميداليات","ميدالياته","كام ميداليه","اخد كام ميداليه","واخد كام ميداليه","بطولات","بطولات كره","كسبت بطولات كره ايه","كسب بطولات","بطولاته","جوائز","ذهبيه","فضيه","medals","football awards","football tournaments","medailles","tournois de football"],
      answers:{
        ar:`محمد عنده ${totals.total} ميداليات في كرة القدم: ${totals.gold} ذهبية و${totals.silver} فضية. حقق المركز الأول ${totals.first} مرات والمركز التاني ${totals.second} مرة. البطولات: ${titleList(awards,"ar")}.`,
        en:`Mohamed earned ${totals.total} football medals: ${totals.gold} gold and ${totals.silver} silver. He recorded ${totals.first} first-place results and ${totals.second} runner-up result. Tournaments: ${titleList(awards,"en")}.`,
        fr:`Mohamed a remporté ${totals.total} médailles de football : ${totals.gold} en or et ${totals.silver} en argent. Il a terminé ${totals.first} fois premier et ${totals.second} fois deuxième. Tournois : ${titleList(awards,"fr")}.`,
      }, actions:action("awards"),
    },
    {
      id:"milestone-events", aliases:["فعاليات","فعالياته","الفعاليات","مشاركات","فعاليات شارك فيها","شارك في ايه","events","participation","evenements"],
      answers:localized(lang => titleList(events,lang)), actions:action("events"),
    },
    {
      id:"milestone-courses", aliases:["كورسات","كورسات ايه","كورسات حاليا","الكورسات","كورسات بيتعلمها","كورس","الدورات","يتعلم كورسات","courses","current courses","cours","formations"],
      answers:localized(lang => courses.map(course => milestoneText(course.title,lang) + " · " + courseStatusLabels[lang][course.status]).join("\n")),
      actions:action("courses"),
    },
    {
      id:"milestone-certificates", aliases:["شهادات","شهاداته","الشهادات","عنده شهادات","عنده شهادات ايه","استلم شهاده","شهاده معتمده","certificates","credentials","certifications","certificats"],
      answers:certificates.length ? localized(lang => titleList(certificates,lang)) : {
        ar:"لسه مفيش شهادات منشورة في صفحة الإنجازات. هتظهر لما تتصدر رسميًا ويتوافق على نشرها.",
        en:"There are no published certificates yet. Issued credentials will appear here once approved for publication.",
        fr:"Aucun certificat n’est encore publié. Les justificatifs seront affichés après leur délivrance et l’autorisation de les publier.",
      }, actions:action("certificates"),
    },
    ...events.map(event => ({
      id:"event:" + event.id,
      aliases:[...languages.map(lang => milestoneText(event.title,lang)), ...event.aliases ?? []],
      answers:localized(lang => [
        milestoneText(event.title,lang),
        milestoneDate(event.start,lang,event.end),
        event.venue && milestoneText(event.venue,lang),
        milestoneText(event.description,lang),
        event.featured && {
          ar:"السجل المنشور بيوثّق المشاركة، ومفيش جايزة أو شهادة مسجلة لمحمد في الفعالية دي.",
          en:"The published record documents participation and lists no award or certificate for Mohamed at this event.",
          fr:"La fiche documente la participation de Mohamed. Aucun prix ni certificat n’y est enregistré.",
        }[lang],
      ].filter(Boolean).join("\n")),
      actions:action(event.id),
    })),
    ...courses.map(course => ({
      id:"course:" + course.id,
      aliases:[...languages.map(lang => milestoneText(course.title,lang)), ...course.aliases ?? []],
      answers:localized(lang => [
        milestoneText(course.title,lang) + " · " + courseStatusLabels[lang][course.status],
        course.description && milestoneText(course.description,lang),
      ].filter(Boolean).join("\n")),
      actions:action(course.id),
    })),
    ...awards.map(award => ({
      id:"award:" + award.id,
      aliases:languages.map(lang => milestoneText(award.title,lang)),
      answers:localized(lang => [
        milestoneText(award.title,lang),
        award.ranking === 1 ? { ar:"المركز الأول", en:"First place", fr:"Première place" }[lang]
          : award.ranking === 2 ? { ar:"المركز الثاني", en:"Second place", fr:"Deuxième place" }[lang] : undefined,
        ...award.awards.map(item => milestoneText(item.title,lang)),
      ].filter(Boolean).join(" · ")),
      actions:action(award.id),
    })),
  ];
}
