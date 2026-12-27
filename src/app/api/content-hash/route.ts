import { isPublicStudioProject } from "@/lib/studio-projects";
import { lammaProject } from "@/data/lamma-project";
import { publishedCredentials } from "@/data/certificate-archive";
import { previewMode, previewState } from "@/lib/preview-content";
import { createHash } from "node:crypto";
import { NextResponse } from "next/server";
import { publicContentSignal, supabaseAnon } from "@/lib/supabase/server";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import { RATE_LIMITS } from "@/lib/security/limits";

/**
 * Tiny freshness fingerprint — max updated_at + row counts + likes sum,
 * no payload. RealtimeRefresh polls this every few seconds as a fallback
 * (when the realtime publication was never enabled), so dashboard edits
 * still land on open tabs within seconds without ever downloading content.
 *
 * Requests are rate-limited and failures use a generic response.
 */
export const dynamic = "force-dynamic";

let pendingFingerprint: ReturnType<typeof readFingerprint> | undefined;

async function readFingerprint() {
  const sb = supabaseAnon();
  const signal = publicContentSignal();
  const [services, skills, projects, settings, likes] = await Promise.all([
    sb.from("services").select("updated_at").abortSignal(signal),
    sb.from("skills").select("updated_at").abortSignal(signal),
    sb.from("projects").select("id,title,github,visible,updated_at").abortSignal(signal),
    sb.from("settings").select("updated_at").abortSignal(signal),
    // likes has no updated_at — the COUNT SUM is its fingerprint.
    sb.from("likes").select("count").abortSignal(signal),
  ]);
  const failed = [services, skills, projects, settings, likes].some((r) => r.error);
  if (failed) {
    throw new Error("Unable to read content versions");
  }
  const stamp = (rows: { updated_at?: string }[] | null): string =>
    (rows ?? []).reduce(
      (max, r) => (r.updated_at && r.updated_at > max ? r.updated_at : max),
      "",
    );
  const publicProjects = (projects.data ?? []).filter(project => isPublicStudioProject(project) && project.id !== lammaProject.id);
  const counts = {
    services: services.data?.length ?? 0,
    skills: skills.data?.length ?? 0,
    projects: publicProjects.length + 1,
    certs: publishedCredentials.length,
  };
  const likesSum = ((likes.data ?? []) as { count?: number }[]).reduce(
    (n, r) => n + (r.count ?? 0),
    0,
  );
  const at = [
    stamp(services.data),
    stamp(skills.data),
    stamp(publicProjects),
    stamp(settings.data),
  ].reduce((max, s) => (s > max ? s : max), "");
  const preview = previewMode ? createHash("sha256").update(JSON.stringify(await previewState())).digest("hex") : "";
  return { at, counts, likes: likesSum, preview };
}

export async function GET(req: Request): Promise<NextResponse> {
  const rl = rateLimit(
    `content-hash:${clientIp(req)}`,
    RATE_LIMITS.contentHash.max,
    RATE_LIMITS.contentHash.windowMs,
  );
  if (!rl.ok) {
    return NextResponse.json(
      { error: "Slow down" },
      { status: 429, headers: { "Retry-After": String(rl.retryAfterSec) } },
    );
  }
  try {
    // The fingerprint represents shared public content. Concurrent callers
    // can reuse the active read while keeping their own rate-limit checks.
    pendingFingerprint ??= readFingerprint().finally(() => { pendingFingerprint = undefined; });
    return NextResponse.json(await pendingFingerprint);
  } catch {
    return NextResponse.json({ error: "Content unavailable" }, { status: 500 });
  }
}
