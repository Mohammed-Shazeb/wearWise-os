# WearWise AI

Compare a saved outfit with new, secondhand and already-owned pieces. One Next.js App Router app; no Pinterest login, account database or checkout. **Local prototype, not a live-verified release.**

## Screenshots

| Y2K Desktop (`WearWise.exe`) | Import saved outfit / Pinterest board |
| --- | --- |
| ![WearWise OS desktop hero](./docs/screenshots/01-hero-desktop.jpg) | ![Import inspiration dialog](./docs/screenshots/02-import.jpg) |

| Jacket matches (after `solid → striped` edit) | Blue jeans thrift match (`$32`) |
| --- | --- |
| ![Red track jacket weak matches $38 and $124](./docs/screenshots/03-jacket-matches.jpg) | ![Blue jeans $32 secondhand recommendation](./docs/screenshots/04-jeans-thrift.jpg) |

| Fitting room setup (Clothsy AI consent step) | Owned wardrobe reveal (`Recreate · $0`) |
| --- | --- |
| ![Clothsy AI fitting room consent setup — live preview pending](./docs/screenshots/05-fitting-room.jpg) | ![Owned blue jeans selected — Recreate at $0](./docs/screenshots/06-closet-recreate.jpg) |

*Captures come from the local app running illustrative sample inventory. No live Clothsy try-on preview was generated in these screenshots (setup state only).*

## Run

Use Node 24 and npm. On Windows, run `npm.cmd` / `npx.cmd` if PowerShell blocks the `.ps1` wrappers.

```sh
npm ci
npm run dev
```

Open http://localhost:3000. Choose **Explore sample**. Pick the cream sweater, compare the $18 thrift option and $48 new option, then select **No limit**. Toggle **Exclude thrift** or enter `12`. To reuse an owned sweater, select **Add piece → Add manually**, confirm the attributes, save, close the drawer and select **Use mine**. The selected spend tracks your choices, not the recommendation. A missing piece is never counted as filled.

**Upload saved looks** accepts 1–12 local JPEG, PNG or WebP files per batch, up to 10 MB and 40 MP each. **Find my look** also accepts a public Pinterest board link. WearWise reads that board’s public feed, imports the latest pin photos, up to 12, and then matches each tagged garment. Secret boards, profile pages and single pins are not imported. Use photos you have permission to process; no minors. Use a flat lay when possible. For private local matching, leave AI analysis off and tag a category plus at least two fields. Tags, crop coordinates and ownership are editable. **Session → Clear my data** removes this tab’s session content and requests sign-out.

## Optional server configuration for live checks

Copy `.env.example` to `.env.local` for local development only. Store deployment values in private server settings, never `NEXT_PUBLIC_*`. Restart after changes. Do not paste secrets into chat, screenshots or issue reports.

- `DEMO_ACCESS_CODE`: a long random private code. `SESSION_SECRET`: a separate random value of at least 32 bytes, shared by all app instances. Generate each independently with a password manager. Both settings are required. Enter only the demo code under **Session**.
- `AGENTROUTER_BASE_URL`: full HTTPS OpenAI-compatible API base from the provider dashboard, without `/chat/completions`. Set `AGENTROUTER_API_KEY`. Model default: `deepseek-v4.1-flash`.
- `GROQ_API_KEY`: optional fallback or standalone vision provider, using `https://api.groq.com/openai/v1` and `qwen/qwen3.8-27b`. The defaults are from the brief; account availability, vision support and JSON mode must be verified. Override the corresponding `*_VISION_MODEL` only with a confirmed compatible model.
- `CLOTHSY_API_KEY`: request [event access](https://forms.gle/2vWGy3oZnfDJRQwv8) and review the [Clothsy API](https://clothsyai.fabricvton.com/docs/api/). One generation may spend a credit. Use a licensed single-garment product photo and a consenting adult shopper. Built-in illustrations cannot serve as product photos. Select a photo-backed product or attach a real product photo to the chosen piece in the drawer. Review both images and confirm before generating.

See [asset credits and photo import](ASSETS.md). The three sample looks use locally composed original artwork in `lib/samples.ts`. All seeded inventory and prices are illustrative. Product imports are public; **never import volunteer or personal photos into the catalog**.

## Data and limitations

Photos, wardrobe entries, selections, temporary handles and previews live in tab memory. Refresh clears them. Sample and personal wardrobes are distinct. Authorization uses a signed HttpOnly SameSite=Strict cookie for up to 24 hours. Clearing the cookie does not revoke a previously copied token. No database or server photo store is used.

When selected, vision analysis sends one normalized photo through the app server to AgentRouter, then possibly once to Groq. Clothsy receives only the confirmed shopper and product images through separate server requests. The browser loads the temporary result directly from the provider, retaining the AI label. Image IDs and result URLs last up to 24 hours; provider retention and caching policies apply. Clearing local data cannot erase third-party records or cancel a submitted job. Closing a drawer pauses polling. Reopen on the same selection to resume; switching pieces or refreshing discards the local job. A preview does not establish physical fit.

Scores are weighted attribute matches, not probabilities. No listing, price, fit, availability, shipping or condition is verified by the app. The decision uses item price only and does not auto-select the recommendation. Optional features in the brief are deferred.

## Verify and deploy

```sh
npm run lint
npm run typecheck
npm test
npm run build
npx playwright install chromium --only-shell
npm run test:e2e
npm start
```

The browser suite launches its own production server on loopback port 3187. Test doubles exist only in tests, never as public API flags. See [verification](VERIFY.md), [handoff](BUILD.md) and [judge walkthrough](JUDGES.md).

For a Node host (for example, a private Render Web Service):

1. Publish only authorized source and assets to a private repository. Exclude `.env*` except `.env.example`, screenshots with private content, build outputs, private photos and the supplied brief unless redistribution is authorized.
2. Choose Node 24, root directory `.`, build `npm ci --include=dev && npm run build`, start `npm start -- -H 0.0.0.0 -p $PORT`. Health check `/api/session`. Require HTTPS, keep the original Host and scheme, disable request-body and signed-URL logging, do not cache `/api/*`, and allow at least 30 seconds per server request.
3. Set private environment variables. **Before enabling paid routes publicly**, require private host access and persistent gateway rate limits on `/api/session`, `/api/detect`, `/api/images`, `/api/tryons` and `/api/status`, or hard provider spending caps. Allow status checks every 2.5 seconds. The in-memory failed-login throttle is per process, not a spending limit. Reserve judge credits.
4. Deploy only after authorization. In a clean browser verify HTTPS, private cookie flags, unauthenticated denial, sample access, allowed same-origin POSTs, and the live checks in `VERIFY.md`. Share the URL and demo code separately. No deployment is included.
