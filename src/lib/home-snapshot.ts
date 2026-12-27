import { after } from "next/server";
import { fetchContent, type RemoteContent } from "./content";
import { previewMode } from "./preview-content";

let pending: ReturnType<typeof fetchContent> | undefined;
let latest: { content: RemoteContent; at: number } | undefined;

export async function readHomeSnapshot() {
  if (previewMode) return { content: await fetchContent({ engagement: false }), deferred: false };
  if (latest && Date.now() - latest.at < 2_000) return { content: latest.content, deferred: false };

  pending ??= fetchContent({ engagement: false }).then(content => {
    if (content) latest = { content, at: Date.now() };
    return content;
  }).finally(() => { pending = undefined; });
  const result = pending;
  const budgetExceeded = Symbol("home-content-budget");
  let timer: ReturnType<typeof setTimeout> | undefined;
  const budget = new Promise<typeof budgetExceeded>(resolve => {
    timer = setTimeout(() => resolve(budgetExceeded), 350);
  });
  const content = await Promise.race([result, budget]);
  clearTimeout(timer);
  if (content !== budgetExceeded) return { content, deferred: false };
  after(async () => { await result; });
  return {
    content: latest && Date.now() - latest.at < 15_000 ? latest.content : null,
    deferred: true,
  };
}
