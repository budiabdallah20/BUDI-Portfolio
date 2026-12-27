import { afterEach, expect, it, vi } from "vitest";
import { fileNowContent } from "@/data/human-side";
import { siteNowContent } from "./budi-now-content";
import { fetchContent, fetchSupportSettings } from "./content";

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

it("renders the existing public content fallbacks when the provider stalls", async () => {
  vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "https://example.test");
  vi.stubEnv("NEXT_PUBLIC_SUPABASE_ANON_KEY", "fixture-key");
  vi.stubEnv("SUPABASE_SERVICE_ROLE_KEY", "fixture-service-key");
  vi.stubEnv("BUDI_NOW_DATABASE", "1");

  const stalledFetch = vi.fn<typeof fetch>((_input, init) => new Promise((_resolve, reject) => {
    const signal = init?.signal;
    if (signal?.aborted) reject(signal.reason);
    else signal?.addEventListener("abort", () => reject(signal.reason), { once: true });
  }));
  vi.stubGlobal("fetch", stalledFetch);

  await expect(Promise.all([
    fetchContent({ engagement: false }),
    fetchSupportSettings(),
    siteNowContent.read(),
  ])).resolves.toEqual([null, null, await fileNowContent.read()]);
  expect(stalledFetch).toHaveBeenCalledTimes(6);
}, 7_000);
