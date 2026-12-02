# Free deployment guide — Omotola Weds Akinsola E-invite

Cost target: **$0** on Vercel Hobby + Supabase Free for ~150 guests.

## What you need

| Item | Purpose |
|------|---------|
| GitHub account | Host the repo for Vercel |
| Supabase account | Postgres, Auth, Storage |
| Vercel account | Host the Next.js app |
| Couple admin email + password | Login for `/admin` |
| Wedding details | Date, venue, dress code (edit seed SQL or row in `events`) |

## 1. Create Supabase project

1. Go to [https://supabase.com](https://supabase.com) → New project.
2. Open **SQL Editor** → paste and run [`supabase/migrations/001_init.sql`](supabase/migrations/001_init.sql).
3. Also run [`supabase/migrations/002_fix_permissions.sql`](supabase/migrations/002_fix_permissions.sql) (fixes `permission denied for table events` when adding guests).
4. **Authentication → Users** → Add user (email + password) for the couple admin.
5. **Authentication → URL configuration**
   - Site URL: your Vercel URL (after first deploy) or `http://localhost:3000`
   - Redirect URLs: include `http://localhost:3000/**` and `https://YOUR_PROJECT.vercel.app/**`
6. **Project Settings → API** — copy:
   - Project URL
   - `anon` `public` key
   - `service_role` key (server only — never expose in client code)

## 2. Local env

```bash
cp .env.example .env.local
```

Fill:

```
NEXT_PUBLIC_SUPABASE_URL=...
NEXT_PUBLIC_SUPABASE_ANON_KEY=...
SUPABASE_SERVICE_ROLE_KEY=...
NEXT_PUBLIC_APP_URL=http://localhost:3000
SCANNER_PIN=2468
```

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) → **Couple admin** → sign in → add a test guest.

## 3. Push to GitHub

```bash
git init
git add .
git commit -m "Initial e-invite MVP for Omotola Weds Akinsola"
# create a GitHub repo, then:
git remote add origin https://github.com/YOUR_USER/e-invite.git
git push -u origin main
```

## 4. Deploy on Vercel (free)

1. [https://vercel.com](https://vercel.com) → **Add New Project** → Import the GitHub repo.
2. Framework: Next.js (auto-detected).
3. **Environment Variables** (Production + Preview):

| Name | Value |
|------|--------|
| `NEXT_PUBLIC_SUPABASE_URL` | from Supabase |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | from Supabase |
| `SUPABASE_SERVICE_ROLE_KEY` | from Supabase |
| `NEXT_PUBLIC_APP_URL` | leave blank for first deploy, then set |
| `SCANNER_PIN` | e.g. `2468` |

4. **Framework Preset must be Next.js** (not Other / Vite / static).
   - Build Command: `npm run build`
   - Output Directory: **leave empty** (do not set `public` — that causes `STATIC_BUILD_NO_OUT_DIR`)
   - Install Command: `npm install`
5. Deploy.
6. Copy the production URL (`https://….vercel.app`).
7. Set `NEXT_PUBLIC_APP_URL` to that URL → **Redeploy** (so QR payloads use the final domain).
8. Update Supabase Auth Site URL + redirect URLs to the Vercel domain.

### Fix: `STATIC_BUILD_NO_OUT_DIR` / missing `public`

Vercel was set to a static output dir. In the project → **Settings → General / Build & Development**:

1. Framework Preset → **Next.js**
2. Clear **Output Directory** (blank)
3. Redeploy

Repo includes `vercel.json` with `"framework": "nextjs"` so new imports pick this up after you push.

## 5. Go-live checks

- [ ] Admin login works at `/admin`
- [ ] Create guest → **Copy link** / **WhatsApp** opens with invite text
- [ ] Open invite → **Accept** RSVP → QR appears
- [ ] **Download QR image** and **Print card** work
- [ ] `/scan` unlocks with PIN → camera or door code check-in succeeds once
- [ ] Second scan shows **Already checked in**
- [ ] Admin stats update (Accepted / Checked in / Remaining)

## Couple day-of runbook

1. Add all guests in `/admin` (name + WhatsApp phone when possible).
2. Share each invite via **WhatsApp** or **Copy link**.
3. For elders without phones: open invite → Print card, or download QR PNG and print sheets.
4. At the door: open `/scan` on staff phone (HTTPS required for camera) → enter PIN → Start camera.
5. Fallback: type the 6-character **door code** from the invite/print card.
6. Watch live counts on `/admin`.

## Notes

- Prefer WhatsApp link sharing over bulk email (Supabase free Auth email limits).
- Custom domain is optional; free `*.vercel.app` is enough for the wedding.
- Never commit `.env.local` or the service role key.
