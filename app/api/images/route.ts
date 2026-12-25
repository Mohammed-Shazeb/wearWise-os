import { uploadPhoto } from "../../../lib/server/clothsy";
import { clothsyKey } from "../../../lib/server/config";
import { ApiError, json, limitRoute } from "../../../lib/server/http";
import { normalizePhoto, photoForm } from "../../../lib/server/photo";
import { issueHandle, paid } from "../../../lib/server/session";

export const runtime = "nodejs";
export const maxDuration = 30;

export const POST = paid(async (request, session) => {
  limitRoute(request, "images", 20);
  if (!clothsyKey()) throw new ApiError(503, "Set CLOTHSY_API_KEY to enable live try-on.");
  const { form, file } = await photoForm(request);
  const kind = form.get("kind");
  if ((kind !== "person" && kind !== "garment") || form.getAll("kind").length !== 1) {
    throw new ApiError(400, "Specify a person or garment photo.");
  }
  const id = await uploadPhoto(request.signal, await normalizePhoto(file));
  return json({ handle: issueHandle(session, kind, id) });
});
