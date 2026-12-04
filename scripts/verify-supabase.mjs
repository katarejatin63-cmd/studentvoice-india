import fs from 'node:fs';
import crypto from 'node:crypto';
import { createClient } from '@supabase/supabase-js';

function loadEnvFile(path = '.env') {
  if (!fs.existsSync(path)) return;
  const content = fs.readFileSync(path, 'utf8');
  for (const line of content.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eqIndex = trimmed.indexOf('=');
    if (eqIndex === -1) continue;
    const key = trimmed.slice(0, eqIndex).trim();
    const val = trimmed.slice(eqIndex + 1).trim();
    if (!(key in process.env)) {
      process.env[key] = val;
    }
  }
}

loadEnvFile();

const supabaseUrl =
  process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.VITE_SUPABASE_URL;
const supabaseKey =
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
  process.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error(
    'FAIL: Missing NEXT_PUBLIC_SUPABASE_URL or NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY in .env'
  );
  process.exit(1);
}

const sb = createClient(supabaseUrl, supabaseKey, {
  auth: { persistSession: false, autoRefreshToken: false },
});

const results = [];
function record(name, passed, detail) {
  results.push({ name, passed, detail });
  console.log(`${passed ? 'PASS' : 'FAIL'} | ${name} -> ${detail}`);
}

async function run() {
  // 1. Check schema existence & anonymous raw table read restriction
  const rawRead = await sb.from('feedback_responses').select('id').limit(1);
  if (rawRead.error && rawRead.error.code === 'PGRST205') {
    record(
      'Database Schema Presence',
      false,
      'Table public.feedback_responses does not exist yet. Run supabase/schema.sql in Supabase SQL Editor first.'
    );
  } else if (rawRead.error) {
    record(
      'Anonymous Raw Read Blocked',
      true,
      `Blocked as expected (${rawRead.error.code ?? rawRead.error.message})`
    );
  } else {
    record(
      'Anonymous Raw Read Blocked',
      Array.isArray(rawRead.data) && rawRead.data.length === 0,
      `Returned ${rawRead.data?.length ?? 0} rows`
    );
  }

  // 2. Check anonymous admin_users read & self-promotion block
  const adminRead = await sb.from('admin_users').select('user_id').limit(1);
  const adminInsert = await sb
    .from('admin_users')
    .insert({ user_id: crypto.randomUUID(), role: 'super_admin' });
  record(
    'Admin Table Protected From Anon',
    Boolean(adminInsert.error) && (Boolean(adminRead.error) || adminRead.data?.length === 0),
    `insertError=${adminInsert.error?.message ?? 'NONE'}`
  );

  // 3. Invalid feedback rejection
  const invalidEmpty = await sb.rpc('submit_feedback', { p_answers: {} });
  const invalidKey = await sb.rpc('submit_feedback', {
    p_answers: { bogus_question: 3 },
  });
  const invalidScale = await sb.rpc('submit_feedback', {
    p_answers: { fe_1: 99 },
  });
  record(
    'Invalid Feedback Rejected',
    Boolean(invalidEmpty.error) && Boolean(invalidKey.error) && Boolean(invalidScale.error),
    `empty=${invalidEmpty.error?.message}; unknownKey=${invalidKey.error?.message}; badScale=${invalidScale.error?.message}`
  );

  // 4. Anonymous valid submission + duplicate token idempotency
  const token = crypto.randomUUID();
  const validSub = await sb.rpc('submit_feedback', {
    p_state: 'Maharashtra',
    p_education_level: 'undergraduate',
    p_school_type: 'government',
    p_preferred_language: 'en',
    p_answers: { fe_1: 4, lf_1: 4 },
    p_optional_comment: null,
    p_submission_token: token,
  });
  const dupSub = await sb.rpc('submit_feedback', {
    p_state: 'Maharashtra',
    p_education_level: 'undergraduate',
    p_school_type: 'government',
    p_preferred_language: 'en',
    p_answers: { fe_1: 4, lf_1: 4 },
    p_optional_comment: null,
    p_submission_token: token,
  });
  record(
    'Anonymous Valid Submission & Idempotency',
    !validSub.error && !dupSub.error && dupSub.data?.duplicate === true,
    validSub.error
      ? validSub.error.message
      : `inserted=${JSON.stringify(validSub.data)}, duplicateCheck=${JSON.stringify(dupSub.data)}`
  );

  // 5. Public aggregated insights & stories RPCs
  const insights = await sb.rpc('get_public_insights');
  const stories = await sb.rpc('get_approved_stories');
  record(
    'Public Insights & Stories RPCs',
    !insights.error && !stories.error,
    insights.error
      ? insights.error.message
      : `total_responses=${insights.data?.total_responses}, stories=${stories.data?.length ?? 0}`
  );

  // 6. Wrong admin credentials rejected
  const badLogin = await sb.auth.signInWithPassword({
    email: 'nonexistent-admin@example.invalid',
    password: 'wrong-password-123',
  });
  record(
    'Incorrect Admin Login Rejected',
    Boolean(badLogin.error),
    badLogin.error?.message ?? 'Unexpectedly succeeded'
  );

  // 7. Optional Non-Admin User Test
  const nonAdminEmail = process.env.TEST_NON_ADMIN_EMAIL;
  const nonAdminPassword = process.env.TEST_NON_ADMIN_PASSWORD;
  if (nonAdminEmail && nonAdminPassword) {
    const loginRes = await sb.auth.signInWithPassword({
      email: nonAdminEmail,
      password: nonAdminPassword,
    });
    if (loginRes.error) {
      record('Non-Admin Access Rejected', false, `Login failed: ${loginRes.error.message}`);
    } else {
      const isAdminRes = await sb.rpc('is_admin');
      const dashRes = await sb.rpc('get_admin_dashboard_summary');
      const rawRes = await sb.from('feedback_responses').select('id').limit(1);
      await sb.auth.signOut();
      record(
        'Non-Admin Access Rejected',
        isAdminRes.data === false &&
          Boolean(dashRes.error) &&
          (Boolean(rawRes.error) || rawRes.data?.length === 0),
        `is_admin=${isAdminRes.data}, dashError=${dashRes.error?.message}`
      );
    }
  } else {
    console.log('SKIP | Non-Admin Access Rejected -> Set TEST_NON_ADMIN_EMAIL & TEST_NON_ADMIN_PASSWORD to test.');
  }

  // 8. Optional Authorized Admin Login, Dashboard Analytics & Logout Test
  const adminEmail = process.env.TEST_ADMIN_EMAIL;
  const adminPassword = process.env.TEST_ADMIN_PASSWORD;
  if (adminEmail && adminPassword) {
    const loginRes = await sb.auth.signInWithPassword({
      email: adminEmail,
      password: adminPassword,
    });
    if (loginRes.error) {
      record('Authorized Admin Login & Analytics', false, loginRes.error.message);
    } else {
      const isAdminRes = await sb.rpc('is_admin');
      const dashRes = await sb.rpc('get_admin_dashboard_summary');
      await sb.auth.signOut();
      const postLogoutSession = await sb.auth.getSession();
      record(
        'Authorized Admin Login, Analytics & Logout',
        isAdminRes.data === true &&
          !dashRes.error &&
          postLogoutSession.data.session === null,
        dashRes.error
          ? dashRes.error.message
          : `is_admin=${isAdminRes.data}, total_responses=${dashRes.data?.total_responses}, signedOut=true`
      );
    }
  } else {
    console.log('SKIP | Authorized Admin Login & Analytics -> Set TEST_ADMIN_EMAIL & TEST_ADMIN_PASSWORD to test.');
  }

  const failed = results.filter((r) => !r.passed).length;
  if (failed > 0) {
    process.exitCode = 1;
  }
}

run().catch((err) => {
  console.error('Verification error:', err);
  process.exit(1);
});
