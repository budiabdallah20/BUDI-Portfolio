import { isPublicStudioProject } from "@/lib/studio-projects";
import { publishedCredentials } from "@/data/certificate-archive";
import { showPublicCertificates } from "@/config/home-visibility";
import { previewRows } from "./preview-content";
import { museumServiceAllowed, museumSkillAllowed } from "./museum-content";
import type {
  AdminCert,
  AdminProject,
  AdminService,
  AdminSettings,
  AdminSkill,
} from "@/components/admin/store";
import { publicContentSignal, supabaseAnon } from "./supabase/server";

export interface RemoteContent {
  services: AdminService[];
  skills: AdminSkill[];
  projects: AdminProject[];
  certs: AdminCert[];
  settings: AdminSettings | null;
  visitsTotal: number;
  likes: Record<string, number>;
}

export function homeContent(content: RemoteContent | null): RemoteContent | null {
  if (!content) return null;
  const settings = content.settings;
  return {
    ...content,
    settings: settings ? { ...settings, vodafoneNumber: "", instapayHandle: "" } : null,
  };
}

export async function fetchSupportSettings(): Promise<AdminSettings | null> {
  try {
    const { data, error } = await supabaseAnon().from("settings").select("*").eq("id", "site").abortSignal(publicContentSignal()).maybeSingle();
    if (error) return null;
    return (await previewRows("settings", data ? [data as AdminSettings] : []))[0] ?? null;
  } catch {
    return null;
  }
}

/**
 * Server-side content fetch (anon key, RLS: visible rows only).
 * Returns null on ANY failure — every section falls back to its baked-in
 * content, so the site renders identically with or without a database.
 */
export async function fetchContent({ engagement = true }: { engagement?: boolean } = {}): Promise<RemoteContent | null> {
  try {
    const url = (process.env.NEXT_PUBLIC_SUPABASE_URL ?? "").trim();
    const key = (process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "").trim();
    if (!url || !key) return null;
    const sb = supabaseAnon();
    const signal = publicContentSignal();
    const [services, skills, projects, settings, visits, likes] = await Promise.all([
      sb.from("services").select("*").order("title").abortSignal(signal),
      sb.from("skills").select("*").abortSignal(signal),
      sb.from("projects").select("*").abortSignal(signal),
      sb.from("settings").select("*").eq("id", "site").abortSignal(signal).maybeSingle(),
      engagement ? sb.from("visits").select("count").abortSignal(signal) : { data: [], error: null },
      engagement ? sb.from("likes").select("id,count").abortSignal(signal) : { data: [], error: null },
    ]);
    if (
      services.error ||
      skills.error ||
      projects.error ||
      settings.error ||
      visits.error ||
      likes.error
    ) {
      return null;
    }
    const onlyLive = <T extends { visible?: boolean }>(rows: T[]): T[] =>
      rows.filter((r) => r.visible !== false);
    return {
      services: onlyLive(await previewRows("services", (services.data ?? []) as AdminService[])).filter(museumServiceAllowed),
      skills: onlyLive(await previewRows("skills", (skills.data ?? []) as AdminSkill[])).filter(museumSkillAllowed),
      projects: onlyLive(await previewRows("projects", (projects.data ?? []) as AdminProject[])).filter(isPublicStudioProject),
      certs: showPublicCertificates ? [...publishedCredentials] : [],
      settings: (await previewRows("settings", settings.data ? [settings.data as AdminSettings] : []))[0] ?? null,
      visitsTotal: (visits.data ?? []).reduce((n, r) => n + (r.count ?? 0), 0),
      likes: Object.fromEntries((likes.data ?? []).map((r) => [r.id, r.count ?? 0])),
    };
  } catch {
    return null;
  }
}
