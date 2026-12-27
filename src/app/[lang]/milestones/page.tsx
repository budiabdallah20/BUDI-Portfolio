import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isLang } from "@/i18n/dictionaries";
import { milestoneDate, publishedMilestones } from "@/data/milestones";
import Milestones from "@/components/intelligence/Milestones";
import { milestoneAlternates } from "@/lib/public-metadata";
import { siteConfig } from "@/config/site";

type PageProps = { params: Promise<{ lang:string }> };

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { lang } = await params;
  if (!isLang(lang) && lang !== "ar") return {};
  const title = { ar:"إنجازات بودي", fr:"Réalisations BUDI", en:"BUDI Milestones" }[lang];
  const description = {
    ar:"إنجازات محمد عبدالله الرياضية في السويس، والفعاليات التي شارك فيها ومسارات التعلّم الحالية.",
    fr:"Les résultats sportifs de Mohamed Abdallah à Suez, ses participations et ses formations en cours.",
    en:"Mohamed Abdallah’s football results in Suez, event participation and current learning tracks.",
  }[lang];
  return {
    title, description,
    alternates:milestoneAlternates(lang),
    openGraph:{ title, description, type:"website", url:`${siteConfig.url}/${lang}/milestones`, images:[{ url:"/opengraph-image", alt:title }] },
    twitter:{ card:"summary_large_image", title, description, images:["/opengraph-image"] },
    robots:{ index:publishedMilestones().length > 0, follow:true },
  };
}
export default async function MilestonePage({params}:PageProps) {
  const {lang}=await params;
  if (!isLang(lang) && lang !== "ar") notFound();
  const records = publishedMilestones();
  const dateLabels: Record<string, string> = {};
  for (const record of records) {
    const date = record.kind === "event" ? milestoneDate(record.start,lang,record.end)
      : record.kind === "certificate" ? milestoneDate(record.issued,lang)
      : record.kind === "competition" ? milestoneDate(record.date,lang)
      : milestoneDate(record.start,lang,record.end);
    if (date) dateLabels[record.id] = date;
  }
  return <Milestones lang={lang} records={records} dateLabels={dateLabels} />;
}
