import type { Metadata } from "next";
import { publicIdentity, siteConfig } from "@/config/site";
import { publicHttpsUrl } from "@/data/human-side";
import type { Lang } from "@/i18n/dictionaries";
import type { MilestoneLanguage } from "@/data/milestones";

const socialImage = "/opengraph-image";

export function localizedAlternates(lang: Lang, suffix = ""): NonNullable<Metadata["alternates"]> {
  const en = siteConfig.url + "/en" + suffix;
  const fr = siteConfig.url + "/fr" + suffix;
  return { canonical: lang === "fr" ? fr : en, languages: { en, fr, "x-default": en } };
}

export function localizedPageMetadata(lang: Lang, suffix: string, title: string, description: string, image?: string): Metadata {
  const localImage = image?.startsWith("/") && !image.startsWith("//") ? image : undefined;
  const selectedImage = localImage ?? publicHttpsUrl(image) ?? socialImage;
  return {
    title: { absolute: title },
    description,
    alternates: localizedAlternates(lang, suffix),
    openGraph: {
      type: "website", title, description, url: siteConfig.url + "/" + lang + suffix,
      siteName: "BUDI Portfolio", locale: lang === "fr" ? "fr_FR" : "en_US",
      alternateLocale: [lang === "fr" ? "en_US" : "fr_FR"],
      images: [{ url: selectedImage, alt: title, ...(selectedImage === socialImage ? { width: 1200, height: 630 } : {}) }],
    },
    twitter: { card: "summary_large_image", title, description, images: [{ url: selectedImage, alt: title }] },
  };
}

export function homeMetadata(lang: Lang) {
  const identity = publicIdentity[lang];
  const title = lang === "en" ? siteConfig.title : `${siteConfig.author} — ${identity.role} | ${siteConfig.shortName}`;
  return localizedPageMetadata(lang, "", title, identity.description);
}

export function milestoneAlternates(lang: MilestoneLanguage): NonNullable<Metadata["alternates"]> {
  const path = (locale: MilestoneLanguage) => `${siteConfig.url}/${locale}/milestones`;
  return { canonical: path(lang), languages: { en:path("en"), fr:path("fr"), ar:path("ar"), "x-default":path("en") } };
}
