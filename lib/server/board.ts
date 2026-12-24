import sharp from "sharp";
import {
  boardTarget, pinImageHost, pinImageSources, pinterestHost, readBoardFeed,
} from "../pinterest";
import { ApiError } from "./http";

const feedHosts = (host: string) => host === "pin.it" || host === "www.pin.it" || pinterestHost(host);
const hits: number[] = [];

export function limitBoard() {
  const now = Date.now();
  while (hits.length && hits[0] <= now - 60_000) hits.shift();
  if (hits.length >= 6) {
    const seconds = Math.ceil((hits[0] + 60_000 - now) / 1000);
    throw new ApiError(429, "Too many board imports. Try again shortly.", String(seconds));
  }
  hits.push(now);
}

function raster(bytes: Buffer) {
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return "jpeg";
  if (bytes.toString("hex", 0, 8) === "89504e470d0a1a0a") return "png";
  if (bytes.toString("latin1", 0, 4) === "RIFF" && bytes.toString("latin1", 8, 12) === "WEBP") return "webp";
}

async function pull(start: string, signal: AbortSignal, kind: "feed" | "image", limit: number) {
  let url = new URL(start);
  for (let hop = 0; hop < 4; hop++) {
    const host = url.hostname.toLowerCase();
    const allowed = kind === "feed" ? feedHosts(host) : pinImageHost(host);
    if (url.protocol !== "https:" || url.username || url.password || url.port || !allowed) {
      throw new ApiError(400, "Paste a public Pinterest board link.");
    }
    const response = await fetch(url, {
      redirect: "manual",
      signal,
      headers: {
        Accept: kind === "feed" ? "application/rss+xml, text/xml, application/xml" : "image/jpeg,image/png,image/webp",
        "User-Agent": "WearWise/0.1 (public board import)",
      },
    });
    if ([301, 302, 303, 307, 308].includes(response.status)) {
      const location = response.headers.get("location");
      if (!location) throw new ApiError(502, "Could not read that public board.");
      url = new URL(location, url);
      continue;
    }
    if (response.status === 404) throw new ApiError(404, "That public board was not found.");
    if (!response.ok) throw new ApiError(502, "Could not read that public board.");
    const length = Number(response.headers.get("content-length") ?? 0);
    if (length > limit) throw new ApiError(413, "That board image is too large.");
    const bytes = Buffer.from(await response.arrayBuffer());
    if (bytes.length > limit) throw new ApiError(413, "That board image is too large.");
    return { url, bytes };
  }
  throw new ApiError(502, "Could not read that public board.");
}

async function jpeg(bytes: Buffer) {
  if (!raster(bytes)) return null;
  try {
    const image = sharp(bytes, { limitInputPixels: 40_000_000, failOn: "warning" });
    const meta = await image.metadata();
    if (!meta.width || !meta.height || (meta.pages ?? 1) !== 1 || Math.max(meta.width, meta.height) > 16_000) return null;
    return image.autoOrient().resize(1600, 1600, { fit: "inside", withoutEnlargement: true })
      .flatten({ background: "#fff" }).jpeg({ quality: 86 }).toBuffer();
  } catch {
    return null;
  }
}

async function pinFile(image: string, name: string, signal: AbortSignal) {
  for (const source of pinImageSources(image)) {
    try {
      const file = await jpeg((await pull(source, signal, "image", 10_000_000)).bytes);
      if (file) {
        return {
          name: `${name.replace(/[^\w.-]+/g, "-").replace(/^-|-$/g, "").slice(0, 40) || "pin"}.jpg`,
          type: "image/jpeg",
          data: file.toString("base64"),
        };
      }
    } catch (error) {
      if (signal.aborted) throw error;
    }
  }
  return null;
}

export async function importBoard(raw: string, signal: AbortSignal) {
  let target;
  try { target = boardTarget(raw); }
  catch (error) { throw new ApiError(400, (error as Error).message); }
  if ("short" in target) {
    const resolved = await pull(target.short, signal, "feed", 1_000_000);
    try { target = boardTarget(resolved.url.href); }
    catch { throw new ApiError(400, "That short link is not a public board."); }
    if ("short" in target) throw new ApiError(400, "That short link is not a public board.");
  }
  let feed;
  try { feed = readBoardFeed((await pull(target.feed, signal, "feed", 1_000_000)).bytes.toString("utf8")); }
  catch (error) {
    if (error instanceof ApiError) throw error;
    throw new ApiError(502, "Could not read that public board. Secret boards are not available.");
  }
  if (!feed.pins.length) throw new ApiError(404, "No pin photos were found on that public board.");
  const chosen = feed.pins.slice(0, 12);
  const pins = [];
  for (const pin of chosen) {
    signal.throwIfAborted();
    const file = await pinFile(pin.image, pin.name, signal);
    if (file) pins.push(file);
  }
  if (!pins.length) throw new ApiError(502, "Could not download photos from that board.");
  return {
    board: feed.board,
    pins,
    skipped: chosen.length - pins.length,
    note: feed.pins.length > 12
      ? "Pinterest feeds include the latest public pins. WearWise imported the first 12 photos."
      : "Imported the latest public pins from this board.",
  };
}
