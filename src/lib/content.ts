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
import { publicContentSignal, supabaseAnon, supabaseService } from "./supabase/server";

const publicSettingKeys = [
  "maintenance", "showLoader", "contactEmail", "workStatus", "workNote",
  "workNoteFr", "workUntil",
] as const satisfies readonly (keyof AdminSettings)[];
const legacyImageKeys = ["heroImage", "aboutImage"] as const;
type PublicSettings = Pick<AdminSettings, (typeof publicSettingKeys)[number]> &
  Partial<Pick<AdminSettings, (typeof legacyImageKeys)[number]>>;
export type SupportSettings = Pick<AdminSettings, "vodafoneState" | "vodafoneNumber" | "vodafoneAt" |
  "taptapState" | "taptapAt" | "instapayState" | "instapayHandle" | "instapayAt">;

export interface RemoteContent {
  services: AdminService[];
  skills: AdminSkill[];
  projects: AdminProject[];
  certs: AdminCert[];
  settings: PublicSettings | null;
  visitsTotal: number;
  likes: Record<string, number>;
}

export function publicSettings(settings: PublicSettings | null, settingsImages = false): PublicSettings | null {
  if (!settings) return null;
  const keys = settingsImages ? [...publicSettingKeys, ...legacyImageKeys] : publicSettingKeys;
  return Object.fromEntries(keys.map(key => [key, settings[key]])) as PublicSettings;
}

export async function fetchSupportSettings(): Promise<SupportSettings | null> {
  try {
    const { data, error } = await supabaseService().from("settings")
      .select("id,vodafoneState,vodafoneNumber,vodafoneAt,taptapState,taptapAt,instapayState,instapayHandle,instapayAt")
      .eq("id", "site").abortSignal(publicContentSignal()).maybeSingle();
    if (error) return null;
    return (await previewRows("settings", data ? [data as SupportSettings] : []))[0] ?? null;
  } catch {
    return null;
  }
}

/**
 * Server-side content fetch (anon key, RLS: visible rows only).
 * Returns null on ANY failure — every section falls back to its baked-in
 * content, so the site renders identically with or without a database.
 */
export async function fetchContent({ engagement = true, settingsImages = false }: {
  engagement?: boolean;
  settingsImages?: boolean;
} = {}): Promise<RemoteContent | null> {
  try {
    const url = (process.env.NEXT_PUBLIC_SUPABASE_URL ?? "").trim();
    const key = (process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "").trim();
    if (!url || !key) return null;
    const sb = supabaseAnon();
    const signal = publicContentSignal();
    const settingColumns = ["id", ...publicSettingKeys, ...(settingsImages ? legacyImageKeys : [])];
    const [services, skills, projects, settings, visits, likes] = await Promise.all([
      sb.from("services").select("*").order("title").abortSignal(signal),
      sb.from("skills").select("*").abortSignal(signal),
      sb.from("projects").select("*").abortSignal(signal),
      sb.from("settings").select(settingColumns.join(",")).eq("id", "site").abortSignal(signal).maybeSingle(),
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
      settings: publicSettings((await previewRows("settings", settings.data ? [settings.data as unknown as PublicSettings] : []))[0] ?? null, settingsImages),
      visitsTotal: (visits.data ?? []).reduce((n, r) => n + (r.count ?? 0), 0),
      likes: Object.fromEntries((likes.data ?? []).map((r) => [r.id, r.count ?? 0])),
    };
  } catch {
    return null;
  }
}
