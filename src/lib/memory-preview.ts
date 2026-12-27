import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { headers } from "next/headers";
import type { MemoryPhoto } from "@/data/life-in-frames";

const directory = join(process.cwd(), ".agent", "life-in-frames");
const safeId = /^[a-z]+(?:-[a-z]+)*$/;
const previewSelection = ["red-jacket", "cafe-reflection", "under-streetlights"];

export function allowMemoryPreview(host: string | null) {
  return process.env.NODE_ENV === "development" && process.env.BUDI_MEMORY_PREVIEW === "1"
    && /^(?:localhost|127\.0\.0\.1)(?::\d{1,5})?$/.test(host ?? "");
}

async function candidates(): Promise<Pick<MemoryPhoto, "id" | "width" | "height" | "alt">[]> {
  try { return JSON.parse(await readFile(join(directory, "index.json"), "utf8")); }
  catch { return []; }
}

export async function previewMemoryPhotos(): Promise<MemoryPhoto[]> {
  if (process.env.NODE_ENV !== "development" || process.env.BUDI_MEMORY_PREVIEW !== "1") return [];
  if (!allowMemoryPreview((await headers()).get("host"))) return [];
  const photos = await candidates();
  return previewSelection.flatMap(id => photos.filter(photo => photo.id === id && safeId.test(photo.id)).slice(0, 1)).map(({ id, width, height, alt }) => ({
    id, width, height, alt,
    thumbnail: "/api/memory-preview/" + id + "-thumb",
    full: "/api/memory-preview/" + id + "-full",
  }));
}

export async function readMemoryPreview(asset: string) {
  const match = /^([a-z]+(?:-[a-z]+)*)-(thumb|full)$/.exec(asset);
  if (!match || !previewSelection.includes(match[1]) || !(await candidates()).some(photo => photo.id === match[1])) return null;
  try { return await readFile(join(directory, asset + ".webp")); }
  catch { return null; }
}
