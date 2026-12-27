import type { Metadata, Viewport } from "next";
import { headers } from "next/headers";
import Script from "next/script";
import { isLang } from "@/i18n/dictionaries";
import { Inter, JetBrains_Mono, Space_Grotesk, Oswald } from "next/font/google";
import "./globals.css";
import "./red-chapter.css";
import { siteConfig } from "@/config/site";
import AppProviders from "@/components/providers/AppProviders";
import PwaRegister from "@/components/PwaRegister";

const display = Space_Grotesk({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-display",
  display: "swap",
  preload: false,
});

const sans = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-sans",
  display: "swap",
});

const mono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-mono",
  display: "swap",
  preload: false,
});

const impact = Oswald({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-impact",
  display: "swap",
  preload: false,
});

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: {
    default: siteConfig.title,
    template: `%s - ${siteConfig.shortName}`,
  },
  description: siteConfig.description,
  authors: [{ name: siteConfig.author, url: siteConfig.url }],
  creator: siteConfig.author,
  publisher: siteConfig.author,
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  openGraph: {
    type: "website",
    locale: siteConfig.locale,
    alternateLocale: ["fr_FR"],
    url: siteConfig.url,
    siteName: `${siteConfig.author} - Portfolio`,
    title: siteConfig.title,
    description: siteConfig.description,
    images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: siteConfig.title }],
  },
  twitter: {
    card: "summary_large_image",
    title: siteConfig.title,
    description: siteConfig.description,
    images: ["/opengraph-image"],
  },
  verification: {
    google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION,
    other: process.env.BING_SITE_VERIFICATION ? { "msvalidate.01": process.env.BING_SITE_VERIFICATION } : undefined,
  },
  category: "technology",
  classification: "Portfolio",
  manifest: "/manifest.webmanifest",
  icons: {
    icon: [
      { url: "/favicon.ico?v=2", sizes: "any" },
      { url: "/icons/budi-tab.svg?v=2", type: "image/svg+xml", sizes: "any" },
    ],
    shortcut: "/favicon.ico?v=2",
    apple: [{ url: "/icons/pwa-192.png" }],
  },
  formatDetection: { email: false, address: false, telephone: false },
  appleWebApp: {
    capable: true,
    title: siteConfig.shortName,
    statusBarStyle: "black-translucent",
  },
};

/** The path is the source of truth: /en or /fr prefix owns the language. */
const BOOT_SCRIPT = `(function(){try{var d=document.documentElement;var p=location.pathname;if(p==='/ar/milestones'||p==='/connect'){return}var l=null;var m=p.match(/^\\/(en|fr)(\\/|$)/);if(m){l=m[1]}if(l!=='en'&&l!=='fr'){try{l=localStorage.getItem('budi-lang')}catch(e){}}if(l!=='en'&&l!=='fr'){try{var c=document.cookie.match(/(?:^|; )budi-lang=(en|fr)/);if(c){l=c[1]}}catch(e){}}if(l!=='en'&&l!=='fr'){l='en'}d.setAttribute('lang',l)}catch(e){}})();`;

/**
 * LAYER 4 — loader failsafe, zero framework dependency. If Next.js JS itself
  * fails after first paint (stale/corrupt cached chunk, blocked CDN, killed
  * tab restore), this plain timer still releases any stuck loading curtain
  * and restores scrolling. Normal flow finishes in ~3s; this fires at 9s
  * only when everything else already died.
  */
const FAILSAFE_SCRIPT = `window.setTimeout(function(){try{var l=document.querySelector('[data-loader-root], [data-cinematic-loader]');if(l&&!l.hasAttribute('data-loader-released')){l.style.cssText+=';opacity:0!important;visibility:hidden!important;pointer-events:none!important';l.setAttribute('data-loader-released','1');document.body.style.overflow='';}}catch(e){}},9000);`;

export default async function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>): Promise<React.JSX.Element> {
  const requestLocale = (await headers()).get("x-budi-locale");
  // suppressHydrationWarning below: the boot script sets lang
  // pre-hydration on purpose — React must not warn about that diff.
  return (
    <html
      lang={isLang(requestLocale) || requestLocale === "ar" ? requestLocale : "en"}
      suppressHydrationWarning
      className={`${display.variable} ${sans.variable} ${mono.variable} ${impact.variable}`}
    >
      {/* Boot runs synchronously as the first body node — valid HTML, runs
          before hydration, so theme + language apply with zero flash. */}
      <body className="bg-background font-sans text-foreground antialiased">
        <Script id="budi-language-boot" strategy="beforeInteractive">{BOOT_SCRIPT}</Script>
        <Script id="budi-loader-failsafe" strategy="beforeInteractive">{FAILSAFE_SCRIPT}</Script>
        <AppProviders>{children}</AppProviders>
        <PwaRegister />
      </body>
    </html>
  );
}
