import type { z } from "zod";

// Only errors created here may be sent to a client. Provider responses, URLs,
// validation details and decoder errors can all contain private data.
export class ApiError extends Error {
  constructor(
    readonly status: number,
    message: string,
    readonly retryAfter?: string,
  ) {
    super(message);
  }
}

export function json(data: unknown, status = 200, retryAfter?: string) {
  const headers = new Headers({ "Cache-Control": "private, no-store" });
  if (retryAfter) headers.set("Retry-After", retryAfter);
  return Response.json(data, { status, headers });
}

export function endpoint(handler: (request: Request) => Promise<Response> | Response) {
  return async (request: Request): Promise<Response> => {
    try {
      if (request.method !== "GET") {
        const url = new URL(request.url);
        // Next may use its internal hostname in request.url in development.
        const host = request.headers.get("host") ?? url.host;
        const proto = request.headers.get("x-forwarded-proto")?.split(",")[0].trim() || url.protocol.replace(":", "");
        const origin = request.headers.get("origin");
        if (origin !== `${proto}://${host}` && origin !== `${url.protocol}//${host}`) {
          throw new ApiError(403, "Submit this request from the WearWise site.");
        }
      }
      return await handler(request);
    } catch (error) {
      if (error instanceof ApiError) {
        return json({ error: error.message }, error.status, error.retryAfter);
      }
      if (request.signal.aborted) return json({ error: "Request cancelled." }, 499);
      return json({ error: "Unable to complete the request." }, 500);
    }
  };
}

// Enforce the limit even for chunked requests, before JSON or multipart parsing.
export async function readBytes(request: Request, limit: number) {
  const tooLarge = new ApiError(413, "Upload is too large.");
  const length = request.headers.get("content-length");
  if (length && Number(length) > limit) throw tooLarge;
  const reader = request.body?.getReader();
  if (!reader) throw new ApiError(400, "Missing request body.");
  const chunks: Uint8Array[] = [];
  let size = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > limit) {
        void reader.cancel().catch(() => {});
        throw tooLarge;
      }
      chunks.push(value);
    }
    return Buffer.concat(chunks, size);
  } finally {
    reader.releaseLock();
  }
}

export async function readJson<T>(request: Request, schema: z.ZodType<T>): Promise<T> {
  if (request.headers.get("content-type")?.split(";")[0].trim() !== "application/json") {
    throw new ApiError(415, "Expected JSON.");
  }
  const body = await readBytes(request, 8192);
  try {
    return schema.parse(JSON.parse(body.toString("utf8")));
  } catch {
    throw new ApiError(400, "Invalid request. Check the fields and required consent.");
  }
}

const hits = new Map<string, number[]>();
export function limitRoute(request: Request, route: string, max: number, windowMs = 60_000) {
  const now = Date.now();
  const key = `${route}:${request.headers.get("x-forwarded-for")?.split(",")[0].trim() || "local"}`;
  const list = (hits.get(key) ?? []).filter(time => time > now - windowMs);
  if (list.length >= max) {
    const seconds = Math.ceil((list[0] + windowMs - now) / 1000);
    throw new ApiError(429, "Too many requests. Wait and try again.", String(Math.max(1, seconds)));
  }
  list.push(now);
  hits.set(key, list);
}

export function retryDelay(response: Response): string | undefined {
  const value = response.headers.get("retry-after");
  if (!value) return response.status === 429 ? "60" : undefined;
  if (/^\d+$/.test(value)) return value;
  const seconds = Math.ceil((Date.parse(value) - Date.now()) / 1000);
  return Number.isFinite(seconds) ? String(Math.max(0, seconds)) : undefined;
}
