import { visionProviders } from "../../../lib/server/config";
import { ApiError, json } from "../../../lib/server/http";
import { normalizePhoto, photoForm } from "../../../lib/server/photo";
import { paid } from "../../../lib/server/session";
import { detectGarments } from "../../../lib/server/vision";

export const runtime = "nodejs";

export const POST = paid(async request => {
  const providers = visionProviders();
  if (!providers.length) {
    throw new ApiError(503, "Configure AgentRouter or Groq for analysis, or tag garments manually.");
  }
  const { file } = await photoForm(request);
  const photo = await normalizePhoto(file);
  return json(await detectGarments(providers, photo, request.signal));
});
