# Backend Setup & Verification — StudentVoice India

This guide summarizes the full backend configuration, environment variables, setup docs, and automated verification checks.

- Database schema & RLS details: [`DATABASE_SETUP.md`](DATABASE_SETUP.md)
- Administrator auth & role setup: [`ADMIN_SETUP.md`](ADMIN_SETUP.md)
- Main SQL script: [`supabase/schema.sql`](supabase/schema.sql)

---

## 1. Environment Variables

Create `.env` in the project root (see [`.env.example`](.env.example)):

```env
NEXT_PUBLIC_SUPABASE_URL=https://jqobghntjnquwnswospu.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_your_key_here
```

- `vite.config.ts` sets `envPrefix: ['VITE_', 'NEXT_PUBLIC_']` so Vite exposes these variables safely via `import.meta.env`.
- `src/lib/supabase.ts` initializes the reusable `supabase` client from those environment variables without hardcoding credentials.
- **Never** add a `service_role` or `sb_secret_*` key to `.env` or frontend code.

---

## 2. Step-by-Step Setup

1. **Apply PostgreSQL Schema & RLS**:
   - Run [`supabase/schema.sql`](supabase/schema.sql) in Supabase Dashboard → **SQL Editor**.
2. **Create & Authorize First Admin**:
   - Follow [`ADMIN_SETUP.md`](ADMIN_SETUP.md) to create an email/password user in Supabase Auth and insert their UUID into `public.admin_users`.
3. **Install Dependencies & Build**:
   ```bash
   npm install
   npm run build
   ```
4. **Run Local App**:
   ```bash
   npm run dev
   ```

---

## 3. Automated Backend & Security Verification

Run the verification script after applying [`supabase/schema.sql`](supabase/schema.sql):

```bash
npm run verify:backend
```

To also test authenticated non-admin rejection and authorized admin login/analytics/logout in the same script, pass temporary test credentials via environment variables (never commit credentials):

```powershell
$env:TEST_ADMIN_EMAIL="admin@example.org"
$env:TEST_ADMIN_PASSWORD="your-admin-password"
# Optional non-admin user to verify access rejection:
$env:TEST_NON_ADMIN_EMAIL="student@example.org"
$env:TEST_NON_ADMIN_PASSWORD="your-user-password"
npm run verify:backend
```

### What `verify:backend` Tests
1. Rejects invalid/empty/malformed survey payloads (`empty_submission`, unknown question keys, out-of-range scales, invalid state).
2. Submits an anonymous feedback response via `submit_feedback` RPC and confirms idempotency with `submission_token`.
3. Confirms `anon` cannot directly `SELECT` raw `feedback_responses` or read/modify `admin_users`.
4. Verifies `get_public_insights()` and `get_approved_stories()` return aggregated/approved data only.
5. Verifies incorrect admin credentials are rejected by Supabase Auth.
6. When test credentials are supplied: verifies non-admin rejection on `get_admin_dashboard_summary()`, authorized admin login, real dashboard analytics, and sign out.

---

## 4. Production Deployment

1. Run `npm run build` (outputs to `dist/`).
2. Deploy `dist/` to Vercel (`vercel.json` included), Netlify (`public/_redirects` included), or Cloudflare Pages.
3. Configure `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` in the hosting provider's Environment Variables.
