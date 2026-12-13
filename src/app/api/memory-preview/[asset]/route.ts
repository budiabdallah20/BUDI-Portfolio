import { allowMemoryPreview, readMemoryPreview } from "@/lib/memory-preview";

export async function GET(request: Request, { params }: { params: Promise<{ asset: string }> }) {
  if (!allowMemoryPreview(request.headers.get("host"))) return new Response(null, { status: 404 });
  const { asset } = await params;
  const image = await readMemoryPreview(asset);
  if (!image) return new Response(null, { status: 404 });
  return new Response(new Uint8Array(image), {
    headers: { "Content-Type": "image/webp", "Cache-Control": "private, no-store", "X-Content-Type-Options": "nosniff" },
  });
}
