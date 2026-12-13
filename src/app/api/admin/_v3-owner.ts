import { checkAdmin } from "./_guard";
import { reply } from "@/lib/request-json";

export function requireV3Owner(request: Request) {
  if (!request.headers.get("x-admin-secret"))
    return reply({ state: "unauthorized" }, 401);
  const access = checkAdmin(request);
  if (!access.ok)
    return reply({ state: "unauthorized" }, access.status === 429 ? 429 : 401);
  // Do not extend a short legacy PIN to personal-content and moderation writes.
  if ((process.env.ADMIN_API_SECRET?.trim().length ?? 0) < 32)
    return reply({ state: "ownerSetup" }, 503);
  return null;
}
