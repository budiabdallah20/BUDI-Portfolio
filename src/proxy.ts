import { NextResponse, type NextRequest } from "next/server";
import { siteConfig } from "@/config/site";

function continueRequest(req: NextRequest) {
  const headers = new Headers(req.headers);
  const path = req.nextUrl.pathname;
  const locale = path === "/ar/milestones" ? "ar"
    : path.startsWith("/fr/") || path === "/fr" || (path === "/connect" && req.nextUrl.searchParams.get("lang") === "fr") ? "fr" : "en";
  headers.set("x-budi-locale", locale);
  const useLegacy = process.env.BUDI_PORTFOLIO_LAYOUT === "legacy" && (path === "/en" || path === "/fr");
  const target = req.nextUrl.clone();
  if (useLegacy) target.pathname = path + "/legacy-home";
  const response = useLegacy ? NextResponse.rewrite(target, { request: { headers } })
    : NextResponse.next({ request: { headers } });
  if (process.env.VERCEL_ENV === "preview" ||
      (process.env.NODE_ENV === "development" && process.env.FORCE_HTTPS === "1")) {
    response.headers.set("X-Robots-Tag", "noindex");
  }
  return response;
}

function isLoopback(hostname: string): boolean {
  return hostname === "localhost" || hostname === "127.0.0.1" || hostname === "[::1]";
}

/**
 * Force HTTPS across the WHOLE domain — live site AND /admin dashboard.
 *
 * On Vercel the platform already terminates TLS and upgrades http→https,
 * so this proxy is a no-op in production there (x-forwarded-proto is already
 * "https:"). It matters if the app is ever self-hosted or moved to a host
 * that doesn't auto-redirect, and it keeps the redirect logic in version
 * control instead of relying on platform-specific config.
 *
 * 308 (Permanent Redirect) preserves the request method and body, so a POST
 * to http://.../api/admin/save lands on https://.../api/admin/save instead of
 * degrading to a GET. HSTS header (next.config.ts) then tells browsers to
 * upgrade automatically on future visits.
 *
 * The plain development command is allowed on loopback only.
 */
export function proxy(req: NextRequest): NextResponse {
  const { protocol, hostname, pathname, search } = req.nextUrl;
  const atVercelEdge = process.env.VERCEL === "1";
  const forwardedProto = req.headers.get("x-forwarded-proto")?.trim().toLowerCase();
  const secure = protocol === "https:" || (atVercelEdge && forwardedProto === "https")
    || (process.env.FORCE_HTTPS === "1" && isLoopback(hostname));
  const localPlainDev = process.env.NODE_ENV === "development"
    && process.env.FORCE_HTTPS !== "1" && isLoopback(hostname);
  if (!secure && !localPlainDev) {
    const target = new URL(siteConfig.url);
    target.pathname = pathname;
    target.search = search;
    return NextResponse.redirect(target, 308);
  }
  if (/^\/(?:en|fr)\/legacy-home\/?$/.test(pathname)) {
    return new NextResponse(null, { status: 404, headers: { "X-Robots-Tag": "noindex" } });
  }
  // CSRF / cross-origin guard for state-changing API calls: browsers always
  // send an Origin header on cross-site requests, so a mismatched (or
  // obviously foreign) Origin on a mutating method is rejected. Same-origin
  // and server-to-server (no Origin) calls pass through untouched.
  const method = req.method.toUpperCase();
  if (
    (method === "POST" || method === "PUT" || method === "PATCH" || method === "DELETE") &&
    req.nextUrl.pathname.startsWith("/api/")
  ) {
    const origin = req.headers.get("origin");
    if (origin) {
      let ok = false;
      try {
        const o = new URL(origin);
        const localHost = req.headers.get("host") ?? "";
        const matchingLoopback = isLoopback(hostname) && isLoopback(o.hostname) && o.host === localHost;
        ok = o.protocol === (secure ? "https:" : "http:") && (o.host === req.nextUrl.host || matchingLoopback);
      } catch {
        ok = false;
      }
      if (!ok) {
        return NextResponse.json({ error: "Forbidden origin" }, { status: 403 });
      }
    }
  }

  return continueRequest(req);
}

export const config = {
  matcher: ["/:path*"],
};
