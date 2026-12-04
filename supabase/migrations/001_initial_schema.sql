-- ============================================================================
-- StudentVoice India — PostgreSQL / Supabase Database Schema
-- ============================================================================
-- Privacy-first, identity-minimizing, strictly RLS-protected schema.
-- Run this entire file in the Supabase SQL Editor (Dashboard -> SQL Editor).
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- ----------------------------------------------------------------------------
-- 1. Administrator Authorization Table
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.admin_users (
  user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email text,
  role text NOT NULL DEFAULT 'moderator' CHECK (role IN ('moderator', 'super_admin')),
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.admin_users ENABLE ROW LEVEL SECURITY;

-- Least privilege: authenticated users can ONLY read their own row.
-- Zero INSERT / UPDATE / DELETE policies exist, so users can NEVER promote themselves.
DROP POLICY IF EXISTS "Users can view own admin membership" ON public.admin_users;
CREATE POLICY "Users can view own admin membership"
  ON public.admin_users
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

-- Helper function used across RLS policies and admin RPCs
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.admin_users
    WHERE user_id = auth.uid()
  );
$$;

REVOKE ALL ON FUNCTION public.is_admin() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.is_admin() TO authenticated;

-- ----------------------------------------------------------------------------
-- 2. Main Survey Responses Table (Identity-Minimizing by Design)
-- ----------------------------------------------------------------------------
-- Intentionally NO columns for name, email, phone, school_name, address, DOB, or IP.
CREATE TABLE IF NOT EXISTS public.feedback_responses (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at timestamptz NOT NULL DEFAULT now(),
  submission_token uuid NULL,
  state text NULL,
  education_level text NULL,
  school_type text NULL,
  preferred_language text NOT NULL DEFAULT 'en' CHECK (preferred_language IN ('en', 'hi')),
  answers jsonb NOT NULL DEFAULT '{}'::jsonb,
  optional_comment text NULL,
  moderation_status text NOT NULL DEFAULT 'pending' CHECK (moderation_status IN ('pending', 'approved', 'rejected')),
  CONSTRAINT answers_is_object CHECK (jsonb_typeof(answers) = 'object'),
  CONSTRAINT comment_max_length CHECK (optional_comment IS NULL OR char_length(optional_comment) <= 1500),
  CONSTRAINT valid_state_or_ut CHECK (
    state IS NULL OR state IN (
      'Andaman and Nicobar Islands',
      'Andhra Pradesh',
      'Arunachal Pradesh',
      'Assam',
      'Bihar',
      'Chandigarh',
      'Chhattisgarh',
      'Dadra and Nagar Haveli and Daman and Diu',
      'Delhi',
      'Goa',
      'Gujarat',
      'Haryana',
      'Himachal Pradesh',
      'Jammu and Kashmir',
      'Jharkhand',
      'Karnataka',
      'Kerala',
      'Ladakh',
      'Lakshadweep',
      'Madhya Pradesh',
      'Maharashtra',
      'Manipur',
      'Meghalaya',
      'Mizoram',
      'Nagaland',
      'Odisha',
      'Puducherry',
      'Punjab',
      'Rajasthan',
      'Sikkim',
      'Tamil Nadu',
      'Telangana',
      'Tripura',
      'Uttar Pradesh',
      'Uttarakhand',
      'West Bengal',
      'prefer_not_to_say'
    )
  ),
  CONSTRAINT valid_education_level CHECK (
    education_level IS NULL OR education_level IN (
      'middle_school',
      'secondary',
      'higher_secondary',
      'undergraduate',
      'postgraduate',
      'diploma_vocational',
      'prefer_not_to_say'
    )
  ),
  CONSTRAINT valid_school_type CHECK (
    school_type IS NULL OR school_type IN (
      'government',
      'private_aided',
      'private_unaided',
      'central_govt',
      'open_distance',
      'other',
      'prefer_not_to_say'
    )
  )
);

CREATE UNIQUE INDEX IF NOT EXISTS idx_feedback_submission_token
  ON public.feedback_responses (submission_token)
  WHERE submission_token IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_feedback_created_at ON public.feedback_responses (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_feedback_moderation ON public.feedback_responses (moderation_status);
CREATE INDEX IF NOT EXISTS idx_feedback_state ON public.feedback_responses (state);

-- ----------------------------------------------------------------------------
-- 3. Optional Server-Side Rate Limiting Table (Used by Edge Function)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.submission_rate_limits (
  bucket_key text PRIMARY KEY,
  window_start timestamptz NOT NULL DEFAULT now(),
  submission_count integer NOT NULL DEFAULT 1
);

ALTER TABLE public.submission_rate_limits ENABLE ROW LEVEL SECURITY;
-- Intentionally NO RLS policies: only service_role (Edge Function) may access.

-- ----------------------------------------------------------------------------
-- 4. Validation, Schema Enforcement & Sanitization Trigger on Insert
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.sanitize_feedback_before_insert()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_clean text;
  v_key_count int := 0;
  kv record;
  v_num numeric;
  v_str text;
BEGIN
  -- Always enforce initial moderation status regardless of client payload
  NEW.moderation_status := 'pending';

  -- Normalize empty strings in optional demographics
  IF NEW.state IS NOT NULL AND btrim(NEW.state) = '' THEN
    NEW.state := NULL;
  END IF;
  IF NEW.education_level IS NOT NULL AND btrim(NEW.education_level) = '' THEN
    NEW.education_level := NULL;
  END IF;
  IF NEW.school_type IS NOT NULL AND btrim(NEW.school_type) = '' THEN
    NEW.school_type := NULL;
  END IF;

  -- Validate every answer key and value against actual survey questions
  FOR kv IN SELECT key, value FROM jsonb_each(NEW.answers)
  LOOP
    v_key_count := v_key_count + 1;

    IF kv.key IN ('fe_1', 'ci_1', 'lf_1', 'cr_1', 'ep_1', 'ts_1', 'pd_1') THEN
      IF jsonb_typeof(kv.value) <> 'number' THEN
        RAISE EXCEPTION 'Invalid scale value type for question %.', kv.key;
      END IF;
      v_num := (kv.value #>> '{}')::numeric;
      IF v_num < 1 OR v_num > 5 OR v_num <> trunc(v_num) THEN
        RAISE EXCEPTION 'Scale answer for % must be an integer from 1 to 5.', kv.key;
      END IF;

    ELSIF kv.key = 'fe_2' THEN
      v_str := kv.value #>> '{}';
      IF jsonb_typeof(kv.value) <> 'string' OR v_str NOT IN ('encouraged', 'mixed', 'discouraged', 'unsure') THEN
        RAISE EXCEPTION 'Invalid choice for question fe_2.';
      END IF;

    ELSIF kv.key = 'ci_2' THEN
      v_str := kv.value #>> '{}';
      IF jsonb_typeof(kv.value) <> 'string' OR v_str NOT IN ('student_led', 'collaborative', 'teacher_directed', 'varies') THEN
        RAISE EXCEPTION 'Invalid choice for question ci_2.';
      END IF;

    ELSIF kv.key = 'lf_2' THEN
      v_str := kv.value #>> '{}';
      IF jsonb_typeof(kv.value) <> 'string' OR v_str NOT IN ('inquiry_based', 'balanced', 'memorization', 'self_paced') THEN
        RAISE EXCEPTION 'Invalid choice for question lf_2.';
      END IF;

    ELSIF kv.key = 'cr_2' THEN
      v_str := kv.value #>> '{}';
      IF jsonb_typeof(kv.value) <> 'string' OR v_str NOT IN ('frequently', 'occasionally', 'rarely', 'never') THEN
        RAISE EXCEPTION 'Invalid choice for question cr_2.';
      END IF;

    ELSIF kv.key = 'ep_2' THEN
      v_str := kv.value #>> '{}';
      IF jsonb_typeof(kv.value) <> 'string' OR v_str NOT IN ('board_competitive', 'frequent_tests', 'parental_social', 'minimal_stress') THEN
        RAISE EXCEPTION 'Invalid choice for question ep_2.';
      END IF;

    ELSIF kv.key = 'ts_2' THEN
      v_str := kv.value #>> '{}';
      IF jsonb_typeof(kv.value) <> 'string' OR v_str NOT IN ('very_approachable', 'somewhat_approachable', 'hesitant', 'prefer_peers') THEN
        RAISE EXCEPTION 'Invalid choice for question ts_2.';
      END IF;

    ELSIF kv.key = 'pd_2' THEN
      v_str := kv.value #>> '{}';
      IF jsonb_typeof(kv.value) <> 'string' OR v_str NOT IN ('active_consultation', 'feedback_occasionally', 'informed_after', 'not_involved') THEN
        RAISE EXCEPTION 'Invalid choice for question pd_2.';
      END IF;

    ELSE
      RAISE EXCEPTION 'Unknown survey question key: %.', kv.key;
    END IF;
  END LOOP;

  -- Sanitize optional written feedback: strip HTML-like brackets and control chars
  IF NEW.optional_comment IS NOT NULL THEN
    v_clean := regexp_replace(NEW.optional_comment, '<[^>]*>', '', 'g');
    v_clean := regexp_replace(v_clean, '[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]', '', 'g');
    v_clean := btrim(v_clean);
    IF char_length(v_clean) = 0 THEN
      NEW.optional_comment := NULL;
    ELSE
      NEW.optional_comment := left(v_clean, 1500);
    END IF;
  END IF;

  -- Require at least one answered question or a comment
  IF v_key_count = 0 AND NEW.optional_comment IS NULL THEN
    RAISE EXCEPTION 'Feedback submission cannot be completely empty.';
  END IF;

  -- Prevent rapid duplicate comment spam within 5 minutes
  IF NEW.optional_comment IS NOT NULL AND EXISTS (
    SELECT 1
    FROM public.feedback_responses r
    WHERE r.optional_comment = NEW.optional_comment
      AND r.created_at > now() - interval '5 minutes'
  ) THEN
    RAISE EXCEPTION 'Duplicate comment submission detected. Please wait before submitting again.';
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_sanitize_feedback_insert ON public.feedback_responses;
CREATE TRIGGER trg_sanitize_feedback_insert
  BEFORE INSERT ON public.feedback_responses
  FOR EACH ROW
  EXECUTE FUNCTION public.sanitize_feedback_before_insert();

-- ----------------------------------------------------------------------------
-- 5. Strict Row Level Security (RLS) Policies
-- ----------------------------------------------------------------------------
ALTER TABLE public.feedback_responses ENABLE ROW LEVEL SECURITY;

-- Anonymous and authenticated users may submit validated feedback (pending only)
DROP POLICY IF EXISTS "Allow validated feedback submission" ON public.feedback_responses;
CREATE POLICY "Allow validated feedback submission"
  ON public.feedback_responses
  FOR INSERT
  TO anon, authenticated
  WITH CHECK (
    moderation_status = 'pending'
    AND jsonb_typeof(answers) = 'object'
    AND (optional_comment IS NULL OR char_length(optional_comment) <= 1500)
  );

-- CRITICAL: No direct SELECT policy for anon or non-admin authenticated users!
-- Individual responses & pending stories are never readable directly via the REST API.
DROP POLICY IF EXISTS "Admins can read all feedback" ON public.feedback_responses;
CREATE POLICY "Admins can read all feedback"
  ON public.feedback_responses
  FOR SELECT
  TO authenticated
  USING (public.is_admin());

DROP POLICY IF EXISTS "Admins can moderate feedback" ON public.feedback_responses;
CREATE POLICY "Admins can moderate feedback"
  ON public.feedback_responses
  FOR UPDATE
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admins can delete feedback" ON public.feedback_responses;
CREATE POLICY "Admins can delete feedback"
  ON public.feedback_responses
  FOR DELETE
  TO authenticated
  USING (public.is_admin());

-- ----------------------------------------------------------------------------
-- 6. Privacy-Preserving Public RPC: Submit Feedback (Idempotent via token)
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.submit_feedback(
  p_state text DEFAULT NULL,
  p_education_level text DEFAULT NULL,
  p_school_type text DEFAULT NULL,
  p_preferred_language text DEFAULT 'en',
  p_answers jsonb DEFAULT '{}'::jsonb,
  p_optional_comment text DEFAULT NULL,
  p_submission_token uuid DEFAULT NULL
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- Idempotency check to prevent accidental duplicate submissions
  IF p_submission_token IS NOT NULL AND EXISTS (
    SELECT 1 FROM public.feedback_responses WHERE submission_token = p_submission_token
  ) THEN
    RETURN jsonb_build_object('success', true, 'duplicate', true);
  END IF;

  INSERT INTO public.feedback_responses (
    submission_token,
    state,
    education_level,
    school_type,
    preferred_language,
    answers,
    optional_comment,
    moderation_status
  )
  VALUES (
    p_submission_token,
    p_state,
    p_education_level,
    p_school_type,
    COALESCE(NULLIF(p_preferred_language, ''), 'en'),
    COALESCE(p_answers, '{}'::jsonb),
    p_optional_comment,
    'pending'
  );

  RETURN jsonb_build_object('success', true, 'duplicate', false);
END;
$$;

REVOKE ALL ON FUNCTION public.submit_feedback(text, text, text, text, jsonb, text, uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.submit_feedback(text, text, text, text, jsonb, text, uuid) TO anon, authenticated;

-- ----------------------------------------------------------------------------
-- 7. Privacy-Preserving Public RPC: Aggregated Insights (k-anonymity >= 5)
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.compute_question_stats()
RETURNS jsonb
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  WITH expanded AS (
    SELECT kv.key AS question_id, kv.value #>> '{}' AS val
    FROM public.feedback_responses r
    CROSS JOIN LATERAL jsonb_each(r.answers) AS kv
  ),
  grouped AS (
    SELECT
      question_id,
      val,
      count(*)::bigint AS cnt
    FROM expanded
    GROUP BY question_id, val
  ),
  per_question AS (
    SELECT
      question_id,
      sum(cnt)::bigint AS total_answered,
      jsonb_object_agg(val, cnt) AS counts
    FROM grouped
    GROUP BY question_id
  )
  SELECT COALESCE(jsonb_object_agg(
    question_id,
    jsonb_build_object('total_answered', total_answered, 'counts', counts)
  ), '{}'::jsonb)
  FROM per_question;
$$;

REVOKE ALL ON FUNCTION public.compute_question_stats() FROM PUBLIC;

CREATE OR REPLACE FUNCTION public.get_public_insights()
RETURNS jsonb
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_min_threshold constant integer := 5;
  v_total bigint;
  v_states_represented bigint;
  v_states_meeting_threshold bigint;
  v_experiences_shared bigint;
  v_below_threshold_count bigint;
  v_state_counts jsonb;
  v_education_counts jsonb;
  v_school_counts jsonb;
  v_question_stats jsonb;
BEGIN
  SELECT count(*) INTO v_total FROM public.feedback_responses;

  SELECT count(DISTINCT state)
  INTO v_states_represented
  FROM public.feedback_responses
  WHERE state IS NOT NULL AND state <> 'prefer_not_to_say';

  SELECT count(*)
  INTO v_experiences_shared
  FROM public.feedback_responses
  WHERE moderation_status = 'approved'
    AND optional_comment IS NOT NULL
    AND char_length(btrim(optional_comment)) > 0;

  -- Only expose state-level counts when a state has >= 5 responses
  WITH state_agg AS (
    SELECT state, count(*)::bigint AS cnt
    FROM public.feedback_responses
    WHERE state IS NOT NULL AND state <> 'prefer_not_to_say'
    GROUP BY state
  )
  SELECT
    COALESCE(jsonb_agg(jsonb_build_object('state', state, 'count', cnt) ORDER BY state ASC)
      FILTER (WHERE cnt >= v_min_threshold), '[]'::jsonb),
    COALESCE(count(*) FILTER (WHERE cnt >= v_min_threshold), 0),
    COALESCE(sum(cnt) FILTER (WHERE cnt < v_min_threshold), 0)
  INTO v_state_counts, v_states_meeting_threshold, v_below_threshold_count
  FROM state_agg;

  -- Strictly apply >= 5 threshold to demographic breakdowns too
  WITH edu_agg AS (
    SELECT COALESCE(education_level, 'prefer_not_to_say') AS label, count(*)::bigint AS cnt
    FROM public.feedback_responses
    GROUP BY 1
  )
  SELECT COALESCE(jsonb_agg(jsonb_build_object('label', label, 'count', cnt) ORDER BY label), '[]'::jsonb)
  INTO v_education_counts
  FROM edu_agg
  WHERE cnt >= v_min_threshold;

  WITH school_agg AS (
    SELECT COALESCE(school_type, 'prefer_not_to_say') AS label, count(*)::bigint AS cnt
    FROM public.feedback_responses
    GROUP BY 1
  )
  SELECT COALESCE(jsonb_agg(jsonb_build_object('label', label, 'count', cnt) ORDER BY label), '[]'::jsonb)
  INTO v_school_counts
  FROM school_agg
  WHERE cnt >= v_min_threshold;

  v_question_stats := public.compute_question_stats();

  RETURN jsonb_build_object(
    'total_responses', v_total,
    'states_represented', v_states_represented,
    'states_meeting_threshold', v_states_meeting_threshold,
    'experiences_shared', v_experiences_shared,
    'privacy_threshold', v_min_threshold,
    'below_threshold_count', v_below_threshold_count,
    'state_counts', v_state_counts,
    'education_counts', v_education_counts,
    'school_counts', v_school_counts,
    'question_stats', v_question_stats
  );
END;
$$;

REVOKE ALL ON FUNCTION public.get_public_insights() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_public_insights() TO anon, authenticated;

-- ----------------------------------------------------------------------------
-- 8. Privacy-Preserving Public RPC: Moderated Student Stories
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.get_approved_stories(
  p_language text DEFAULT NULL,
  p_education_level text DEFAULT NULL,
  p_limit integer DEFAULT 40,
  p_offset integer DEFAULT 0
)
RETURNS TABLE (
  id uuid,
  submitted_month text,
  state text,
  education_level text,
  school_type text,
  preferred_language text,
  optional_comment text
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  WITH eligible_states AS (
    SELECT r.state
    FROM public.feedback_responses r
    WHERE r.state IS NOT NULL AND r.state <> 'prefer_not_to_say'
    GROUP BY r.state
    HAVING count(*) >= 5
  )
  SELECT
    f.id,
    to_char(f.created_at AT TIME ZONE 'UTC', 'Mon YYYY') AS submitted_month,
    CASE
      WHEN f.state IN (SELECT es.state FROM eligible_states es) THEN f.state
      ELSE NULL
    END AS state,
    f.education_level,
    f.school_type,
    f.preferred_language,
    f.optional_comment
  FROM public.feedback_responses f
  WHERE f.moderation_status = 'approved'
    AND f.optional_comment IS NOT NULL
    AND char_length(btrim(f.optional_comment)) > 0
    AND (p_language IS NULL OR f.preferred_language = p_language)
    AND (p_education_level IS NULL OR f.education_level = p_education_level)
  ORDER BY f.created_at DESC
  LIMIT LEAST(GREATEST(p_limit, 1), 100)
  OFFSET GREATEST(p_offset, 0);
$$;

REVOKE ALL ON FUNCTION public.get_approved_stories(text, text, integer, integer) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_approved_stories(text, text, integer, integer) TO anon, authenticated;

-- ----------------------------------------------------------------------------
-- 9. Admin-Only RPC: Dashboard Analytics Summary
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.get_admin_dashboard_summary()
RETURNS jsonb
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_total bigint;
  v_pending bigint;
  v_approved bigint;
  v_rejected bigint;
  v_states bigint;
  v_daily jsonb;
  v_monthly jsonb;
  v_by_state jsonb;
  v_by_edu jsonb;
BEGIN
  IF NOT public.is_admin() THEN
    RAISE EXCEPTION 'Unauthorized: administrator privileges required.';
  END IF;

  SELECT
    count(*),
    count(*) FILTER (WHERE moderation_status = 'pending'),
    count(*) FILTER (WHERE moderation_status = 'approved'),
    count(*) FILTER (WHERE moderation_status = 'rejected'),
    count(DISTINCT state) FILTER (WHERE state IS NOT NULL AND state <> 'prefer_not_to_say')
  INTO v_total, v_pending, v_approved, v_rejected, v_states
  FROM public.feedback_responses;

  WITH days AS (
    SELECT generate_series(
      (current_date - interval '29 days')::date,
      current_date,
      interval '1 day'
    )::date AS d
  ),
  counts AS (
    SELECT (created_at AT TIME ZONE 'UTC')::date AS d, count(*)::bigint AS cnt
    FROM public.feedback_responses
    WHERE created_at >= (current_date - interval '29 days')
    GROUP BY 1
  )
  SELECT COALESCE(jsonb_agg(jsonb_build_object(
    'period', to_char(days.d, 'YYYY-MM-DD'),
    'count', COALESCE(counts.cnt, 0)
  ) ORDER BY days.d), '[]'::jsonb)
  INTO v_daily
  FROM days
  LEFT JOIN counts ON days.d = counts.d;

  WITH months AS (
    SELECT generate_series(
      date_trunc('month', current_date) - interval '11 months',
      date_trunc('month', current_date),
      interval '1 month'
    )::date AS m
  ),
  counts AS (
    SELECT date_trunc('month', created_at AT TIME ZONE 'UTC')::date AS m, count(*)::bigint AS cnt
    FROM public.feedback_responses
    WHERE created_at >= date_trunc('month', current_date) - interval '11 months'
    GROUP BY 1
  )
  SELECT COALESCE(jsonb_agg(jsonb_build_object(
    'period', to_char(months.m, 'YYYY-MM'),
    'count', COALESCE(counts.cnt, 0)
  ) ORDER BY months.m), '[]'::jsonb)
  INTO v_monthly
  FROM months
  LEFT JOIN counts ON months.m = counts.m;

  SELECT COALESCE(jsonb_agg(jsonb_build_object('state', s, 'count', c) ORDER BY c DESC, s ASC), '[]'::jsonb)
  INTO v_by_state
  FROM (
    SELECT COALESCE(state, 'prefer_not_to_say') AS s, count(*)::bigint AS c
    FROM public.feedback_responses
    GROUP BY 1
  ) t;

  SELECT COALESCE(jsonb_agg(jsonb_build_object('label', l, 'count', c) ORDER BY c DESC), '[]'::jsonb)
  INTO v_by_edu
  FROM (
    SELECT COALESCE(education_level, 'prefer_not_to_say') AS l, count(*)::bigint AS c
    FROM public.feedback_responses
    GROUP BY 1
  ) t;

  RETURN jsonb_build_object(
    'total_responses', v_total,
    'pending_count', v_pending,
    'approved_count', v_approved,
    'rejected_count', v_rejected,
    'states_represented', v_states,
    'daily_submissions', v_daily,
    'monthly_submissions', v_monthly,
    'by_state', v_by_state,
    'by_education_level', v_by_edu,
    'question_stats', public.compute_question_stats()
  );
END;
$$;

REVOKE ALL ON FUNCTION public.get_admin_dashboard_summary() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_admin_dashboard_summary() TO authenticated;

-- ============================================================================
-- HOW TO ADD YOUR FIRST ADMINISTRATOR:
-- 1. Create a user in Supabase Dashboard -> Authentication -> Users (Add User).
-- 2. Copy that user's UUID and run:
--    INSERT INTO public.admin_users (user_id, email, role)
--    VALUES ('YOUR-USER-UUID-HERE', 'admin@example.org', 'super_admin');
-- ============================================================================
