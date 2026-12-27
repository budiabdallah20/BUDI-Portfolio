const productionOrigin = "https://budi-portfolio-dev.vercel.app";

function canonicalOrigin(value?: string): string {
  if (!value) return productionOrigin;
  try {
    const url = new URL(value);
    if (url.protocol === "https:" && !url.username && !url.password && !url.port &&
        url.pathname === "/" && !url.search && !url.hash &&
        url.hostname.includes(".") && !/^\d+(?:\.\d+){3}$/.test(url.hostname) &&
        ![".localhost", ".local", ".test"].some(suffix => url.hostname.endsWith(suffix))) {
      return url.origin;
    }
  } catch { /* Keep the verified production origin for malformed configuration. */ }
  return productionOrigin;
}

export const publicIdentity = {
  en: { role: "Frontend Developer", description: "Mohamed Abdallah (BUDI) is a web developer from Suez, Egypt. Explore his React, Next.js and TypeScript projects, case studies, and development services." },
  fr: { role: "Développeur frontend", description: "Mohamed Abdallah (BUDI) est développeur web à Suez, en Égypte. Découvrez ses projets React, Next.js et TypeScript, ses études de cas et ses services de développement." },
} as const;

export const siteConfig = {
  name: "Mohamed Abdallah",
  shortName: "BUDI",
  title: "Mohamed Abdallah — Frontend Developer | BUDI",
  description: publicIdentity.en.description,
  url: canonicalOrigin(process.env.NEXT_PUBLIC_SITE_URL),
  locale: "en_US",
  themeColor: "#0a0a0b",
  author: "Mohamed Abdallah",
} as const;

export type SiteConfig = typeof siteConfig;
