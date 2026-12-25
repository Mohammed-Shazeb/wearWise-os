import { z } from "zod";
import { importBoard, limitBoard } from "../../../lib/server/board";
import { endpoint, json, limitRoute, readJson } from "../../../lib/server/http";

export const runtime = "nodejs";
export const maxDuration = 45;

export const POST = endpoint(async request => {
  limitRoute(request, "board", 6);
  const { url } = await readJson(request, z.strictObject({
    url: z.string().min(1).max(500),
    consent: z.literal(true),
  }));
  limitBoard();
  const signal = AbortSignal.any([request.signal, AbortSignal.timeout(45_000)]);
  return json(await importBoard(url, signal));
});
