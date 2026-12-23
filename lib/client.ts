import { imageSize } from "image-size";
import { visionSchema, type Detection, type Slot } from "./types";

export class ApiError extends Error {
  constructor(message: string, readonly status: number, readonly delay: number) {
    super(message);
  }
}

export async function api<T>(path: string, body?: object, signal?: AbortSignal, method = body ? "POST" : "GET"): Promise<T> {
  const form = body instanceof FormData;
  const response = await fetch(`/api/${path}`, {
    method, cache: "no-store", signal,
    headers: body && !form ? { "Content-Type": "application/json" } : {},
    body: form ? body : JSON.stringify(body),
  });
  const data = await response.json().catch(() => null);
  if (!response.ok || !data) {
    const retry = response.headers.get("Retry-After");
    const delay = retry && (Number(retry) * 1000 || Date.parse(retry) - Date.now());
    throw new ApiError(data?.error || "Service unavailable. Please retry.", response.status, Math.max(2500, delay || 5000));
  }
  return data;
}

export type Photo = { file: File; hash: string; aspect: number };
export const formats = "image/jpeg,image/png,image/webp";
export const full: Detection["box"] = [0, 0, 1, 1];
export function blank(): Detection {
  return { category: "unknown", colorFamily: "unknown", subtype: "unknown", pattern: "unknown",
    silhouette: "unknown", material: "unknown", box: full };
}

export async function normalize(file: File): Promise<Photo> {
  if (!file.size || file.size > 10_000_000) throw Error("Choose a non-empty image up to 10 MB.");
  const bytes = new Uint8Array(await file.arrayBuffer());
  const info = (() => {
    try { return imageSize(bytes); } catch { return null; }
  })();
  if (!info?.type || !["jpg", "png", "webp"].includes(info.type)
    || file.type !== `image/${info.type === "jpg" ? "jpeg" : info.type}`) {
    throw Error("Choose a valid JPEG, PNG or WebP.");
  }
  const safe = (w: number, h: number) => w > 0 && h > 0 && w * h <= 40_000_000 && Math.max(w,h) <= 16000;
  if (!safe(info.width, info.height)) throw Error("Image too large. Use up to 40 megapixels and 16,000 px per side.");
  const image = await createImageBitmap(file, { imageOrientation: "from-image" })
    .catch(() => { throw Error("This image could not be decoded."); });
  try {
    if (!safe(image.width, image.height)) throw Error("Invalid image dimensions.");
    const canvas = document.createElement("canvas");
    const scale = Math.min(1, 1600 / Math.max(image.width, image.height));
    canvas.width = Math.max(1, Math.round(image.width * scale));
    canvas.height = Math.max(1, Math.round(image.height * scale));
    const ctx = canvas.getContext("2d");
    if (!ctx) throw Error("Image processing is unavailable in this browser.");
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
    for (const quality of [0.9, 0.8, 0.65, 0.48]) {
      const blob = await new Promise<Blob | null>(resolve => canvas.toBlob(resolve, "image/jpeg", quality));
      if (!blob || blob.size >= 1_800_000) continue;
      const hash = await crypto.subtle.digest("SHA-256", await blob.arrayBuffer());
      return { file: new File([blob], "photo.jpg", { type: "image/jpeg" }),
        aspect: canvas.width / canvas.height, hash: Array.from(new Uint8Array(hash)).join("-") };
    }
    throw Error("Could not compress this photo. Try a smaller copy.");
  } finally { image.close(); }
}

export async function detect(file: File, signal: AbortSignal) {
  const form = new FormData();
  form.set("file", file);
  form.set("consent", "true");
  const data = await api<{garments: Detection[]; provider: string}>("detect", form, signal);
  const parsed = visionSchema.safeParse(data);
  if (!parsed.success) throw Error("Invalid analysis. Retry or tag manually.");
  const slots: Slot[] = parsed.data.garments.map(g => ({ ...g, id: crypto.randomUUID() }));
  return { slots, provider: data.provider };
}

// One shared queue for wardrobe photos, retries and inspiration batches.
export class PhotoQueue {
  private running = 0;
  private pending: (() => void)[] = [];
  async run<T>(signal: AbortSignal, work: () => Promise<T>) {
    if (this.running >= 2) await new Promise<void>(resolve => this.pending.push(resolve));
    else this.running++;
    try {
      signal.throwIfAborted();
      return await work();
    } finally {
      const next = this.pending.shift();
      if (next) next();
      else this.running--;
    }
  }
}
