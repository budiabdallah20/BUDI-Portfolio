import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import EditorialLanding from "@/components/home/EditorialLanding";
import { homeMetadata } from "@/lib/public-metadata";
import LinkedData from "@/components/seo/LinkedData";
import { profileLinkedData } from "@/lib/linked-data";
import { completeHomeVisibility } from "@/config/home-visibility";
import { readHomeSnapshot } from "@/lib/home-snapshot";
import { getAcademicStatus } from "@/lib/education";
import { isLang } from "@/i18n/dictionaries";
import { siteNowContent } from "@/lib/budi-now-content";
import { BudiNow } from "@/components/personal/PersonalSections";
import { Prayer } from "@/components/personal/Remembrance";
import LifeInFrames from "@/components/personal/LifeInFrames";
import { approvedMemoryPhotos, lifeInFramesEnabled } from "@/data/life-in-frames";
import { previewMemoryPhotos } from "@/lib/memory-preview";
import { liveFramePhotos } from "@/data/live-frame";
import MilestoneHighlights from "@/components/intelligence/MilestoneHighlights";
import { connectQrImage } from "@/lib/connect-qr";
import { dynamicAvailability } from "@/components/WorkStatus";

/** Keep SSR and let the browser pick up dashboard changes without a reload. */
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
  return isLang(lang) ? homeMetadata(lang) : {};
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
  const profile = <LinkedData value={profileLinkedData(lang)} />;
  const [snapshot, now, preview, connectQr] = await Promise.all([
    readHomeSnapshot(), siteNowContent.read(), previewMemoryPhotos(), connectQrImage(lang),
  ]);
  const extraPhotos = preview.length ? preview : lifeInFramesEnabled ? approvedMemoryPhotos : [];
  const photos = [
    ...liveFramePhotos.map(photo => ({ ...photo, id: photo.src, thumbnail: photo.src, full: photo.src })),
    // This portrait is already present in the original strip.
    ...extraPhotos.filter(photo => photo.id !== "red-jacket"),
  ];
  const academic = getAcademicStatus();
  const { content, deferred } = snapshot;
  const mode = process.env.BUDI_ASK_EMAIL_MODE;
  return <>{profile}<EditorialLanding content={content} deferredContent={deferred} visibility={visibility} academic={academic} connectQr={connectQr}
    availability={dynamicAvailability(content?.settings)}
    intelligence={{emailNotifications:mode==="test" || mode==="live" ? mode : null, sound:process.env.BUDI_SOUND_ENABLED!=="0"}}
    year={new Intl.DateTimeFormat("en", { timeZone: "Africa/Cairo", year: "numeric" }).format()}
    personal={{
      learning: now.learning,
      now: <BudiNow lang={lang} data={now} />,
      prayer: <Prayer lang={lang} />,
      gallery: <LifeInFrames photos={photos} lang={lang} />,
      milestones: <MilestoneHighlights lang={lang} />,
    }} /></>;
}
