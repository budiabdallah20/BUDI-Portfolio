import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { isLang } from "@/i18n/dictionaries";

export default async function SupportRedirect(): Promise<never> {
  const preferred = (await cookies()).get("budi-lang")?.value ?? null;
  redirect(`/${isLang(preferred) ? preferred : "en"}/support`);
}
