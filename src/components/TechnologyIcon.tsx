"use client";
import { useState } from "react";
import { techLogo } from "@/data/techLogos";

export default function TechnologyIcon({ name, src, size = 30, fallback = true, loading = "lazy" }: {
  name: string; src?: string; size?: number; fallback?: boolean; loading?: "eager" | "lazy";
}): React.JSX.Element | null {
  const [failedSource, setFailedSource] = useState<string>();
  const source = src || techLogo(name);
  if (!source || source === failedSource) {
    return fallback ? <span aria-hidden="true" className="font-mono text-sm font-bold">{name.slice(0, 2).toUpperCase()}</span> : null;
  }
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={source} width={size} height={size} loading={loading} alt="" className="object-contain"
    onError={() => setFailedSource(source)} />;
}
