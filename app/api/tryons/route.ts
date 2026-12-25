import { z } from "zod";
import { createTryon } from "../../../lib/server/clothsy";
import { json, limitRoute, readJson } from "../../../lib/server/http";
import { issueHandle, paid, resolveHandle } from "../../../lib/server/session";

export const runtime = "nodejs";
export const maxDuration = 30;

const generation = z.strictObject({
  person: z.string().min(1),
  garment: z.string().min(1),
  title: z.string().trim().min(1).max(120),
  consent: z.literal(true),
  requestId: z.uuid(),
});

export const POST = paid(async (request, session) => {
  limitRoute(request, "tryons", 20);
  const input = await readJson(request, generation);
  const id = await createTryon(request.signal, input.requestId, {
    personImageId: resolveHandle(session, "person", input.person),
    garmentImageId: resolveHandle(session, "garment", input.garment),
    title: input.title,
    consent: input.consent,
  });
  return json({ handle: issueHandle(session, "job", id) });
});
