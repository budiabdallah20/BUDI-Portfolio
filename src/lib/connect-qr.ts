import QRCode from "qrcode";

import { siteConfig } from "@/config/site";
import type { Lang } from "@/i18n/dictionaries";

const images = new Map<string, Promise<string>>();

export function connectQrImage(lang: Lang) {
  const previewOrigin = process.env.NODE_ENV === "development" ? process.env.BUDI_CONNECT_PREVIEW_ORIGIN : undefined;
  const target = new URL("/connect", previewOrigin || siteConfig.url);
  if (lang === "fr") target.searchParams.set("lang", lang);
  const existing = images.get(target.href);
  if (existing) return existing;
  const image = QRCode.toDataURL(target.href, { scale: 12, margin: 4, errorCorrectionLevel: "M" }).catch(error => {
    images.delete(target.href);
    throw error;
  });
  images.set(target.href, image);
  return image;
}
