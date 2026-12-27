import { completeHomeVisibility } from "@/config/home-visibility";
import { isLang } from "@/i18n/dictionaries";
import { siteNowContent } from "@/lib/budi-now-content";
import { fetchContent } from "@/lib/content";
import { getAcademicStatus } from "@/lib/education";
import { portfolioKnowledge } from "@/lib/portfolio-knowledge";

export async function GET(request: Request) {
  const lang = new URL(request.url).searchParams.get("lang");
  if (!isLang(lang)) return Response.json({ error:"Unsupported language" }, { status:400 });
  const [content, now] = await Promise.all([fetchContent({ engagement:false }), siteNowContent.read()]);
  const knowledge = portfolioKnowledge(content, lang, getAcademicStatus(), now, completeHomeVisibility);
  return Response.json(knowledge, { headers:{ "Cache-Control":"no-store" } });
}
