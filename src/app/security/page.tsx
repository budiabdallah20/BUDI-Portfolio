import type { Metadata } from "next";
import SecurityCertificate from "@/components/security/SecurityCertificate";
import { siteConfig } from "@/config/site";

export const metadata: Metadata = {
  title: "Security Certificate",
  description:
    "Live security certificate — HTTPS/TLS, HSTS, CSP, rate limits, SSRF and path-traversal guards, plus SPF/DMARC email hardening, all measured on the running server.",
  alternates: { canonical: `${siteConfig.url}/security` },
  openGraph: {
    title: "BUDI Portfolio Security",
    description: "The security and transport checks published by BUDI Portfolio.",
    url: siteConfig.url + "/security", locale: "en_US", siteName: "BUDI Portfolio",
    images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: "BUDI Portfolio" }],
  },
  twitter: { card: "summary_large_image", title: "BUDI Portfolio Security",
    description: "The security and transport checks published by BUDI Portfolio.", images: ["/opengraph-image"] },
};

export default function SecurityPage(): React.JSX.Element {
  return <SecurityCertificate />;
}
