import { lammaProject } from "@/data/lamma-project";
import { fetchContent } from "@/lib/content";
import { reply } from "@/lib/request-json";

export const dynamic = "force-dynamic";

export async function GET() {
  const content = await fetchContent();
  if (!content) return reply({ error: "Content unavailable" }, 503);
  return reply({
    ...content,
    projects: [...content.projects.filter(project => project.id !== lammaProject.id), lammaProject],
  });
}
