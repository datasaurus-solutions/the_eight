# THE EI8HT — Next.js + Supabase

Event registration site with gated promo video and an admin dashboard.

## What it does

**User side (`/`)**
- Same look as the original landing page
- Register with first name, last name, email, phone, password + consent
- Data is saved in Supabase (password stored hashed only)
- After registration, the same card switches to a login form
- Login with email/password unlocks the promo video (session cookie)
- Guests see the video frame locked (“Log in to unlock”) — not playable
- If admin deleted the video (or none uploaded): “Video coming soon”

**Admin side (`/admin`)**
- Login with email/password from `.env.local`
- View all registrations (passwords never shown)
- Add / replace / delete the single promo video (HD, max 100MB, Supabase Storage)

---

## 1. Create a free Supabase project

1. Go to [https://supabase.com](https://supabase.com) → New project
2. Open **SQL Editor** → New query
3. Paste and run everything in `supabase/schema.sql`
4. Open **Project Settings → API** and copy:
   - Project URL
   - `anon` `public` key
   - `service_role` key (keep secret)

---

## 2. Local environment

```bash
cp .env.example .env.local
```

Edit `.env.local` and fill in Supabase + admin values:

```env
NEXT_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...
SUPABASE_SERVICE_ROLE_KEY=eyJ...
ADMIN_EMAIL=admin@example.com
ADMIN_PASSWORD=your-strong-password
ADMIN_SESSION_SECRET=any-long-random-string-at-least-32-chars
NEXT_PUBLIC_EVENT_DATE=2027-03-20T18:00:00
NEXT_PUBLIC_VENUE=Venue name, City
NEXT_PUBLIC_SITE_URL=https://www.theei8ht.org
RESEND_API_KEY=re_xxxxxxxx
MAIL_FROM=THE EI8HT <info@theei8ht.org>
```

Welcome emails use [Resend](https://resend.com) (Microsoft 365 SMTP AUTH is often disabled on GoDaddy tenants). Verify `theei8ht.org` in Resend Domains, then send as `info@theei8ht.org`.

---

## 3. Install & run locally

```bash
npm install
npm run dev
```

Open:
- Site: [http://localhost:3000](http://localhost:3000)
- Admin: [http://localhost:3000/admin](http://localhost:3000/admin)

### Quick local test checklist

1. Open `/` — you should see the register form and locked / coming-soon video
2. Submit the form (with password) — login form appears in the same place
3. Log in with email/password — welcome card appears; video unlocks
4. Log in at `/admin` — registration appears (no password column)
5. Upload an HD MP4 (max 100MB) in Admin → Promo video
6. Back on `/` (while logged in) — video plays with controls
7. Open a private/incognito window — form shows again; video is locked
8. Admin → Delete video — public page shows “Video coming soon”

---

## 4. Production deploy (GitHub + Vercel)

### Before you push
- Never commit `.env.local` (secrets). Only `.env.example` is safe to commit.
- In Supabase SQL Editor, run `supabase/schema.sql` (or at least `migration_add_password_hash.sql` if the DB already exists).

### Push to GitHub
This repo remote is already set. After the first commit on `main`, Vercel can import it.

### Vercel setup
1. Go to [vercel.com/new](https://vercel.com/new) → Import the GitHub repo
2. Framework preset: **Next.js** (auto-detected)
3. Add these **Environment Variables** for Production (and Preview if you want):

| Name | Notes |
|------|--------|
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase Project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase anon/public key |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase service_role key (secret) |
| `ADMIN_EMAIL` | Admin dashboard login email |
| `ADMIN_PASSWORD` | Strong admin password |
| `ADMIN_SESSION_SECRET` | Long random string (≥32 chars) |
| `NEXT_PUBLIC_EVENT_DATE` | Optional fallback if DB settings empty |
| `NEXT_PUBLIC_VENUE` | Optional fallback venue |

4. Deploy. Open the site URL and `/admin` to verify.
5. Optional: add a custom domain under **Project → Settings → Domains**.

Cookies use `Secure` in production automatically. Video uploads go straight to Supabase Storage (not through Vercel’s body size limit).

---

## Scripts

| Command        | Description              |
|----------------|--------------------------|
| `npm run dev`  | Local development server |
| `npm run build`| Production build         |
| `npm start`    | Run production build     |
| `npm run lint` | ESLint                   |

---

## Project notes

- Registration session is an HTTP-only cookie (`ei8ht_registered`) for 1 year
- Admin session is a signed JWT cookie (`ei8ht_admin`) for 7 days
- Passwords are hashed (scrypt) and never returned to admin UI or clients
- Promo video uploads go **directly to Supabase Storage** (HD, max 100MB)
