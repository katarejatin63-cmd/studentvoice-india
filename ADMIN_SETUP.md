# Administrator Setup & Security Guide — StudentVoice India

StudentVoice India uses **Supabase Authentication** (email + password) paired with an explicit PostgreSQL allow-list table (`public.admin_users`) and Row Level Security.

There is **no public administrator registration page**, and no authenticated user can promote themselves to an administrator.

---

## 1. Create the First Administrator Account

1. Open your Supabase Dashboard → **Authentication** → **Users**.
2. Click **Add user** → **Create new user**.
3. Enter the administrator's email and a strong password, and ensure **Auto Confirm User** is checked.
4. Click **Create user** and copy the new user's **User UID** (`uuid`).

---

## 2. Authorize the User in PostgreSQL

1. Open Supabase Dashboard → **SQL Editor** → **New query**.
2. Run the following SQL (replacing the UUID and email with your admin user's details):

```sql
INSERT INTO public.admin_users (user_id, email, role)
VALUES ('PASTE-USER-UUID-HERE', 'admin@example.org', 'super_admin');
```

3. Verify the row was inserted:

```sql
SELECT user_id, email, role, created_at FROM public.admin_users;
```

---

## 3. How Authorization Is Enforced

- **Frontend (`src/pages/AdminPage.tsx` & `src/services/feedbackService.ts`)**:
  - Signs in using `supabase.auth.signInWithPassword({ email, password })`.
  - Calls `supabase.rpc('is_admin')`. If `false`, access is denied and no admin queries are executed.
  - Subscribes to `supabase.auth.onAuthStateChange` so signing out clears all admin state immediately.
- **PostgreSQL / RLS (`supabase/schema.sql`)**:
  - `public.is_admin()` verifies `EXISTS (SELECT 1 FROM public.admin_users WHERE user_id = auth.uid())`.
  - `SELECT`, `UPDATE`, and `DELETE` policies on `public.feedback_responses` require `public.is_admin()`.
  - `public.get_admin_dashboard_summary()` throws `Unauthorized: administrator privileges required.` if `public.is_admin()` is `false`.
  - `public.admin_users` has zero `INSERT`/`UPDATE`/`DELETE` policies for `anon` or `authenticated`, preventing self-promotion.

---

## 4. Logging In & Moderating Submissions

1. Visit `/admin` in the running application.
2. Sign in with the email and password created in Step 1.
3. On the dashboard you can:
   - View live totals, daily/monthly submission trends, state counts, education breakdowns, and survey scale averages.
   - Review `Pending` written reflections (with automatic PII warnings for emails, phone numbers, or URLs).
   - **Approve** safe reflections to appear on `/stories`, **Reject** inappropriate/identifying entries, or **Delete** stored records permanently.
   - Export **Anonymized CSV** reports (with or without comments, protected against spreadsheet formula injection).
   - Click **Sign Out** to end the authenticated session.

---

## 5. Revoking Administrator Access

To revoke an administrator's access at any time, run in SQL Editor:

```sql
DELETE FROM public.admin_users WHERE user_id = 'USER-UUID-TO-REVOKE';
```
