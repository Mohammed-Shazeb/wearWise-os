import { z } from "zod";
import { endpoint, json, limitRoute, readJson } from "../../../lib/server/http";
import { access, checkCode, sessionCookie } from "../../../lib/server/session";

export const runtime = "nodejs";

export const GET = endpoint(request => json(access(request)));

export const POST = endpoint(async request => {
  limitRoute(request, "session", 40);
  const { code } = await readJson(request, z.strictObject({ code: z.string().min(1) }));
  checkCode(code);
  const response = json({ ...access(request), authorized: true });
  response.headers.set("Set-Cookie", sessionCookie(request));
  return response;
});

export const DELETE = endpoint(request => {
  const response = json({ ...access(request), authorized: false });
  response.headers.set("Set-Cookie", sessionCookie(request, true));
  return response;
});
