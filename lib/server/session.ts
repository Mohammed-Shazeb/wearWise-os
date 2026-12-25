import { createHash, createHmac, randomUUID, timingSafeEqual } from "node:crypto";
import type { Access } from "../types";
import { clothsyKey, visionProviders } from "./config";
import { ApiError, endpoint } from "./http";

const cookieName = "wearwise_session";
const lifetime = 24 * 60 * 60;
type Kind = "person" | "garment" | "job";

function configured() {
  return Boolean(process.env.DEMO_ACCESS_CODE?.trim() && process.env.SESSION_SECRET?.trim());
}

function signature(scope: string, payload: string) {
  return createHmac("sha256", process.env.SESSION_SECRET!)
    .update(`${scope}:${payload}`)
    .digest("base64url");
}

function sign(scope: string, id: string) {
  const payload = `${id}.${Date.now() + lifetime * 1000}`;
  return `${payload}.${signature(scope, payload)}`;
}

function verify(scope: string, token: string) {
  const [id, expiry, mac, ...extra] = token.split(".");
  const expected = signature(scope, `${id}.${expiry}`);
  if (!id || extra.length || !mac || Buffer.byteLength(mac) !== expected.length ||
      !timingSafeEqual(Buffer.from(mac), Buffer.from(expected))) {
    throw new ApiError(403, "This handle is not valid for this session.");
  }
  if (Number(expiry) <= Date.now()) {
    throw new ApiError(410, "This handle has expired. Upload the photos again.");
  }
  return id;
}

export function issueHandle(session: string, kind: Kind, id: string) {
  return sign(`${session}:${kind}`, id);
}

export function resolveHandle(session: string, kind: Kind, handle: string) {
  return verify(`${session}:${kind}`, handle);
}

function sessionId(request: Request) {
  if (!configured()) return null;
  const cookie = request.headers.get("cookie")?.split(";")
    .map(part => part.trim()).find(part => part.startsWith(`${cookieName}=`));
  if (!cookie) return null;
  try {
    return verify("session", cookie.slice(cookieName.length + 1));
  } catch {
    return null;
  }
}

export function access(request: Request): Access {
  return {
    configured: configured(),
    authorized: Boolean(sessionId(request)),
    vision: visionProviders().length > 0,
    clothsy: Boolean(clothsyKey()),
  };
}

export function sessionCookie(request: Request, clear = false) {
  const value = clear ? "" : sign("session", randomUUID());
  const proto = request.headers.get("x-forwarded-proto")?.split(",")[0].trim()
    || new URL(request.url).protocol.replace(":", "");
  const secure = proto === "https" ? "; Secure" : "";
  return `${cookieName}=${value}; Path=/api; HttpOnly; SameSite=Strict; Max-Age=${clear ? 0 : lifetime}${secure}`;
}

// Single-process demo guard. Never trust arbitrary forwarded IP headers as
// identities. A public deployment also needs a persistent edge rate limit.
const failures: number[] = [];
export function checkCode(code: string) {
  if (!configured()) {
    throw new ApiError(503, "Set DEMO_ACCESS_CODE and SESSION_SECRET to enable private access.");
  }
  const now = Date.now();
  while (failures.length && failures[0] <= now - 60_000) failures.shift();
  if (failures.length >= 10) {
    const seconds = Math.ceil((failures[0] + 60_000 - now) / 1000);
    throw new ApiError(429, "Too many access attempts. Try again shortly.", String(seconds));
  }
  const digest = (text: string) => createHash("sha256").update(text).digest();
  if (!timingSafeEqual(digest(code), digest(process.env.DEMO_ACCESS_CODE!))) {
    failures.push(now);
    throw new ApiError(401, "Incorrect demo access code.");
  }
}

export function paid(handler: (request: Request, session: string) => Promise<Response>) {
  return endpoint(request => {
    const session = sessionId(request);
    if (!session) throw new ApiError(401, "Enter the demo access code to continue.");
    return handler(request, session);
  });
}
