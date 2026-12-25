# WearWise OS — HackTheFashion Global ’26

**Saved it? Wear it.** WearWise OS turns any saved outfit or public Pinterest board into a transparent 100-point Buy / Thrift / Recreate / Skip decision — checking what you already own first, surfacing cheaper secondhand matches, and wiring responsible Clothsy AI virtual try-on so you stop buying duplicates.

**Live URL:** _pending deploy — paste the HTTPS URL here after Render/Railway/Vercel is live._

## What is live-verified vs pending

| Capability | Status |
| --- | --- |
| Y2K desktop OS, sample looks, 4-factor scoring, verdicts | Local + unit/E2E verified |
| Public Pinterest RSS import (no login) | Local + E2E (mocked board HTTP) |
| Local photo upload, EXIF strip, manual tags | Local + E2E |
| HMAC session cookie, unauthenticated 401 on paid routes | Unit verified |
| Clothsy HTTP adapter (upload, idempotent try-on, poll, pause/resume) | **Mock-verified only. Real credited jobs: 0.** |
| AgentRouter / Groq live detection | Configured in code; live photos not run in this pack |
| Public HTTPS demo | **Not deployed until you approve** |

Do not claim a live Clothsy generation until one consented adult + real garment credit has been spent and the result URL plus “AI-generated preview · Clothsy AI” label are recorded.

## Try it (judges)

1. Open the live URL (or `http://localhost:3000`). No login.
2. **Explore an example → Everyday neutrals.** Cream sweater: $48 new / $18 thrift / $12 cap → Skip. **My wardrobe → Use sample closet on Everyday neutrals** → Recreate · $0.
3. **Find my look** for a public Pinterest board, or upload 1–12 photos and tag locally (no credits).
4. Optional Clothsy path: **Session** + private `DEMO_ACCESS_CODE` (testing notes only — never in this file). Adult consent, two photos, **Generate preview · 1 credit**.
