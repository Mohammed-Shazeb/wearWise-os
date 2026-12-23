import sharp from "sharp";
import { ApiError, readBytes } from "./http";

const maxBytes = 10_000_000;

export async function photoForm(request: Request) {
  const type = request.headers.get("content-type");
  if (!type || !/^multipart\/form-data;/i.test(type)) {
    throw new ApiError(415, "Upload one photo using multipart form data.");
  }
  const body = await readBytes(request, maxBytes + 16_384);
  const form = await new Response(body, { headers: { "Content-Type": type } })
    .formData().catch(() => { throw new ApiError(400, "Invalid photo upload."); });
  if (form.get("consent") !== "true" || form.getAll("consent").length !== 1) {
    throw new ApiError(400, "Confirm consent and image rights before sending a photo.");
  }
  const file = form.get("file");
  if (!file || typeof file === "string" || !file.size || form.getAll("file").length !== 1) {
    throw new ApiError(400, "Choose one non-empty photo.");
  }
  if (file.size > maxBytes) throw new ApiError(413, "Choose a photo up to 10 MB.");
  return { file, form };
}

// Reject other formats (especially SVG) before invoking a general-purpose decoder.
function format(bytes: Buffer) {
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return "jpeg";
  if (bytes.toString("hex", 0, 8) === "89504e470d0a1a0a") return "png";
  if (bytes.toString("latin1", 0, 4) === "RIFF" && bytes.toString("latin1", 8, 12) === "WEBP") return "webp";
}

export async function normalizePhoto(file: File) {
  const bytes = Buffer.from(await file.arrayBuffer());
  const expected = format(bytes);
  if (!expected || file.type !== `image/${expected}`) {
    throw new ApiError(415, "Choose a JPEG, PNG or WebP photo.");
  }
  try {
    const image = sharp(bytes, { limitInputPixels: 40_000_000, failOn: "warning" });
    const meta = await image.metadata();
    if (meta.format !== expected || (meta.pages ?? 1) !== 1 ||
        !meta.width || !meta.height || Math.max(meta.width, meta.height) > 16_000) {
      throw new ApiError(400, "Choose a still photo up to 16,000 px per side.");
    }
    // Sharp strips metadata by default. Use the stricter vision cap for both APIs.
    image.autoOrient().resize(1600, 1600, { fit: "inside", withoutEnlargement: true })
      .flatten({ background: "#fff" });
    for (const quality of [90, 78, 62, 48]) {
      const jpeg = await image.clone().jpeg({ quality }).toBuffer();
      if (jpeg.length < 1_800_000) return jpeg;
    }
    throw new ApiError(413, "Try a smaller photo.");
  } catch (error) {
    if (error instanceof ApiError) throw error;
    throw new ApiError(400, "Choose a decodable photo up to 40 megapixels.");
  }
}
