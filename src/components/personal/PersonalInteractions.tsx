"use client";

import Image from "next/image";
import { useState } from "react";
import type { Lang } from "@/i18n/dictionaries";
import { useNow } from "@/hooks/useNow";

export function AssetWithFallback({ src, name, width, height }: { src?: string; name: string; width: number; height: number }) {
  const [failed, setFailed] = useState<string>();
  return src && failed !== src
    ? <Image src={src} alt={name} width={width} height={height} onError={() => setFailed(src)} />
    : <span>{name}</span>;
}

export function LocalClock({ lang, timeZone }: { lang: Lang; timeZone: string }) {
  const now = useNow(15000);
  const clock = now && new Intl.DateTimeFormat(lang, { timeZone, hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).format(now);
  return <p className="human-clock"><time dateTime={now?.toISOString()}>{clock || "––:––"}</time> {lang === "fr" ? "heure locale" : "local time"}</p>;
}
