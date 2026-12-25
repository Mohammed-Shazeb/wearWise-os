import { z } from "zod";
import { checkTryon } from "../../../lib/server/clothsy";
import { json, limitRoute, readJson } from "../../../lib/server/http";
import { paid, resolveHandle } from "../../../lib/server/session";

export const runtime = "nodejs";

export const POST = paid(async (request, session) => {
  limitRoute(request, "status", 40);
  const { handle } = await readJson(request, z.strictObject({ handle: z.string().min(1) }));
  const id = resolveHandle(session, "job", handle);
  const { data, retryAfter } = await checkTryon(request.signal, id);
  return json(data, 200, retryAfter);
});
