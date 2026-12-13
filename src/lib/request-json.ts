export function reply(
  body: unknown,
  status = 200,
  headers: Record<string, string> = {},
) {
  return Response.json(body, {
    status,
    headers: { "Cache-Control": "no-store", ...headers },
  });
}

export async function readSmallJson(request: Request, maxBytes = 8192): Promise<unknown> {
  if (
    request.headers.get("content-type")?.split(";")[0].trim().toLowerCase() !==
      "application/json" ||
    Number(request.headers.get("content-length")) > maxBytes
  )
    return null;
  const reader = request.body?.getReader();
  if (!reader) return null;
  const decoder = new TextDecoder("utf-8", { fatal: true });
  let bytes = 0;
  let value = "";
  try {
    for (;;) {
      const { done, value: chunk } = await reader.read();
      if (done) return JSON.parse(value + decoder.decode()) as unknown;
      bytes += chunk.byteLength;
      if (bytes > maxBytes) {
        void reader.cancel().catch(() => undefined);
        return null;
      }
      value += decoder.decode(chunk, { stream: true });
    }
  } catch {
    return null;
  } finally {
    reader.releaseLock();
  }
}
