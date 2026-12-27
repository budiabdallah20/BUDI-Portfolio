import { notFound } from "next/navigation";
import HomeShell from "@/components/home/HomeShell";
import LinkedData from "@/components/seo/LinkedData";
import { completeHomeVisibility } from "@/config/home-visibility";
import { isLang } from "@/i18n/dictionaries";
import { fetchContent } from "@/lib/content";
import { profileLinkedData } from "@/lib/linked-data";
import { homeMetadata } from "@/lib/public-metadata";

type Props = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Props) {
  const { lang } = await params;
  return isLang(lang) ? homeMetadata(lang) : {};
}

export default async function LegacyHome({ params }: Props) {
  const { lang } = await params;
  if (process.env.BUDI_PORTFOLIO_LAYOUT !== "legacy" || !isLang(lang)) notFound();
  return <>
    <LinkedData value={profileLinkedData(lang)} />
    <HomeShell content={await fetchContent({ settingsImages: true })} visibility={completeHomeVisibility} />
  </>;
}
