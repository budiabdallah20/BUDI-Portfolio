import type { Metadata } from "next";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { isLang } from "@/i18n/dictionaries";

export const metadata: Metadata = {
  title: { absolute: "BUDI Portfolio" },
  robots: { index: false, follow: false },
};

/**
 * The root opens the localized home — the URL carries the language:
 * /en or /fr (like holden.io style locales). Priority:
 *  1. legacy ?lang=fr links → /fr (permanent habit fix)
 *  2. stored budi-lang cookie → that language
 *  3. English (default)
 */
export default async function RootPage({
  searchParams,
}: {
  searchParams: Promise<{ lang?: string | string[] }>;
}): Promise<never> {
  const { lang: legacyParam } = await searchParams;
  const legacy = (Array.isArray(legacyParam) ? legacyParam[0] : legacyParam) ?? null;
  if (isLang(legacy)) {
    redirect(`/${legacy}`);
  }
  let preferred = "en";
  try {
    const store = await cookies();
    const saved = store.get("budi-lang")?.value ?? null;
    if (isLang(saved)) preferred = saved;
  } catch {
    /* no cookie store — default English */
  }
  redirect(`/${preferred}`);
}
