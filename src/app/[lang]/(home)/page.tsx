import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import dynamicComponent from "next/dynamic";
import EditorialLanding from "@/components/home/EditorialLanding";
import { siteConfig } from "@/config/site";
import { completeHomeVisibility } from "@/config/home-visibility";
import { fetchContent } from "@/lib/content";
import { approvedInstaPayLink } from "@/data/support-methods";
import { getAcademicStatus } from "@/lib/education";
import { isLang } from "@/i18n/dictionaries";
import { siteNowContent } from "@/lib/budi-now-content";
import { BudiNow } from "@/components/personal/PersonalSections";
import { Prayer } from "@/components/personal/Remembrance";
import LifeInFrames from "@/components/personal/LifeInFrames";
import { approvedMemoryPhotos, lifeInFramesEnabled } from "@/data/life-in-frames";
import { previewMemoryPhotos } from "@/lib/memory-preview";

const LegacyHome = dynamicComponent(() => import("@/components/home/HomeShell"));

/**
 * ALWAYS fresh — zero stale cache, by owner demand: every dashboard edit
 * (skill hide, badge, hero/about image, anything) must appear on the live
 * site within seconds, no refresh. So this page renders on every request
 * straight from Supabase instead of serving ISR snapshots.
 * Cost: one server render + a few DB reads per visit — negligible at
 * portfolio traffic, and crawlers still get full SSR HTML for SEO.
 */
export const dynamic = "force-dynamic";

interface LangRouteParams {
  lang: string;
}

/** The URL owns the language — /en and /fr are the only valid homes. */
export async function generateMetadata({
  params,
}: {
  params: Promise<LangRouteParams>;
}): Promise<Metadata> {
  const { lang } = await params;
  const valid = isLang(lang) ? lang : "en";
  return {
    title: siteConfig.title,
    description: siteConfig.description,
    alternates: {
      canonical: `${siteConfig.url}/${valid}`,
      languages: {
        en: `${siteConfig.url}/en`,
        fr: `${siteConfig.url}/fr`,
        "x-default": `${siteConfig.url}/en`,
      },
    },
    openGraph: {
      locale: valid === "fr" ? "fr_FR" : "en_US",
      url: `${siteConfig.url}/${valid}`,
    },
  };
}

export default async function HomePage({
  params,
}: {
  params: Promise<LangRouteParams>;
}): Promise<React.JSX.Element> {
  const { lang } = await params;
  if (lang === "ar") redirect("/en");
  if (!isLang(lang)) notFound();
  const visibility = completeHomeVisibility;
  const instaPayHref = approvedInstaPayLink(process.env.BUDI_INSTAPAY_LINK);
  if (process.env.BUDI_PORTFOLIO_LAYOUT === "legacy") return <LegacyHome content={await fetchContent()} visibility={visibility} />;
  const [content, now, preview] = await Promise.all([fetchContent(), siteNowContent.read(), previewMemoryPhotos()]);
  const photos = lifeInFramesEnabled ? (preview.length ? preview : approvedMemoryPhotos) : [];
  return <EditorialLanding content={content} visibility={visibility} instaPayHref={instaPayHref} academic={getAcademicStatus()}
    year={new Intl.DateTimeFormat("en", { timeZone: "Africa/Cairo", year: "numeric" }).format()}
    personal={{
      now: <BudiNow lang={lang} data={now} />,
      prayer: <Prayer lang={lang} />,
      gallery: photos.length ? <LifeInFrames photos={photos} lang={lang} preview={preview.length > 0} /> : null,
    }} />;
}
