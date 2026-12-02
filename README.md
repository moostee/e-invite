# Omotola Weds Akinsola — E-invite MVP

Free-tier wedding e-invite with:

1. **Beautiful invite** — branded guest page + RSVP  
2. **WhatsApp + print** — deep-link share, copy link, downloadable QR PNG, print card  
3. **Reliable door flow** — mobile web scanner, loud allow/deny, manual door code  

Stack: **Next.js 14** (Vercel) + **Supabase** (Postgres, Auth, Storage).

## Quick start

```bash
cp .env.example .env.local
# fill Supabase keys — see DEPLOY.md
npm install
npm run dev
```

| Route | Purpose |
|-------|---------|
| `/` | Landing |
| `/admin` | Guest CRUD, stats, WhatsApp / copy / QR |
| `/admin/login` | Couple admin Auth |
| `/i/[token]` | Guest invite + RSVP + QR |
| `/scan` | Door scanner (PIN or admin session) |

## Database

Run [`supabase/migrations/001_init.sql`](supabase/migrations/001_init.sql) in the Supabase SQL Editor.

## Deploy

Full free-tier steps, env checklist, and wedding-day runbook: **[DEPLOY.md](DEPLOY.md)**.
