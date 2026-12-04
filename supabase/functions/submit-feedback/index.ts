// Optional Supabase Edge Function for server-side validation & IP-hashed rate limiting.
// Deploy with: supabase functions deploy submit-feedback
// Never stores raw IP addresses; uses an ephemeral SHA-256 hash with a daily salt.

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

const MAX_SUBMISSIONS_PER_WINDOW = 5;
const WINDOW_MINUTES = 15;

async function hashClientKey(rawIp: string, dayKey: string, salt: string): Promise<string> {
  const data = new TextEncoder().encode(`${rawIp}:${dayKey}:${salt}`);
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map((b) => b.toString(16).padStart(2, '0')).join('');
}

function sanitizeText(input: unknown, maxLen: number): string | null {
  if (typeof input !== 'string') return null;
  const cleaned = input
    .replace(/<[^>]*>/g, '')
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .trim();
  if (!cleaned) return null;
  return cleaned.slice(0, maxLen);
}

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  if (req.method !== 'POST') {
    return new Response(JSON.stringify({ error: 'Method not allowed' }), {
      status: 405,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL');
    const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
    const rateLimitSalt = Deno.env.get('RATE_LIMIT_SALT') ?? 'studentvoice-ephemeral-salt';

    if (!supabaseUrl || !serviceRoleKey) {
      return new Response(JSON.stringify({ error: 'Server configuration missing' }), {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const body = await req.json();

    // Honeypot anti-spam check
    if (typeof body.website === 'string' && body.website.trim().length > 0) {
      return new Response(JSON.stringify({ error: 'Invalid submission' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const supabaseAdmin = createClient(supabaseUrl, serviceRoleKey);

    // Ephemeral rate-limiting key (never persisted in feedback_responses)
    const forwardedFor = req.headers.get('x-forwarded-for') ?? 'unknown';
    const clientIp = forwardedFor.split(',')[0].trim();
    const dayKey = new Date().toISOString().slice(0, 10);
    const bucketKey = await hashClientKey(clientIp, dayKey, rateLimitSalt);

    const { data: existingBucket } = await supabaseAdmin
      .from('submission_rate_limits')
      .select('bucket_key, window_start, submission_count')
      .eq('bucket_key', bucketKey)
      .maybeSingle();

    const now = new Date();
    if (existingBucket) {
      const windowStart = new Date(existingBucket.window_start);
      const elapsedMinutes = (now.getTime() - windowStart.getTime()) / 60000;

      if (elapsedMinutes < WINDOW_MINUTES) {
        if (existingBucket.submission_count >= MAX_SUBMISSIONS_PER_WINDOW) {
          return new Response(
            JSON.stringify({ error: 'Too many submissions. Please wait a few minutes.' }),
            {
              status: 429,
              headers: { ...corsHeaders, 'Content-Type': 'application/json' },
            }
          );
        }
        await supabaseAdmin
          .from('submission_rate_limits')
          .update({ submission_count: existingBucket.submission_count + 1 })
          .eq('bucket_key', bucketKey);
      } else {
        await supabaseAdmin
          .from('submission_rate_limits')
          .update({ window_start: now.toISOString(), submission_count: 1 })
          .eq('bucket_key', bucketKey);
      }
    } else {
      await supabaseAdmin.from('submission_rate_limits').insert({
        bucket_key: bucketKey,
        window_start: now.toISOString(),
        submission_count: 1,
      });
    }

    const preferredLanguage = body.preferred_language === 'hi' ? 'hi' : 'en';
    const answers =
      body.answers && typeof body.answers === 'object' && !Array.isArray(body.answers)
        ? body.answers
        : {};
    const optionalComment = sanitizeText(body.optional_comment, 1500);

    if (Object.keys(answers).length === 0 && !optionalComment) {
      return new Response(
        JSON.stringify({ error: 'Please answer at least one question or share a comment.' }),
        {
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      );
    }

    const { error: insertError } = await supabaseAdmin.from('feedback_responses').insert({
      submission_token:
        typeof body.submission_token === 'string' && body.submission_token.trim()
          ? body.submission_token.trim()
          : null,
      state: typeof body.state === 'string' && body.state.trim() ? body.state.trim() : null,
      education_level:
        typeof body.education_level === 'string' && body.education_level.trim()
          ? body.education_level.trim()
          : null,
      school_type:
        typeof body.school_type === 'string' && body.school_type.trim()
          ? body.school_type.trim()
          : null,
      preferred_language: preferredLanguage,
      answers,
      optional_comment: optionalComment,
      moderation_status: 'pending',
    });

    if (insertError) {
      return new Response(JSON.stringify({ error: insertError.message }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    return new Response(JSON.stringify({ success: true }), {
      status: 201,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch {
    return new Response(JSON.stringify({ error: 'Unable to process feedback submission.' }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
