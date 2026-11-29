# Ride 4 a Woman: feedback and support platform

Next.js 15 (App Router, TypeScript) · Tailwind · Drizzle ORM on **Turso** · Hugging Face AI · **ImageKit** images · hosted on **Render**.

* Public site: home, about, accommodation, restaurant, gallery, contact, privacy, two multi-step feedback forms, floating support chat (AI + WhatsApp + urgent call).
* Admin (`/admin`): overview dashboard with six interactive charts, feedback inbox (search, filters, review / resolve, internal notes, CSV export), AI summaries, versioned form builder, gallery and announcements on ImageKit, support-chat log, team and roles, settings with database-usage warning.

## What is included, and what still needs YOUR input

| Item | Status |
|---|---|
| Your 8 photographs (from the screenshot) | In `public/images/`, seeded into the gallery on first start. They were cropped from a screenshot, so they are only ~300 px wide. Upload the originals in **Admin → Gallery** (use "Replace") for sharp results. They show the restaurant and veranda only, so upload room photos for the Accommodation page. |
| Official logo | **Not supplied.** Save it as `public/logo.png` (transparent PNG, ~400 px wide). Until then a plain text wordmark is shown. Brand colours are sampled from the photos and live in one place: `tailwind.config.ts`. |
| Original feedback questionnaire | **Not supplied.** The forms start with a sensible *starter* set (`src/lib/db/seed-data.ts`). Replace them in **Admin → Form builder** (no code needed) and publish. Old responses are never altered. |
| Contact details | Taken from your official website (phones, email, P.O. Box, address, social links). |
| Privacy notice | A starting draft. Have it reviewed against Uganda's data-protection requirements. |

## Setup, step by step

### 1. Run locally (optional)
```bash
npm install
cp .env.example .env.local     # fill in values; for a quick local try use TURSO_DATABASE_URL=file:./dev.db
npm run dev
```
`file:` databases are for local development only. The app refuses to start in production with one (unless `ALLOW_LOCAL_DB=true`, used only by the automated tests).

### 2. Turso database
```bash
turso auth login
turso db create ride4awoman
turso db show ride4awoman --url          # → TURSO_DATABASE_URL
turso db tokens create ride4awoman       # → TURSO_AUTH_TOKEN
```
Tables are created and updated **automatically when the server starts** (`drizzle/` migrations, never destructive). Change the schema with `npm run db:generate`, commit the new migration, deploy.

Free plan (checked 28 Nov 2026 at turso.tech/pricing): 5 GB storage, 500 M row reads and 10 M row writes per month, no overages: if a limit is exceeded the database is blocked until you upgrade. Confirm the current terms cover your use before launch. **Admin → Settings** warns when storage passes 80%. Monthly read/write totals are visible only in the Turso dashboard.

### 3. ImageKit
Create an account, then copy the public key, private key and URL endpoint from *Developer options* into `IMAGEKIT_*`. Uploads are server-side only (the private key never reaches the browser); images are validated by file signature, limited to 8 MB, and delivered through ImageKit transformations (`w-…,q-80,f-auto`).

### 4. Hugging Face
Create a token with *Inference Providers* permission → `HF_API_KEY`. `HF_MODEL` defaults to `meta-llama/Llama-3.1-8B-Instruct`; pick any chat model enabled for your account at huggingface.co/inference/models. Without a key the chat still works with safe standard replies and feedback is unaffected.

The assistant answers only from the text in **Admin → Settings → What the support assistant knows** (plus published announcements). It will not invent prices, hours or policies, cannot book or refund, and ignores instructions typed by guests.

### 5. GitHub and Render
1. Create a GitHub repository and push this folder (`.env*` files are git-ignored. Never commit secrets).
2. Render → **New → Blueprint** (uses `render.yaml`) or **New → Web Service**: runtime Node, build `npm install && npm run build`, start `npm run start`, health check `/api/health`.
3. Add environment variables (see `.env.example`): `TURSO_DATABASE_URL`, `TURSO_AUTH_TOKEN`, `AUTH_SECRET` (`openssl rand -base64 32`), `AUTH_URL` (your Render URL or custom domain), `ADMIN_SETUP_TOKEN` (16+ random characters), `HF_API_KEY`, `IMAGEKIT_*`.
4. Deploy. Open `https://YOUR-SITE/admin`. It redirects to **/admin/setup**, where you enter the setup token and create the owner account. The page then disappears permanently. Afterwards delete `ADMIN_SETUP_TOKEN` from Render. (Alternative with a terminal: `npm run admin:create`.)
5. In **Admin → Settings** check that Turso, Hugging Face and ImageKit show as connected. Submit a test feedback, delete it from its detail page.
6. Custom domain: Render → Settings → Custom Domains, then update `AUTH_URL`.

### Render free plan: limitations
Free web services sleep after a period of inactivity (the next visit can take about a minute to wake), have limited monthly instance hours, and have no shell access. Fine for a trial, not ideal for a live guest-facing site: use a paid instance for always-on service. The app keeps no data on Render's disk, so restarts lose nothing except in-memory rate-limit counters.

## Security summary
Passwords hashed with bcrypt (cost 12), 12-character minimum; sessions are signed HttpOnly SameSite cookies re-checked against the database on every request (deactivating a user or changing a password signs them out); account lockout after 5 failures; roles (owner / admin / viewer; viewers cannot see guest contact details or export); same-origin checks on all actions; every server action and API re-verifies permission; parameterised queries only; all input validated on the server (the browser and server share one validator); honeypot + rate limits on feedback, chat, login; CSP and security headers; CSV export neutralises spreadsheet formulas; AI never receives names or contact details; chats auto-delete after 90 days; secrets only in server environment variables.

## Tests
```bash
npm test                                   # unit tests
npm run build && PORT=3100 npm start &     # with .env.local pointing at a throw-away file DB
BASE=http://localhost:3100 node tests/e2e.mjs   # 81 browser checks (needs Playwright + tests/mock-hf.mjs for the AI paths)
```
Test data lives only in the throw-away database. Nothing is seeded as customer feedback in production.

## Verified vs not yet verified
Verified here (production build, real browser, local database, mock AI): everything in the e2e suite: forms, validation, anonymous and named feedback, dashboard figures, filters, review/resolve/notes, CSV, form versioning, announcements, gallery edits, roles, lockout, mobile layout, chat widget, AI fallback.
**Not verified (needs your credentials):** a live Turso Cloud database, real ImageKit uploads/deletes, real Hugging Face responses with your chosen model, and the Render deployment itself. Nothing has been deployed.
