import { z } from "zod";
import { clothsyKey } from "./config";
import { ApiError, retryDelay } from "./http";

const base = "https://api.clothsyai.fabricvton.com/api/v1";
const resource = z.object({ id: z.string().regex(/^[A-Za-z0-9_-]{1,200}$/) });
const resultUrl = z.url({ protocol: /^https$/ }).refine(value => {
  const url = new URL(value);
  return !url.username && !url.password;
});
const job = z.discriminatedUnion("status", [
  z.object({ status: z.literal("pending") }),
  z.object({ status: z.literal("failed") }),
  z.object({ status: z.literal("success"), resultUrl }),
]);

function providerError(response: Response) {
  const delay = retryDelay(response);
  switch (response.status) {
    case 400: case 413: case 415: case 422:
      return new ApiError(422, "Clothsy could not use these photos. Check both images and try again.");
    case 401: case 402: case 403:
      return new ApiError(503, "Live try-on unavailable. Check Clothsy access and credits.");
    case 404: case 410:
      return new ApiError(410, "The image or preview is no longer available. Upload the photos again.");
    case 409:
      return new ApiError(409, "This generation already exists. Check the original request.", delay);
    case 429:
      return new ApiError(429, "Clothsy rate limit reached. Please wait and retry.", delay);
    default:
      return new ApiError(502, "Clothsy is temporarily unavailable. Please retry.", delay);
  }
}

async function call<T>(
  caller: AbortSignal,
  path: string,
  init: RequestInit,
  expected: number,
  schema: z.ZodType<T>,
) {
  const key = clothsyKey();
  if (!key) throw new ApiError(503, "Set CLOTHSY_API_KEY to enable live try-on.");
  const signal = AbortSignal.any([caller, AbortSignal.timeout(20_000)]);
  const headers = new Headers(init.headers);
  headers.set("Authorization", `Bearer ${key}`);
  try {
    caller.throwIfAborted();
    const response = await fetch(`${base}${path}`, {
      ...init, headers, signal, cache: "no-store", redirect: "error",
    });
    if (response.status !== expected) throw providerError(response);
    const type = response.headers.get("content-type") ?? "";
    const text = await response.text();
    if (type.includes("html") || text.trimStart().startsWith("<")) {
      throw new ApiError(502, "Clothsy returned a web page instead of job data. Retry the same request.");
    }
    const data = schema.parse(JSON.parse(text));
    signal.throwIfAborted();
    return { data, retryAfter: retryDelay(response) };
  } catch (error) {
    caller.throwIfAborted();
    if (error instanceof ApiError) throw error;
    if (signal.aborted || (error instanceof Error && error.name === "TimeoutError")) {
      throw new ApiError(504, "Clothsy timed out. Retry the same request.");
    }
    throw new ApiError(502, "Could not confirm the Clothsy response. Retry the same request.");
  }
}

export async function uploadPhoto(signal: AbortSignal, photo: Buffer) {
  const body = new FormData();
  body.set("file", new Blob([new Uint8Array(photo)], { type: "image/jpeg" }), "photo.jpg");
  const { data } = await call(signal, "/images", { method: "POST", body }, 201, resource);
  return data.id;
}

export async function createTryon(
  signal: AbortSignal,
  requestId: string,
  input: { personImageId: string; garmentImageId: string; title: string; consent: true },
) {
  // Clothsy owns idempotency across retries, network failures and app instances.
  const { data } = await call(signal, "/tryons", {
    method: "POST",
    headers: { "Content-Type": "application/json", "Idempotency-Key": requestId },
    body: JSON.stringify(input),
  }, 202, resource);
  return data.id;
}

export function checkTryon(signal: AbortSignal, id: string) {
  return call(signal, `/tryons/${encodeURIComponent(id)}`, { method: "GET" }, 200, job);
}
