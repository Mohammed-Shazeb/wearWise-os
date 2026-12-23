# Verification — 21 December 2026

**Local checks passed. Release blocked pending live provider verification.** Windows, Node 24.15.0, npm 12.1.0, Next.js 16.5.3. No `.env.local`, provider keys, permitted photos or volunteer material were supplied.

## Reproduce

From the project root:

1. `npm ci --no-fund --no-audit` — clean lockfile install passed. npm reported a deprecated ESLint 9 release, a local `devdir` setting and a blocked esbuild postinstall. The installed binaries worked without changing npm permissions.
2. `npm run lint` and `npm run typecheck` — passed.
3. `npm test` — **24 passed**. Includes catalog and thumbnail generation in temporary directories, ranking, decision rules, same-origin and session checks, photo decoding, vision fallback and Clothsy contract tests. External HTTP calls were mocked.
4. `npm run build` — passed. Static homepage, five dynamic API routes.
5. `npx playwright install chromium --only-shell` then `npm run test:e2e` — **9 passed** on the production build with clean browser contexts. No public fixture mode. The fitting and delayed detection tests intercept requests in Playwright only, using synthetic color swatches. A test clock simulates the 90-second pause; these timings are not vendor performance.
6. `npm start -- -H 127.0.0.1 -p 3000` — `/` returned 200. `/api/session` returned 200, `private, no-store` and all flags false. A same-origin anonymous POST to `/api/tryons` returned 401.

Browser coverage: no horizontal page overflow in sample mode at 360, 375, 390, 740, 844 and 1280 px; keyboard entry, dialog dismissal and restored focus; offline sample navigation after initial load; corrected color; four verdicts; closet replacement and deletion; session clearing; corrupt, duplicate and valid images together; local photo tagging and removal of a pending upload. Fitting checks cover explicit consent, duplicate submit, pending to success, result reopening, failed and expired jobs, pause/resume and a late result after switching pieces. Wrong-session handles and refusal of unauthorized calls are tested at the server boundary.

Initial failures: keyboard focus was lost on editor dismissal and a browser test selected three checkboxes instead of one. Restored the opening control's focus and scoped the consent selector. Rebuilt and reran the complete suite successfully.

Screenshots of sample data only: `screenshots/start.png`, `screenshots/board.png`, `screenshots/mobile.png`, `screenshots/recreate.png`.

## Live verification still required

No live vision requests. **Real Clothsy jobs: 0 submitted, 0 observed failures, elapsed time unavailable.** Do not report a real integration pass or show simulated results as evidence.

1. Set the private session settings per `README.md`. With only AgentRouter enabled, enter the demo code, upload a permitted two-piece flat lay and choose analysis after confirming rights. Compare labels and tight boxes against the source. Repeat with only Groq enabled after restarting. Record provider, status and label accuracy without images or secrets. Restore both. The forced primary failure and single Groq retry were verified with mock HTTP only.
2. With Clothsy configured and explicit permission to spend one credit, select a product with a licensed single-garment photo or attach the actual product photo. Add the consenting adult's front-facing image, confirm both, then generate once. Verify pending and terminal state and record submit-to-visible elapsed time, actual job count and failures. Resume paused work without creating a second job. Never record access codes, signed links or raw provider IDs.
3. Test physical phone capture, Safari/Firefox, real device orientation and deployed HTTPS session handling separately. The prototype cannot prove a user's raster upload is a real photograph. Check image rights and authenticity manually. Temporary links may expire; external retention is not controlled here.
4. Before any public deployment, configure persistent rate limits or hard spend caps. Follow `README.md`, test the actual URL from a clean browser, and update the submission draft with verified evidence only. No remote URL or recorded demo exists yet.
