import { publicIdentity, siteConfig } from "@/config/site";
import { socialLinks } from "@/data/portfolio";
import type { Lang } from "@/i18n/dictionaries";

const personId = siteConfig.url + "/#person";
const websiteId = siteConfig.url + "/#website";

export function serializeLinkedData(value: object): string {
  return JSON.stringify(value).replace(/</g, "\\u003c").replace(/\u2028/g, "\\u2028").replace(/\u2029/g, "\\u2029");
}

export function profileLinkedData(lang: Lang) {
  const url = `${siteConfig.url}/${lang}`;
  const identity = publicIdentity[lang];
  return {
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "WebSite", "@id": websiteId, name: "BUDI Portfolio", url: siteConfig.url + "/",
        inLanguage: ["en", "fr"], publisher: { "@id": personId } },
      { "@type": "Person", "@id": personId, name: siteConfig.author, alternateName: ["BUDI","Mohamed Abdallah Mohamed"],
        url: siteConfig.url + "/en", jobTitle: identity.role, description: identity.description,
        image: siteConfig.url + "/images/general/editorial-portrait-refined.webp",
        homeLocation: { "@type":"City", name:"Suez", containedInPlace:{ "@type":"Country", name:"Egypt" } },
        affiliation: { "@type":"CollegeOrUniversity", name:"Suez University" },
        sameAs: socialLinks.filter(link => link.external && link.label !== "WhatsApp").map(link => link.href),
        knowsAbout: ["Frontend web development", "React", "Next.js", "TypeScript", "Mathematics and Computer Science"] },
      { "@type": "ProfilePage", "@id": url + "#page", url, inLanguage: lang, name: siteConfig.author + " (BUDI)",
        isPartOf: { "@id": websiteId }, mainEntity: { "@id": personId } },
    ],
  };
}

export function publicPageLinkedData({ lang, suffix, title, description, work }: {
  lang: Lang; suffix: string; title: string; description: string; work?: "SoftwareApplication" | "WebApplication" | "CreativeWork";
}) {
  const home = `${siteConfig.url}/${lang}`;
  const url = home + suffix;
  return {
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "WebPage", "@id": url + "#page", url, name: title, description, inLanguage: lang,
        isPartOf: { "@id": websiteId }, breadcrumb: { "@id": url + "#breadcrumbs" },
        ...(work ? { mainEntity: { "@id": url + "#work" } } : {}) },
      { "@type": "BreadcrumbList", "@id": url + "#breadcrumbs", itemListElement: [
        { "@type": "ListItem", position: 1, name: lang === "fr" ? "Portfolio de BUDI" : "BUDI Portfolio", item: home },
        { "@type": "ListItem", position: 2, name: title, item: url },
      ] },
      ...(work ? [{ "@type": work, "@id": url + "#work", url, name: title, description, creator: { "@id": personId } }] : []),
    ],
  };
}
