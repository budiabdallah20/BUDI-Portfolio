import { requireV3Owner } from "../_v3-owner";
import { fileNowContent } from "@/data/human-side";
import {
  databaseNowEnabled,
  nowSchema,
  readDatabaseNow,
} from "@/lib/budi-now-content";
import { supabaseService } from "@/lib/supabase/server";
import { readSmallJson, reply } from "@/lib/request-json";

export async function GET(request: Request) {
  const denied = requireV3Owner(request);
  if (denied) return denied;
  const enabled = databaseNowEnabled();
  try {
    return reply({
      state: "ready",
      enabled,
      content: await (enabled ? readDatabaseNow() : fileNowContent.read()),
    });
  } catch {
    return reply({ state: "error" }, 503);
  }
}

export async function PUT(request: Request) {
  const denied = requireV3Owner(request);
  if (denied) return denied;
  if (!databaseNowEnabled()) return reply({ state: "unavailable" }, 503);
  const parsed = nowSchema.safeParse(await readSmallJson(request, 24 * 1024));
  if (!parsed.success) return reply({ state: "invalid" }, 400);
  try {
    const { updatedOn, ...fallback } = await fileNowContent.read();
    void updatedOn;
    const { error } = await supabaseService().rpc("update_budi_now", {
      p_content: parsed.data,
      p_default: fallback,
    });
    if (!error)
      return reply({ state: "ready", content: await readDatabaseNow() });
  } catch {
    // No remote configuration or validation internals in the response.
  }
  return reply({ state: "error" }, 503);
}
