const reserved = new Set([
  "pin", "pins", "search", "ideas", "today", "login", "logout", "settings",
  "business", "categories", "topics", "news_hub", "shopping", "videos", "about",
]);

const slug = /^[A-Za-z0-9][A-Za-z0-9_-]{0,100}$/;
const imagePath = /^\/(?:\d+x|originals)\/[A-Za-z0-9]{2}\/[A-Za-z0-9]{2}\/[A-Za-z0-9]{2}\/[A-Za-z0-9_-]+\.(?:jpe?g|png|webp)$/i;

export type BoardTarget = { feed: string } | { short: string };

export function pinterestHost(host: string) {
  const name = host.toLowerCase();
  return name === "pinterest.com" || name.endsWith(".pinterest.com")
    || /^pinterest\.[a-z]{2,3}(?:\.[a-z]{2})?$/.test(name);
}

export function pinImageHost(host: string) {
  const name = host.toLowerCase();
  return name === "i.pinimg.com" || name === "s.pinimg.com";
}

export function boardTarget(raw: string): BoardTarget {
  const text = raw.trim();
  if (!text || text.length > 500) throw Error("Paste a public Pinterest board link.");
  let url: URL;
  try {
    url = new URL(text.includes("://") ? text : `https://${text}`);
  } catch {
    throw Error("Paste a public Pinterest board link.");
  }
  if ((url.protocol !== "https:" && url.protocol !== "http:") || url.username || url.password || url.port) {
    throw Error("Paste a public Pinterest board link.");
  }
  const host = url.hostname.toLowerCase();
  if (host === "pin.it" || host === "www.pin.it") {
    if (!/^\/[A-Za-z0-9]+\/?$/.test(url.pathname)) throw Error("Paste a public Pinterest board link.");
    return { short: `https://pin.it${url.pathname.replace(/\/$/, "")}` };
  }
  if (!pinterestHost(host)) throw Error("Paste a public Pinterest board link.");
  let parts: string[];
  try { parts = url.pathname.split("/").filter(Boolean).map(part => decodeURIComponent(part)); }
  catch { throw Error("Paste a public Pinterest board link."); }
  if (!parts.length || reserved.has(parts[0].toLowerCase()) || parts[0].toLowerCase() === "pin") {
    throw Error("Paste a board link, not a single pin or search page.");
  }
  if (parts.length < 2 || parts[1].toLowerCase() === "feed.rss" || parts[1].toLowerCase() === "_saved") {
    throw Error("Paste a board link, such as pinterest.com/name/board.");
  }
  const user = parts[0];
  const board = parts[1].replace(/\.rss$/i, "");
  if (!slug.test(user) || !slug.test(board) || reserved.has(board.toLowerCase())) {
    throw Error("Paste a public Pinterest board link.");
  }
  return { feed: `https://www.pinterest.com/${user}/${board}.rss` };
}

export function allowedPinImage(raw: string) {
  let url: URL;
  try { url = new URL(raw); } catch { return null; }
  if (url.protocol !== "https:" || url.username || url.password || url.port || url.search || url.hash) return null;
  if (!pinImageHost(url.hostname) || !imagePath.test(url.pathname)) return null;
  return url;
}

export function pinImageSources(raw: string) {
  const url = allowedPinImage(raw);
  if (!url) return [];
  const rest = url.pathname.replace(/^\/(?:\d+x|originals)/, "");
  return [`https://i.pinimg.com/originals${rest}`, `https://i.pinimg.com/736x${rest}`, url.href]
    .filter((value, index, all) => all.indexOf(value) === index);
}

function decode(text: string) {
  return text
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, "\"")
    .replace(/&apos;/g, "'")
    .replace(/&#39;/g, "'")
    .replace(/&amp;/g, "&");
}

export type BoardPin = { name: string; image: string };

export function readBoardFeed(xml: string) {
  if (!/<rss[\s>]/i.test(xml) || xml.length > 1_000_000) throw Error("That board feed could not be read.");
  const channel = xml.match(/<channel>([\s\S]*?)<item[\s>]/i)?.[1] ?? xml;
  const board = decode(channel.match(/<title>([\s\S]*?)<\/title>/i)?.[1] ?? "Pinterest board").trim() || "Pinterest board";
  const pins: BoardPin[] = [];
  const seen = new Set<string>();
  for (const item of xml.matchAll(/<item>([\s\S]*?)<\/item>/gi)) {
    const body = item[1];
    const description = decode(body.match(/<description>([\s\S]*?)<\/description>/i)?.[1] ?? "");
    const image = description.match(/https:\/\/(?:i|s)\.pinimg\.com\/[^"'<\s]+/i)?.[0];
    if (!image || !allowedPinImage(image) || seen.has(image)) continue;
    seen.add(image);
    const title = decode(body.match(/<title>([\s\S]*?)<\/title>/i)?.[1] ?? "").replace(/\s+/g, " ").trim();
    pins.push({ name: title.slice(0, 80) || `Pin ${pins.length + 1}`, image });
  }
  return { board, pins };
}
