# StudentVoice India

> **"Every Student Has a Voice. Every Voice Deserves to Be Heard."**

StudentVoice India is an independent, non-partisan, identity-minimizing student feedback platform across India. It allows students to anonymously share experiences regarding freedom of expression, classroom independence, learning flexibility, creativity, examination pressure, teacher-student relationships, and school participation—available in **English** and **Hindi**.

> **Disclaimer:** StudentVoice India is an independent student feedback initiative and is **not** an official government survey. Public insights reflect voluntary participants and are not a scientifically representative national poll.

---

## Architecture & Tech Stack

- **Frontend**: React 19, TypeScript, Vite, Tailwind CSS v4, Lucide Icons, Recharts, React Router
- **Backend & Database**: Supabase (PostgreSQL, Row Level Security, Supabase Auth, `SECURITY DEFINER` RPCs, optional Deno Edge Function)
- **Privacy by Design**:
  - Zero personal identifiers collected (no name, phone, email, school name, exact address, DOB, or GPS tracking).
  - Public `anon` clients have **no direct `SELECT` access** to `feedback_responses`.
  - Public insights (`get_public_insights`) enforce a **k-anonymity threshold (`n >= 5`)** before displaying any state-level counts and never rank or grade states.
  - Written reflections stay `pending` in a private moderation queue until explicitly approved by an authorized administrator.
  - Clearly labelled **Demo Mode** activates automatically when Supabase credentials are not set, ensuring demo preview data is never presented as real survey statistics.

---

## Required Credentials & Environment Setup

Copy `.env.example` to `.env`:

```bash
cp .env.example .env
```

Fill in the public Supabase credentials in `.env`:

| Variable | Required? | Where to Find It | Purpose |
| :--- | :--- | :--- | :--- |
| `NEXT_PUBLIC_SUPABASE_URL` | Required for live DB | Supabase Dashboard → **Project Settings → API → Project URL** | Connects frontend to your Supabase project |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Required for live DB | Supabase Dashboard → **Project Settings → API → Publishable / `anon` key** | Safe browser key protected by PostgreSQL RLS |
| `VITE_SUBMIT_EDGE_FUNCTION_URL` | Optional | Deployed Edge Function URL (`https://<ref>.supabase.co/functions/v1/submit-feedback`) | Enables server-side IP-hashed rate limiting |

For complete SQL setup, RLS details, and administrator configuration, see [`BACKEND_SETUP.md`](BACKEND_SETUP.md).

**Security Rule:** NEVER put your Supabase `service_role` key in `.env` (`VITE_*`) or any frontend code.

---

## Installation & Local Development

1. **Install dependencies**:
   ```bash
   npm install
   ```
2. **Start development server**:
   ```bash
   npm run dev
   ```
   If `.env` does not contain `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`, the app launches in **Demo Mode** with an explicit banner and browser-local storage so you can test every flow without fabricating database operations.
3. **Type-check and build for production**:
   ```bash
   npm run build
   ```

---

## Supabase Database Setup

1. Create a free project at [supabase.com](https://supabase.com).
2. Open **SQL Editor** in your Supabase Dashboard.
3. Paste and run the entire contents of [`supabase/schema.sql`](supabase/schema.sql).
   - Creates `public.feedback_responses` and `public.admin_users`.
   - Enables strict Row Level Security (RLS) and sanitization triggers.
   - Creates `submit_feedback`, `get_public_insights`, `get_approved_stories`, and `get_admin_dashboard_summary` RPCs.
4. **Create your first Administrator**:
   - Go to **Authentication → Users → Add User** in Supabase Dashboard and create an admin email/password account.
   - Copy the new user's UUID and run in **SQL Editor**:
     ```sql
     INSERT INTO public.admin_users (user_id, email, role)
     VALUES ('PASTE-USER-UUID-HERE', 'admin@yourdomain.org', 'super_admin');
     ```

### Optional: Deploy Server-Side Rate-Limiting Edge Function

If you want IP-hashed rate limiting at the edge (in addition to client cooldown and honeypot checks):

```bash
supabase login
supabase link --project-ref YOUR_PROJECT_REF
supabase secrets set RATE_LIMIT_SALT="$(openssl rand -hex 32)"
supabase functions deploy submit-feedback --no-verify-jwt
```

Then set `VITE_SUBMIT_EDGE_FUNCTION_URL` in `.env` to `https://YOUR_PROJECT_REF.supabase.co/functions/v1/submit-feedback`.

---

## Deployment Instructions (Free-Tier Friendly)

### Option A: Vercel
1. Push this repository to GitHub/GitLab.
2. Import the project in [Vercel](https://vercel.com).
3. Framework preset: **Vite** (`npm run build`, output directory `dist`).
4. Add environment variables `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in Vercel Project Settings.
5. Add a `vercel.json` rewrite if needed for SPA routing (`"rewrites": [{ "source": "/(.*)", "destination": "/index.html" }]`).

### Option B: Netlify / Cloudflare Pages
1. Build command: `npm run build`
2. Publish directory: `dist`
3. Configure SPA fallback to `index.html` (`/* /index.html 200` in `_redirects` for Netlify).
4. Add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in Environment Variables.
"# studentvoice-india" 
