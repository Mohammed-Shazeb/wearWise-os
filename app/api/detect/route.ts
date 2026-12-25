import { visionProviders } from "../../../lib/server/config";
import { ApiError, json, limitRoute } from "../../../lib/server/http";
import { normalizePhoto, photoForm } from "../../../lib/server/photo";
import { paid } from "../../../lib/server/session";
import { detectGarments } from "../../../lib/server/vision";

export const runtime = "nodejs";
export const maxDuration = 30;

export const POST = paid(async request => {
  limitRoute(request, "detect", 40);
  const providers = visionProviders();
  if (!providers.length) {
    throw new ApiError(503, "Configure AgentRouter or Groq for analysis, or tag garments manually.");
  }
  const { file } = await photoForm(request);
  const photo = await normalizePhoto(file);
  return json(await detectGarments(providers, photo, request.signal));
});
