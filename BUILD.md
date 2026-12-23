# WearWise build handoff

Started with just `WearWisePrompt.pdf`. One npm project, Next.js App Router, TypeScript, Node routes. No separate database, checkout or Pinterest access. All local changes live in this workspace, not a remote repository.

## Core checkpoints

- **Setup and isolation (pp. 2–3):** `package.json`, lockfile, Next/TS/ESLint configs, `.gitignore`, `.env.example`, `lib/server/{config,http,session}.ts`, `app/api/session/route.ts`. Clean install, production build and session/denial checks passed. No live credentials.
- **Workbench and assets (pp. 4–5):** `app/{layout,page,Studio,Controls}.tsx`, `app/*.css`, `lib/types.ts`, `lib/samples.ts`, `lib/catalog*`, `scripts/import.ts`, `public/catalog`. Responsive Chromium, offline samples, five catalog/import checks. See `ASSETS.md` for missing rights-cleared photos.
- **Import and detection (pp. 6–7):** `app/useLibrary.ts`, `lib/client.ts`, `lib/server/{photo,vision}.ts`, `app/api/detect`. Mixed batch, removal during analysis, malformed/empty predictions, cancellation and one fallback tested. Live model compatibility unverified.
- **Matching and wardrobe (pp. 8–9):** `lib/{matching,workspace}.ts`, `app/{Matches,Wardrobe}.tsx`. Rule scoring, filters, personal/sample separation, manual editing, wardrobe photo and removal restoring spend tested. Phone capture still needs a physical device.
- **Fitting room (pp. 10–11):** `app/Fitting.tsx`, `lib/server/clothsy.ts`, `app/api/{images,tryons,status}`. Vendor introduction checked at https://clothsyai.fabricvton.com/docs/api/. HTTP and browser doubles passed. Retain the same request UUID on a retry and same signed job when resuming. No live job.
- **Decisions (p. 12):** `lib/matching.ts` and `app/Matches.tsx` separate the suggested verdict from the selected outfit. Four verdicts verified in pure logic and Chromium.
- **Release evidence (pp. 18–19):** `tests/`, `playwright.config.ts`, `e2e/`, `screenshots/`, `VERIFY.md`, `README.md`, `ASSETS.md`, `JUDGES.md`, `DEVPOST.md`. No deployment, external form submission, video recording or publication.

## Resume

Start with `VERIFY.md`. Configure secrets privately and restart the server. Validate each provider separately using approved images before attempting any optional module. Keep the raw live try-on recording and volunteer materials outside public paths. No fixture result counts toward the live integration requirement.
