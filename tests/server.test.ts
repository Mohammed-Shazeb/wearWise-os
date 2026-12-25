import assert from "node:assert/strict";
import { beforeEach, test } from "node:test";
import sharp from "sharp";
import * as session from "../app/api/session/route";
import { POST as detect } from "../app/api/detect/route";
import { POST as images } from "../app/api/images/route";
import { POST as tryons } from "../app/api/tryons/route";
import { POST as status } from "../app/api/status/route";
import { issueHandle, resolveHandle } from "../lib/server/session";

const origin = "https://demo.example";
const code = "fixture-code";
const vendor = "https://api.clothsyai.fabricvton.com/api/v1";
const calls: Request[] = [];
const replies: (Response | Error)[] = [];

beforeEach(t => {
  Object.assign(process.env, {
    DEMO_ACCESS_CODE: code,
    SESSION_SECRET: "fixture-only-signing-key",
    AGENTROUTER_API_KEY: "primary",
    AGENTROUTER_BASE_URL: "https://primary.example/v1/",
    AGENTROUTER_VISION_MODEL: "",
    GROQ_API_KEY: "secondary",
    GROQ_VISION_MODEL: "",
    CLOTHSY_API_KEY: "clothsy",
  });
  calls.length = replies.length = 0;
  assert.ok("mock" in t);
  t.mock.method(globalThis, "fetch", async (url: string, init: RequestInit) => {
    calls.push(new Request(url, init));
    const reply = replies.shift();
    if (!reply || reply instanceof Error) throw reply ?? Error("Unexpected provider call");
    return reply;
  });
});

function post(body: object, cookie = "", signal?: AbortSignal) {
  const form = body instanceof FormData;
  return new Request(origin, {
    method: "POST", signal,
    headers: { origin, cookie, ...(form ? {} : { "Content-Type": "application/json" }) },
    body: form ? body : JSON.stringify(body),
  });
}

async function login() {
  const response = await session.POST(post({ code }));
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), {
    configured: true, authorized: true, vision: true, clothsy: true,
  });
  const set = response.headers.get("set-cookie")!;
  for (const field of ["HttpOnly", "SameSite=Strict", "Secure", "Max-Age=86400"]) {
    assert.ok(set.includes(field));
  }
  return set.split(";")[0];
}

async function photo() {
  const bytes = await sharp({
    create: { width: 1800, height: 900, channels: 3, background: "#f6efe3" },
  }).png().withMetadata({ orientation: 6 }).toBuffer();
  return new File([new Uint8Array(bytes)], "private.png", { type: "image/png" });
}

function form(file: File, kind?: string) {
  const data = new FormData();
  data.set("file", file);
  data.set("consent", "true");
  if (kind) data.set("kind", kind);
  return data;
}

async function assertError(response: Response, expected: number) {
  assert.equal(response.status, expected);
  assert.equal(response.headers.get("cache-control"), "private, no-store");
  const body = await response.json();
  assert.deepEqual(Object.keys(body), ["error"]);
  assert.equal(typeof body.error, "string");
  assert.doesNotMatch(body.error, /PRIVATE/);
}

test("session flags, private cookie, tampering, expiry and logout", async t => {
  const cookie = await login();
  const current = async (value: string) => {
    const response = await session.GET(new Request(origin, { headers: { cookie: value } }));
    assert.equal(response.headers.get("cache-control"), "private, no-store");
    return response.json();
  };
  assert.equal((await current(cookie)).authorized, true);
  assert.equal((await current(`${cookie}x`)).authorized, false);
  const cleared = await session.DELETE(new Request(origin, { method: "DELETE", headers: { origin, cookie } }));
  assert.match(cleared.headers.get("set-cookie")!, /Max-Age=0/);
  assert.equal((await cleared.json()).authorized, false);
  const tomorrow = Date.now() + 86_400_001;
  t.mock.method(Date, "now", () => tomorrow);
  assert.equal((await current(cookie)).authorized, false);
  delete process.env.SESSION_SECRET;
  assert.equal((await current("")).configured, false);
  await assertError(await session.POST(post({ code })), 503);
});

test("login throttles repeated failures and recovers after the window", async t => {
  let now = Date.now();
  t.mock.method(Date, "now", () => now);
  for (let n = 0; n < 10; n++) await assertError(await session.POST(post({ code: "wrong" })), 401);
  const blocked = await session.POST(post({ code }));
  await assertError(blocked, 429);
  assert.equal(blocked.headers.get("retry-after"), "60");
  now += 60_001;
  await login();
});

test("no anonymous spend, cross-origin writes, unbounded bodies or missing-provider calls", async () => {
  for (const route of [detect, images, tryons, status]) {
    await assertError(await route(post({})), 401);
  }
  for (const route of [session.POST, session.DELETE, detect, images, tryons, status]) {
    const request = post({ code });
    request.headers.set("origin", "https://other.example");
    await assertError(await route(request), 403);
    request.headers.delete("origin");
    await assertError(await route(request), 403);
  }
  await assertError(await session.POST(post({ code: "x".repeat(8193) })), 413);
  const cookie = await login();
  const tooLarge = post(new FormData(), cookie);
  tooLarge.headers.set("content-length", "11000000");
  await assertError(await detect(tooLarge), 413);
  delete process.env.AGENTROUTER_BASE_URL;
  delete process.env.GROQ_API_KEY;
  delete process.env.CLOTHSY_API_KEY;
  const flags = await session.GET(new Request(origin, { headers: { cookie } }));
  assert.deepEqual(await flags.json(), { configured: true, authorized: true, vision: false, clothsy: false });
  await assertError(await detect(post(new FormData(), cookie)), 503);
  await assertError(await images(post(new FormData(), cookie)), 503);
  assert.equal(calls.length, 0);
});

test("missing consent, duplicate fields, mislabeled SVG and corrupt raster never reach providers", async () => {
  const cookie = await login();
  const data = form(await photo(), "person");
  data.set("consent", "false");
  for (const route of [detect, images]) await assertError(await route(post(data, cookie)), 400);
  data.append("consent", "true");
  await assertError(await images(post(data, cookie)), 400);
  const fake = new File(["<svg/>"], "fake.jpeg", { type: "image/jpeg" });
  const broken = new File([new Uint8Array([255, 216, 255])], "bad.jpg", { type: "image/jpeg" });
  await assertError(await images(post(form(fake, "garment"), cookie)), 415);
  await assertError(await detect(post(form(broken), cookie)), 400);
  await assertError(await images(post(form(await photo(), "library"), cookie)), 400);
  assert.equal(calls.length, 0);
});

function prediction(garments: object[]) {
  return Response.json({ choices: [{ message: { content: JSON.stringify({ garments }) } }] });
}

const top = {
  category: "top", subtype: "knit", colorFamily: "cream", silhouette: "regular",
  pattern: "plain", box: [0, 0, 1, 0.45],
};

test("two-piece prediction: one normalized, oriented JPEG and validated detections", async () => {
  const cookie = await login();
  const bottom = { ...top, category: "bottom", subtype: "trousers", box: [0, 0.5, 1, 1] };
  replies.push(prediction([top, bottom]));
  const response = await detect(post(form(await photo()), cookie));
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), {
    provider: "AgentRouter",
    garments: [top, bottom].map(item => ({ ...item, material: "unknown" })),
  });
  assert.equal(calls.length, 1);
  assert.equal(calls[0].url, "https://primary.example/v1/chat/completions");
  assert.equal(calls[0].headers.get("authorization"), "Bearer primary");
  const body = await calls[0].json();
  assert.equal(body.model, "deepseek-v4.1-flash");
  assert.deepEqual(body.response_format, { type: "json_object" });
  const url = body.messages[0].content[1].image_url.url;
  assert.match(url, /^data:image\/jpeg;base64,/);
  const bytes = Buffer.from(url.split(",")[1], "base64");
  assert.ok(bytes.length < 1_800_000);
  const metadata = await sharp(bytes).metadata();
  assert.deepEqual([metadata.width, metadata.height, metadata.exif], [800, 1600, undefined]);
});

test("pixel boxes from a vision model are normalized to the photo", async () => {
  const cookie = await login();
  replies.push(prediction([{ ...top, box: [0, 180, 800, 720] }]));
  const response = await detect(post(form(await photo()), cookie));
  assert.equal(response.status, 200);
  const body = await response.json();
  assert.equal(body.provider, "AgentRouter");
  assert.deepEqual(body.garments[0].box, [0, 180 / 1600, 1, 720 / 1600]);
});

test("HTML gateway pages fall back once; oversize boxes clamp; inverted boxes still fail", async () => {
  const cookie = await login();
  const data = form(await photo());
  replies.push(new Response("<!doctype html><html><p>gateway</p>", {
    status: 200, headers: { "content-type": "text/html" },
  }), prediction([{ ...top, box: [-10, 0, 1.4, 0.45] }]));
  const clamped = await detect(post(data, cookie));
  assert.equal(clamped.status, 200);
  const body = await clamped.json();
  assert.equal(body.provider, "Groq");
  assert.deepEqual(body.garments[0].box, [0, 0, 1, 0.45]);
  replies.push(prediction([{ ...top, box: [0.8, 0, 0.2, 1] }]), prediction([]));
  const inverted = await detect(post(data, cookie));
  assert.deepEqual(await inverted.json(), { provider: "Groq", garments: [] });
});

test("invalid boxes, image rejection, timeout and rate limit fall back once; empty results are valid", async () => {
  const cookie = await login();
  const data = form(await photo());
  for (const failure of [
    prediction([{ ...top, box: [0.8, 0, 0.2, 1] }]),
    new Response("PRIVATE", { status: 400 }),
    new DOMException("PRIVATE", "TimeoutError"),
    new Response(null, { status: 429 }),
  ]) {
    calls.length = 0;
    replies.push(failure, prediction([]));
    const response = await detect(post(data, cookie));
    assert.deepEqual(await response.json(), { provider: "Groq", garments: [] });
    assert.equal(calls.length, 2);
    assert.equal(calls[1].url, "https://api.groq.com/openai/v1/chat/completions");
    assert.equal(calls[1].headers.get("authorization"), "Bearer secondary");
    assert.equal((await calls[1].json()).model, "qwen/qwen3.8-27b");
  }
  delete process.env.AGENTROUTER_API_KEY;
  replies.push(new Response("PRIVATE"));
  await assertError(await detect(post(data, cookie)), 502);
  assert.equal(calls.length, 3);
});

test("cancellation while primary is running skips Groq", async t => {
  const cookie = await login();
  const controller = new AbortController();
  const fetch = t.mock.method(globalThis, "fetch", async () => {
    controller.abort();
    throw controller.signal.reason;
  });
  await assertError(await detect(post(form(await photo()), cookie, controller.signal)), 499);
  assert.equal(fetch.mock.callCount(), 1);
});

async function upload(cookie: string, kind: string) {
  replies.push(Response.json({ id: `${kind}-id` }, { status: 201 }));
  const response = await images(post(form(await photo(), kind), cookie));
  assert.equal(response.status, 200);
  return (await response.json()).handle as string;
}

async function generation(cookie: string) {
  return {
    person: await upload(cookie, "person"), garment: await upload(cookie, "garment"),
    title: "Cream knit", consent: true, requestId: crypto.randomUUID(),
  };
}

test("Clothsy contract: separate uploads, exact payload, same idempotency key on retry, scoped status", async () => {
  const cookie = await login();
  const input = await generation(cookie);
  assert.equal(calls.length, 2);
  for (const request of calls) {
    assert.equal(request.url, `${vendor}/images`);
    assert.equal(request.method, "POST");
    assert.match(request.headers.get("content-type")!, /multipart\/form-data; boundary=/);
    const body = await request.formData();
    assert.deepEqual([...body.keys()], ["file"]);
    const file = body.get("file");
    assert.ok(file instanceof File && file.type === "image/jpeg" && file.size < 1_800_000);
    assert.equal(file.name, "photo.jpg");
  }
  replies.push(new DOMException("PRIVATE", "TimeoutError"), Response.json({ id: "job-id" }, { status: 202 }));
  await assertError(await tryons(post(input, cookie)), 504);
  const { handle } = await (await tryons(post(input, cookie))).json();
  for (const request of calls.slice(2)) {
    assert.equal(request.url, `${vendor}/tryons`);
    assert.equal(request.headers.get("idempotency-key"), input.requestId);
    assert.deepEqual(await request.json(), {
      personImageId: "person-id", garmentImageId: "garment-id", title: input.title, consent: true,
    });
  }
  await assertError(await status(post({ handle }, await login())), 403);
  await assertError(await status(post({ handle: `${handle}x` }, cookie)), 403);
  await assertError(await status(post({ handle: input.person }, cookie)), 403);
  assert.equal(calls.length, 4);
  for (const result of [
    { status: "pending" }, { status: "failed" },
    { status: "success", resultUrl: "https://results.example/temporary?token=fixture" },
  ]) {
    replies.push(Response.json({ ...result, debug: "PRIVATE" }));
    const response = await status(post({ handle }, cookie));
    assert.deepEqual(await response.json(), result);
    assert.equal(response.headers.get("cache-control"), "private, no-store");
    assert.equal(calls.at(-1)?.method, "GET");
    assert.equal(calls.at(-1)?.url, `${vendor}/tryons/job-id`);
  }
  for (const request of calls) assert.equal(request.headers.get("authorization"), "Bearer clothsy");
  replies.push(
    Response.json({ status: "success", resultUrl: "javascript:alert(1)" }),
    Response.json({ status: "unknown" }),
    new Response("PRIVATE", { status: 429, headers: { "Retry-After": "17" } }),
    new Response("PRIVATE", { status: 410 }),
  );
  await assertError(await status(post({ handle }, cookie)), 502);
  await assertError(await status(post({ handle }, cookie)), 502);
  const limited = await status(post({ handle }, cookie));
  await assertError(limited, 429);
  assert.equal(limited.headers.get("retry-after"), "17");
  await assertError(await status(post({ handle }, cookie)), 410);
});

test("Clothsy HTML gateway is rejected without leaking the page", async () => {
  const cookie = await login();
  const input = await generation(cookie);
  replies.push(new Response("<html>PRIVATE</html>", { status: 202, headers: { "content-type": "text/html" } }));
  await assertError(await tryons(post(input, cookie)), 502);
});

test("no creation without fresh consent, valid request ID and correct same-session photos", async () => {
  const cookie = await login();
  const input = await generation(cookie);
  for (const change of [{ consent: false }, { title: "x".repeat(121) }, { requestId: "invalid" }]) {
    await assertError(await tryons(post({ ...input, ...change }, cookie)), 400);
  }
  for (const person of [input.garment, "https://other.example/photo", `${input.person}x`]) {
    await assertError(await tryons(post({ ...input, person }, cookie)), 403);
  }
  await assertError(await tryons(post(input, await login())), 403);
  assert.equal(calls.length, 2);
});

test("job handles expire after 24 hours", t => {
  const token = issueHandle("owner", "job", "id");
  const tomorrow = Date.now() + 86_400_001;
  t.mock.method(Date, "now", () => tomorrow);
  assert.throws(() => resolveHandle("owner", "job", token), { status: 410 });
});
