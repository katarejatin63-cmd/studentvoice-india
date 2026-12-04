# Database Setup — StudentVoice India (PostgreSQL / Supabase)

This document explains the PostgreSQL schema, validation triggers, Row Level Security (RLS) policies, and server-side aggregation functions used by **StudentVoice India**.

---

## 1. Where the SQL Lives

- Full standalone setup script: [`supabase/schema.sql`](supabase/schema.sql)
- Supabase CLI migration copy: [`supabase/migrations/001_initial_schema.sql`](supabase/migrations/001_initial_schema.sql)

---

## 2. How to Apply the Database Setup

1. Open your Supabase Dashboard → **SQL Editor** → **New query**.
2. Copy the full contents of [`supabase/schema.sql`](supabase/schema.sql) and paste it into the editor.
3. Click **Run** (or press `Ctrl+Enter`).
4. Verify in **Database → Tables** that:
   - `public.feedback_responses` exists with **RLS Enabled**
   - `public.admin_users` exists with **RLS Enabled**
   - `public.submission_rate_limits` exists with **RLS Enabled**

---

## 3. Tables & Constraints

### `public.feedback_responses`
Matches the actual survey form fields without collecting any personal identifiers:

| Column | Type | Constraints / Purpose |
| :--- | :--- | :--- |
| `id` | `uuid` | Primary key (`gen_random_uuid()`) |
| `created_at` | `timestamptz` | Submission timestamp (`now()`) |
| `submission_token` | `uuid` | Optional idempotency token with unique partial index to prevent duplicate submissions |
| `state` | `text` | Validated against the 36 official Indian States/UTs + `'prefer_not_to_say'` |
| `education_level` | `text` | Validated enum (`middle_school`, `secondary`, `higher_secondary`, `undergraduate`, `postgraduate`, `diploma_vocational`, `prefer_not_to_say`) |
| `school_type` | `text` | Validated enum (`government`, `private_aided`, `private_unaided`, `central_govt`, `open_distance`, `other`, `prefer_not_to_say`) |
| `preferred_language` | `text` | `'en'` or `'hi'` |
| `answers` | `jsonb` | Validated key-by-key against all 14 survey questions (`fe_1`, `fe_2`, `ci_1`, `ci_2`, `lf_1`, `lf_2`, `cr_1`, `cr_2`, `ep_1`, `ep_2`, `ts_1`, `ts_2`, `pd_1`, `pd_2`) |
| `optional_comment` | `text` | Max 1500 chars; HTML tags and control characters stripped on insert |
| `moderation_status` | `text` | `'pending'`, `'approved'`, or `'rejected'` (always forced to `'pending'` on insert) |

### `public.admin_users`
| Column | Type | Constraints / Purpose |
| :--- | :--- | :--- |
| `user_id` | `uuid` | Primary key referencing `auth.users(id) ON DELETE CASCADE` |
| `email` | `text` | Optional admin reference email |
| `role` | `text` | `'moderator'` or `'super_admin'` |
| `created_at` | `timestamptz` | Creation timestamp |

---

## 4. Row Level Security (RLS) & Server-Side Functions

1. **Anonymous Submission Only**:
   - `anon` and `authenticated` roles can insert validated pending submissions via `submit_feedback(...)` RPC or `INSERT` policy (`moderation_status = 'pending'`).
   - `anon` and non-admin `authenticated` users have **no `SELECT`, `UPDATE`, or `DELETE` access** to `feedback_responses`.
2. **Self-Promotion Prevention**:
   - `admin_users` has **zero `INSERT`, `UPDATE`, or `DELETE` policies**. Authenticated users can only `SELECT` their own `user_id`.
3. **Privacy-Preserving Public RPCs (`SECURITY DEFINER`)**:
   - `get_public_insights()`: Returns only aggregated counts and distributions, enforcing `COUNT(*) >= 5` on state, education, and school-type breakdowns.
   - `get_approved_stories(...)`: Returns only `moderation_status = 'approved'` stories and hides `state` when that state has fewer than 5 total submissions.
4. **Admin-Only RPC**:
   - `get_admin_dashboard_summary()`: Enforces `public.is_admin()` inside PostgreSQL and returns total/pending/approved/rejected counts, 30-day daily counts, 12-month monthly counts, state counts, education breakdowns, and server-computed `question_stats`.
