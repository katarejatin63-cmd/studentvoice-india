import {
  computeDemoAdminSummary,
  computeDemoInsights,
  computeDemoStories,
  loadDemoRecords,
  resetDemoRecords,
  saveDemoRecords,
} from '../data/demoData';
import {
  getRemainingCooldownSeconds,
  markSubmissionTimestamp,
  validateSubmissionPayload,
} from '../lib/security';
import {
  isSupabaseConfigured,
  submitEdgeFunctionUrl,
  supabase,
  supabasePublishableKey,
} from '../lib/supabase';
import type {
  AdminDashboardSummary,
  FeedbackRecord,
  FeedbackSubmissionPayload,
  ModerationStatus,
  PublicInsights,
  PublicStory,
} from '../types/survey';

export interface SubmitResult {
  success: boolean;
  isDemo: boolean;
  error?: string;
  cooldownSeconds?: number;
}

export async function submitFeedback(
  payload: FeedbackSubmissionPayload
): Promise<SubmitResult> {
  const remainingCooldown = getRemainingCooldownSeconds();
  if (remainingCooldown > 0) {
    return {
      success: false,
      isDemo: !isSupabaseConfigured,
      error: 'rate_limit',
      cooldownSeconds: remainingCooldown,
    };
  }

  const validation = validateSubmissionPayload(payload);
  if (!validation.valid || !validation.sanitized) {
    return {
      success: false,
      isDemo: !isSupabaseConfigured,
      error: validation.errorKey ?? 'validation_failed',
    };
  }

  const clean = validation.sanitized;

  if (!isSupabaseConfigured || !supabase) {
    const records = loadDemoRecords();
    const demoRecord: FeedbackRecord = {
      id: `demo-${Date.now()}`,
      created_at: new Date().toISOString(),
      state: clean.state,
      education_level: clean.education_level,
      school_type: clean.school_type,
      preferred_language: clean.preferred_language,
      answers: clean.answers,
      optional_comment: clean.optional_comment,
      moderation_status: 'pending',
    };
    saveDemoRecords([demoRecord, ...records]);
    markSubmissionTimestamp();
    return { success: true, isDemo: true };
  }

  // Prefer Edge Function if configured for server-side IP-hashed rate limiting
  if (submitEdgeFunctionUrl) {
    const response = await fetch(submitEdgeFunctionUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        apikey: supabasePublishableKey,
      },
      body: JSON.stringify({
        ...clean,
        website: payload.honeypot ?? '',
      }),
    });

    if (!response.ok) {
      const errBody = await response.json().catch(() => ({}));
      return {
        success: false,
        isDemo: false,
        error:
          response.status === 429
            ? 'rate_limit'
            : (errBody.error as string) || 'submission_failed',
      };
    }

    markSubmissionTimestamp();
    return { success: true, isDemo: false };
  }

  // Otherwise use validated PostgreSQL SECURITY DEFINER RPC
  const { error } = await supabase.rpc('submit_feedback', {
    p_state: clean.state,
    p_education_level: clean.education_level,
    p_school_type: clean.school_type,
    p_preferred_language: clean.preferred_language,
    p_answers: clean.answers,
    p_optional_comment: clean.optional_comment,
    p_submission_token: clean.submission_token ?? null,
  });

  if (error) {
    return {
      success: false,
      isDemo: false,
      error: error.message || 'submission_failed',
    };
  }

  markSubmissionTimestamp();
  return { success: true, isDemo: false };
}

export async function fetchPublicInsights(): Promise<PublicInsights> {
  if (!isSupabaseConfigured || !supabase) {
    const records = loadDemoRecords();
    return computeDemoInsights(records);
  }

  const { data, error } = await supabase.rpc('get_public_insights');
  if (error || !data) {
    throw new Error(error?.message || 'Unable to load aggregated survey insights.');
  }

  return {
    ...(data as PublicInsights),
    is_demo_data: false,
  };
}

export async function fetchApprovedStories(params?: {
  language?: string | null;
  educationLevel?: string | null;
}): Promise<{ stories: PublicStory[]; isDemo: boolean }> {
  if (!isSupabaseConfigured || !supabase) {
    const records = loadDemoRecords();
    return {
      stories: computeDemoStories(records, params?.language, params?.educationLevel),
      isDemo: true,
    };
  }

  const { data, error } = await supabase.rpc('get_approved_stories', {
    p_language: params?.language || null,
    p_education_level: params?.educationLevel || null,
    p_limit: 50,
    p_offset: 0,
  });

  if (error) {
    throw new Error(error.message || 'Unable to load moderated student stories.');
  }

  return {
    stories: (data as PublicStory[]) ?? [],
    isDemo: false,
  };
}

export async function checkAdminAuthorization(): Promise<{
  authenticated: boolean;
  isAdmin: boolean;
  email: string | null;
}> {
  if (!isSupabaseConfigured || !supabase) {
    return { authenticated: false, isAdmin: false, email: null };
  }

  const { data: sessionData } = await supabase.auth.getSession();
  const user = sessionData.session?.user;
  if (!user) {
    return { authenticated: false, isAdmin: false, email: null };
  }

  const { data: isAdmin, error } = await supabase.rpc('is_admin');
  if (error) {
    return { authenticated: true, isAdmin: false, email: user.email ?? null };
  }

  return {
    authenticated: true,
    isAdmin: Boolean(isAdmin),
    email: user.email ?? null,
  };
}

export async function signInAdmin(email: string, password: string): Promise<void> {
  if (!isSupabaseConfigured || !supabase) {
    throw new Error('Supabase is not configured.');
  }
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) throw new Error(error.message);
}

export async function signOutAdmin(): Promise<void> {
  if (!supabase) return;
  await supabase.auth.signOut();
}

export async function fetchAdminDashboardData(): Promise<{
  summary: AdminDashboardSummary;
  records: FeedbackRecord[];
  isDemo: boolean;
}> {
  if (!isSupabaseConfigured || !supabase) {
    const records = loadDemoRecords();
    return {
      summary: computeDemoAdminSummary(records),
      records,
      isDemo: true,
    };
  }

  const [summaryRes, recordsRes] = await Promise.all([
    supabase.rpc('get_admin_dashboard_summary'),
    supabase
      .from('feedback_responses')
      .select(
        'id, created_at, state, education_level, school_type, preferred_language, answers, optional_comment, moderation_status'
      )
      .order('created_at', { ascending: false })
      .limit(500),
  ]);

  if (summaryRes.error) {
    throw new Error(summaryRes.error.message);
  }
  if (recordsRes.error) {
    throw new Error(recordsRes.error.message);
  }

  return {
    summary: summaryRes.data as AdminDashboardSummary,
    records: (recordsRes.data as FeedbackRecord[]) ?? [],
    isDemo: false,
  };
}

export async function updateModerationStatus(
  id: string,
  status: ModerationStatus
): Promise<void> {
  if (!isSupabaseConfigured || !supabase) {
    const records = loadDemoRecords().map((r) =>
      r.id === id ? { ...r, moderation_status: status } : r
    );
    saveDemoRecords(records);
    return;
  }

  const { error } = await supabase
    .from('feedback_responses')
    .update({ moderation_status: status })
    .eq('id', id);

  if (error) throw new Error(error.message);
}

export async function deleteFeedbackRecord(id: string): Promise<void> {
  if (!isSupabaseConfigured || !supabase) {
    const records = loadDemoRecords().filter((r) => r.id !== id);
    saveDemoRecords(records);
    return;
  }

  const { error } = await supabase.from('feedback_responses').delete().eq('id', id);
  if (error) throw new Error(error.message);
}

export function resetDemoDataInBrowser(): FeedbackRecord[] {
  return resetDemoRecords();
}
