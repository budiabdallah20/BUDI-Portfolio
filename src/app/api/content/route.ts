import { isPublicStudioProject } from "@/lib/studio-projects";
import { lammaProject } from "@/data/lamma-project";
import { publishedCredentials } from "@/data/certificate-archive";
import { showPublicCertificates } from "@/config/home-visibility";
import { previewRows } from "@/lib/preview-content";
import { NextResponse } from "next/server";
import { supabaseAnon } from "@/lib/supabase/server";

/** Public aggregated content — dashboard sync + health checks read this. */
export const dynamic = "force-dynamic";

export async function GET(): Promise<NextResponse> {
  try {
    const sb = supabaseAnon();
    const [services, skills, projects, settings, visits, likes] = await Promise.all([
      sb.from("services").select("*").order("title"),
      sb.from("skills").select("*"),
      sb.from("projects").select("*"),
      sb.from("settings").select("*").eq("id", "site").maybeSingle(),
      sb.from("visits").select("count"),
      sb.from("likes").select("id,count"),
    ]);
    const firstError = [services, skills, projects, settings, visits, likes].find(
      (r) => r.error,
    )?.error;
    if (firstError) {
      // Never leak raw DB errors (schema/table names) to the public.
      console.error("[api/content] public content query failed");
      return NextResponse.json({ error: "Content unavailable" }, { status: 500 });
    }
    return NextResponse.json({
      services: await previewRows("services", services.data ?? []),
      skills: await previewRows("skills", skills.data ?? []),
      projects: [...(await previewRows("projects", projects.data ?? [])).filter(project => isPublicStudioProject(project) && project.id !== lammaProject.id), lammaProject],
      certs: showPublicCertificates ? [...publishedCredentials] : [],
      settings: (await previewRows("settings", settings.data ? [settings.data] : []))[0] ?? null,
      visitsTotal: (visits.data ?? []).reduce((n, r) => n + (r.count ?? 0), 0),
      likes: Object.fromEntries((likes.data ?? []).map((r) => [r.id, r.count ?? 0])),
    });
  } catch {
    console.error("[api/content] public content unavailable");
    return NextResponse.json({ error: "Content unavailable" }, { status: 500 });
  }
}
