import type {
  AdminDashboardSummary,
  FeedbackRecord,
  PublicInsights,
  PublicStory,
} from '../types/survey';

const DEMO_STORAGE_KEY = 'svi_demo_records_v1';

// Illustrative seed records used ONLY when Supabase credentials are not configured.
// Clearly labelled across the UI as "Demo Mode / Sample Preview Data".
const SEED_DEMO_RECORDS: FeedbackRecord[] = [
  {
    id: 'demo-01',
    created_at: '2026-11-28T10:15:00.000Z',
    state: 'Maharashtra',
    education_level: 'undergraduate',
    school_type: 'private_unaided',
    preferred_language: 'en',
    answers: {
      fe_1: 4, fe_2: 'encouraged', ci_1: 4, ci_2: 'collaborative',
      lf_1: 4, lf_2: 'balanced', cr_1: 4, cr_2: 'frequently',
      ep_1: 3, ep_2: 'frequent_tests', ts_1: 4, ts_2: 'very_approachable',
      pd_1: 3, pd_2: 'active_consultation',
    },
    optional_comment: 'Our seminar courses encourage healthy debate where different viewpoints are heard respectfully, though continuous internal tests can still feel intense before mid-terms.',
    moderation_status: 'approved',
  },
  {
    id: 'demo-02',
    created_at: '2026-11-27T08:40:00.000Z',
    state: 'Maharashtra',
    education_level: 'higher_secondary',
    school_type: 'government',
    preferred_language: 'en',
    answers: {
      fe_1: 3, fe_2: 'mixed', ci_1: 3, ci_2: 'teacher_directed',
      lf_1: 2, lf_2: 'memorization', cr_1: 3, cr_2: 'occasionally',
      ep_1: 2, ep_2: 'board_competitive', ts_1: 4, ts_2: 'somewhat_approachable',
      pd_1: 2, pd_2: 'informed_after',
    },
    optional_comment: 'Teachers are caring and supportive, especially during doubt sessions, but board exam pressure leaves very little time for lab experiments or arts.',
    moderation_status: 'approved',
  },
  {
    id: 'demo-03',
    created_at: '2026-11-26T14:20:00.000Z',
    state: 'Maharashtra',
    education_level: 'secondary',
    school_type: 'central_govt',
    preferred_language: 'en',
    answers: {
      fe_1: 4, fe_2: 'encouraged', ci_1: 4, ci_2: 'collaborative',
      lf_1: 3, lf_2: 'balanced', cr_1: 4, cr_2: 'frequently',
      ep_1: 3, ep_2: 'board_competitive', ts_1: 5, ts_2: 'very_approachable',
      pd_1: 4, pd_2: 'active_consultation',
    },
    optional_comment: null,
    moderation_status: 'approved',
  },
  {
    id: 'demo-04',
    created_at: '2026-11-25T11:05:00.000Z',
    state: 'Maharashtra',
    education_level: 'undergraduate',
    school_type: 'private_aided',
    preferred_language: 'en',
    answers: {
      fe_1: 3, fe_2: 'mixed', ci_1: 3, ci_2: 'varies',
      lf_1: 3, lf_2: 'balanced', cr_1: 3, cr_2: 'occasionally',
      ep_1: 3, ep_2: 'frequent_tests', ts_1: 3, ts_2: 'somewhat_approachable',
      pd_1: 3, pd_2: 'feedback_occasionally',
    },
    optional_comment: null,
    moderation_status: 'approved',
  },
  {
    id: 'demo-05',
    created_at: '2026-11-24T09:30:00.000Z',
    state: 'Maharashtra',
    education_level: 'diploma_vocational',
    school_type: 'government',
    preferred_language: 'hi',
    answers: {
      fe_1: 4, fe_2: 'encouraged', ci_1: 4, ci_2: 'student_led',
      lf_1: 4, lf_2: 'inquiry_based', cr_1: 5, cr_2: 'frequently',
      ep_1: 4, ep_2: 'minimal_stress', ts_1: 4, ts_2: 'very_approachable',
      pd_1: 4, pd_2: 'active_consultation',
    },
    optional_comment: 'वर्कशॉप और प्रैक्टिकल कक्षाओं में हमें खुद प्रयोग करने और नए आइडिया आज़माने की आज़ादी मिलती है।',
    moderation_status: 'approved',
  },
  {
    id: 'demo-06',
    created_at: '2026-11-23T16:12:00.000Z',
    state: 'Uttar Pradesh',
    education_level: 'higher_secondary',
    school_type: 'government',
    preferred_language: 'hi',
    answers: {
      fe_1: 3, fe_2: 'mixed', ci_1: 2, ci_2: 'teacher_directed',
      lf_1: 2, lf_2: 'memorization', cr_1: 2, cr_2: 'rarely',
      ep_1: 2, ep_2: 'board_competitive', ts_1: 3, ts_2: 'somewhat_approachable',
      pd_1: 2, pd_2: 'not_involved',
    },
    optional_comment: 'सिलेबस समय पर पूरा करने की दौड़ में छात्र-छात्राओं को अपनी बात रखने और क्रिएटिव प्रोजेक्ट करने का समय कम मिल पाता है।',
    moderation_status: 'approved',
  },
  {
    id: 'demo-07',
    created_at: '2026-11-22T12:00:00.000Z',
    state: 'Uttar Pradesh',
    education_level: 'undergraduate',
    school_type: 'central_govt',
    preferred_language: 'hi',
    answers: {
      fe_1: 4, fe_2: 'encouraged', ci_1: 4, ci_2: 'collaborative',
      lf_1: 4, lf_2: 'balanced', cr_1: 4, cr_2: 'occasionally',
      ep_1: 3, ep_2: 'parental_social', ts_1: 4, ts_2: 'very_approachable',
      pd_1: 3, pd_2: 'feedback_occasionally',
    },
    optional_comment: 'चर्चा और प्रश्न पूछने का माहौल बेहतर हो रहा है। छात्र सुझाव पेटिका के ज़रिए हम अपनी बात रख पाते हैं।',
    moderation_status: 'approved',
  },
  {
    id: 'demo-08',
    created_at: '2026-11-20T07:50:00.000Z',
    state: 'Uttar Pradesh',
    education_level: 'secondary',
    school_type: 'private_unaided',
    preferred_language: 'en',
    answers: {
      fe_1: 3, fe_2: 'mixed', ci_1: 3, ci_2: 'varies',
      lf_1: 3, lf_2: 'balanced', cr_1: 4, cr_2: 'occasionally',
      ep_1: 2, ep_2: 'parental_social', ts_1: 4, ts_2: 'somewhat_approachable',
      pd_1: 3, pd_2: 'feedback_occasionally',
    },
    optional_comment: null,
    moderation_status: 'approved',
  },
  {
    id: 'demo-09',
    created_at: '2026-11-18T11:25:00.000Z',
    state: 'Uttar Pradesh',
    education_level: 'postgraduate',
    school_type: 'central_govt',
    preferred_language: 'en',
    answers: {
      fe_1: 5, fe_2: 'encouraged', ci_1: 5, ci_2: 'student_led',
      lf_1: 4, lf_2: 'inquiry_based', cr_1: 5, cr_2: 'frequently',
      ep_1: 4, ep_2: 'minimal_stress', ts_1: 5, ts_2: 'very_approachable',
      pd_1: 4, pd_2: 'active_consultation',
    },
    optional_comment: null,
    moderation_status: 'approved',
  },
  {
    id: 'demo-10',
    created_at: '2026-11-16T15:00:00.000Z',
    state: 'Uttar Pradesh',
    education_level: 'higher_secondary',
    school_type: 'private_aided',
    preferred_language: 'hi',
    answers: {
      fe_1: 2, fe_2: 'discouraged', ci_1: 2, ci_2: 'teacher_directed',
      lf_1: 2, lf_2: 'memorization', cr_1: 2, cr_2: 'rarely',
      ep_1: 2, ep_2: 'frequent_tests', ts_1: 3, ts_2: 'hesitant',
      pd_1: 2, pd_2: 'informed_after',
    },
    optional_comment: 'यदि परीक्षा के अलावा प्रोजेक्ट और संवाद को भी अंकों का हिस्सा बनाया जाए तो विद्यार्थियों का आत्मविश्वास बढ़ेगा।',
    moderation_status: 'pending',
  },
  {
    id: 'demo-11',
    created_at: '2026-11-15T10:10:00.000Z',
    state: 'Karnataka',
    education_level: 'undergraduate',
    school_type: 'private_unaided',
    preferred_language: 'en',
    answers: {
      fe_1: 4, fe_2: 'encouraged', ci_1: 4, ci_2: 'collaborative',
      lf_1: 5, lf_2: 'inquiry_based', cr_1: 5, cr_2: 'frequently',
      ep_1: 3, ep_2: 'frequent_tests', ts_1: 4, ts_2: 'very_approachable',
      pd_1: 4, pd_2: 'active_consultation',
    },
    optional_comment: 'Interdisciplinary electives helped me combine computing with environmental studies, and student clubs have genuine autonomy.',
    moderation_status: 'approved',
  },
  {
    id: 'demo-12',
    created_at: '2026-11-12T13:45:00.000Z',
    state: 'Karnataka',
    education_level: 'higher_secondary',
    school_type: 'private_unaided',
    preferred_language: 'en',
    answers: {
      fe_1: 3, fe_2: 'mixed', ci_1: 3, ci_2: 'teacher_directed',
      lf_1: 2, lf_2: 'memorization', cr_1: 3, cr_2: 'rarely',
      ep_1: 1, ep_2: 'board_competitive', ts_1: 3, ts_2: 'somewhat_approachable',
      pd_1: 2, pd_2: 'informed_after',
    },
    optional_comment: 'Entrance exam coaching schedules leave almost zero breathing room for curiosity or sports.',
    moderation_status: 'approved',
  },
  {
    id: 'demo-13',
    created_at: '2026-11-10T09:15:00.000Z',
    state: 'Karnataka',
    education_level: 'secondary',
    school_type: 'government',
    preferred_language: 'en',
    answers: {
      fe_1: 4, fe_2: 'encouraged', ci_1: 4, ci_2: 'collaborative',
      lf_1: 3, lf_2: 'balanced', cr_1: 4, cr_2: 'occasionally',
      ep_1: 4, ep_2: 'minimal_stress', ts_1: 5, ts_2: 'very_approachable',
      pd_1: 3, pd_2: 'feedback_occasionally',
    },
    optional_comment: null,
    moderation_status: 'approved',
  },
  {
    id: 'demo-14',
    created_at: '2026-11-08T17:30:00.000Z',
    state: 'Karnataka',
    education_level: 'middle_school',
    school_type: 'central_govt',
    preferred_language: 'en',
    answers: {
      fe_1: 5, fe_2: 'encouraged', ci_1: 4, ci_2: 'student_led',
      lf_1: 4, lf_2: 'inquiry_based', cr_1: 5, cr_2: 'frequently',
      ep_1: 4, ep_2: 'minimal_stress', ts_1: 5, ts_2: 'very_approachable',
      pd_1: 4, pd_2: 'active_consultation',
    },
    optional_comment: null,
    moderation_status: 'approved',
  },
  {
    id: 'demo-15',
    created_at: '2026-11-05T11:10:00.000Z',
    state: 'Karnataka',
    education_level: 'undergraduate',
    school_type: 'government',
    preferred_language: 'en',
    answers: {
      fe_1: 4, fe_2: 'mixed', ci_1: 3, ci_2: 'varies',
      lf_1: 3, lf_2: 'balanced', cr_1: 3, cr_2: 'occasionally',
      ep_1: 3, ep_2: 'frequent_tests', ts_1: 4, ts_2: 'somewhat_approachable',
      pd_1: 3, pd_2: 'feedback_occasionally',
    },
    optional_comment: 'Having open feedback circles once a semester would help bridge communication between hostel students and administration.',
    moderation_status: 'pending',
  },
  // Two smaller-count states (< 5) to demonstrate k-anonymity privacy threshold
  {
    id: 'demo-16',
    created_at: '2026-11-03T14:00:00.000Z',
    state: 'Kerala',
    education_level: 'undergraduate',
    school_type: 'government',
    preferred_language: 'en',
    answers: {
      fe_1: 4, fe_2: 'encouraged', ci_1: 4, ci_2: 'collaborative',
      lf_1: 4, lf_2: 'balanced', cr_1: 4, cr_2: 'occasionally',
      ep_1: 3, ep_2: 'frequent_tests', ts_1: 4, ts_2: 'very_approachable',
      pd_1: 4, pd_2: 'active_consultation',
    },
    optional_comment: 'Student unions and department forums make it easier to raise library and lab improvement requests.',
    moderation_status: 'approved',
  },
  {
    id: 'demo-17',
    created_at: '2026-10-28T09:00:00.000Z',
    state: 'Tamil Nadu',
    education_level: 'higher_secondary',
    school_type: 'private_aided',
    preferred_language: 'en',
    answers: {
      fe_1: 3, fe_2: 'mixed', ci_1: 3, ci_2: 'teacher_directed',
      lf_1: 3, lf_2: 'balanced', cr_1: 4, cr_2: 'occasionally',
      ep_1: 2, ep_2: 'board_competitive', ts_1: 4, ts_2: 'somewhat_approachable',
      pd_1: 3, pd_2: 'feedback_occasionally',
    },
    optional_comment: null,
    moderation_status: 'approved',
  },
  {
    id: 'demo-18',
    created_at: '2026-10-19T12:30:00.000Z',
    state: 'Delhi',
    education_level: 'undergraduate',
    school_type: 'open_distance',
    preferred_language: 'hi',
    answers: {
      fe_1: 4, fe_2: 'encouraged', ci_1: 4, ci_2: 'varies',
      lf_1: 5, lf_2: 'self_paced', cr_1: 4, cr_2: 'occasionally',
      ep_1: 4, ep_2: 'minimal_stress', ts_1: 4, ts_2: 'somewhat_approachable',
      pd_1: 3, pd_2: 'feedback_occasionally',
    },
    optional_comment: 'दूरस्थ शिक्षा में समय का लचीलापन बहुत मददगार है, हालांकि सहपाठियों के साथ नियमित संवाद के अवसर सीमित रहते हैं।',
    moderation_status: 'approved',
  },
];

export function loadDemoRecords(): FeedbackRecord[] {
  try {
    const raw = localStorage.getItem(DEMO_STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(DEMO_STORAGE_KEY, JSON.stringify(SEED_DEMO_RECORDS));
      return [...SEED_DEMO_RECORDS];
    }
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) return parsed as FeedbackRecord[];
    return [...SEED_DEMO_RECORDS];
  } catch {
    return [...SEED_DEMO_RECORDS];
  }
}

export function saveDemoRecords(records: FeedbackRecord[]): void {
  try {
    localStorage.setItem(DEMO_STORAGE_KEY, JSON.stringify(records));
  } catch {
    // Ignore storage restriction
  }
}

export function resetDemoRecords(): FeedbackRecord[] {
  saveDemoRecords(SEED_DEMO_RECORDS);
  return [...SEED_DEMO_RECORDS];
}

export function computeDemoInsights(records: FeedbackRecord[]): PublicInsights {
  const MIN_THRESHOLD = 5;
  const stateMap = new Map<string, number>();
  const eduMap = new Map<string, number>();
  const schoolMap = new Map<string, number>();
  const questionStats: PublicInsights['question_stats'] = {};

  let experiencesShared = 0;

  for (const r of records) {
    if (r.state && r.state !== 'prefer_not_to_say') {
      stateMap.set(r.state, (stateMap.get(r.state) ?? 0) + 1);
    }
    const eduKey = r.education_level || 'prefer_not_to_say';
    eduMap.set(eduKey, (eduMap.get(eduKey) ?? 0) + 1);

    const schoolKey = r.school_type || 'prefer_not_to_say';
    schoolMap.set(schoolKey, (schoolMap.get(schoolKey) ?? 0) + 1);

    if (r.moderation_status === 'approved' && r.optional_comment?.trim()) {
      experiencesShared += 1;
    }

    for (const [qId, val] of Object.entries(r.answers ?? {})) {
      if (!questionStats[qId]) {
        questionStats[qId] = { total_answered: 0, counts: {} };
      }
      const key = String(val);
      questionStats[qId].total_answered += 1;
      questionStats[qId].counts[key] = (questionStats[qId].counts[key] ?? 0) + 1;
    }
  }

  const stateCounts: { state: string; count: number }[] = [];
  let belowThresholdCount = 0;

  for (const [state, count] of Array.from(stateMap.entries()).sort((a, b) =>
    a[0].localeCompare(b[0])
  )) {
    if (count >= MIN_THRESHOLD) {
      stateCounts.push({ state, count });
    } else {
      belowThresholdCount += count;
    }
  }

  return {
    total_responses: records.length,
    states_represented: stateMap.size,
    states_meeting_threshold: stateCounts.length,
    experiences_shared: experiencesShared,
    privacy_threshold: MIN_THRESHOLD,
    below_threshold_count: belowThresholdCount,
    state_counts: stateCounts,
    education_counts: Array.from(eduMap.entries())
      .filter(([, count]) => count >= 2)
      .map(([label, count]) => ({ label, count })),
    school_counts: Array.from(schoolMap.entries())
      .filter(([, count]) => count >= 2)
      .map(([label, count]) => ({ label, count })),
    question_stats: questionStats,
    is_demo_data: true,
  };
}

export function computeDemoStories(
  records: FeedbackRecord[],
  languageFilter?: string | null,
  educationFilter?: string | null
): PublicStory[] {
  const stateTotals = new Map<string, number>();
  for (const r of records) {
    if (r.state && r.state !== 'prefer_not_to_say') {
      stateTotals.set(r.state, (stateTotals.get(r.state) ?? 0) + 1);
    }
  }

  return records
    .filter((r) => {
      if (r.moderation_status !== 'approved' || !r.optional_comment?.trim()) return false;
      if (languageFilter && r.preferred_language !== languageFilter) return false;
      if (educationFilter && r.education_level !== educationFilter) return false;
      return true;
    })
    .sort((a, b) => b.created_at.localeCompare(a.created_at))
    .map((r) => {
      const d = new Date(r.created_at);
      const submittedMonth = d.toLocaleDateString('en-US', {
        month: 'short',
        year: 'numeric',
        timeZone: 'UTC',
      });
      const eligibleState =
        r.state && (stateTotals.get(r.state) ?? 0) >= 5 ? r.state : null;
      return {
        id: r.id,
        submitted_month: submittedMonth,
        state: eligibleState,
        education_level: r.education_level,
        school_type: r.school_type,
        preferred_language: r.preferred_language,
        optional_comment: r.optional_comment!,
      };
    });
}

export function computeDemoAdminSummary(records: FeedbackRecord[]): AdminDashboardSummary {
  const stateMap = new Map<string, number>();
  const eduMap = new Map<string, number>();
  const dailyMap = new Map<string, number>();
  const monthlyMap = new Map<string, number>();

  let pending = 0;
  let approved = 0;
  let rejected = 0;

  for (const r of records) {
    if (r.moderation_status === 'pending') pending += 1;
    else if (r.moderation_status === 'approved') approved += 1;
    else if (r.moderation_status === 'rejected') rejected += 1;

    const st = r.state || 'prefer_not_to_say';
    stateMap.set(st, (stateMap.get(st) ?? 0) + 1);

    const edu = r.education_level || 'prefer_not_to_say';
    eduMap.set(edu, (eduMap.get(edu) ?? 0) + 1);

    const dayKey = r.created_at.slice(0, 10);
    dailyMap.set(dayKey, (dailyMap.get(dayKey) ?? 0) + 1);

    const monthKey = r.created_at.slice(0, 7);
    monthlyMap.set(monthKey, (monthlyMap.get(monthKey) ?? 0) + 1);
  }

  return {
    total_responses: records.length,
    pending_count: pending,
    approved_count: approved,
    rejected_count: rejected,
    states_represented: Array.from(stateMap.keys()).filter((s) => s !== 'prefer_not_to_say').length,
    daily_submissions: Array.from(dailyMap.entries())
      .sort((a, b) => a[0].localeCompare(b[0]))
      .map(([period, count]) => ({ period, count })),
    monthly_submissions: Array.from(monthlyMap.entries())
      .sort((a, b) => a[0].localeCompare(b[0]))
      .map(([period, count]) => ({ period, count })),
    by_state: Array.from(stateMap.entries())
      .sort((a, b) => b[1] - a[1])
      .map(([state, count]) => ({ state, count })),
    by_education_level: Array.from(eduMap.entries())
      .sort((a, b) => b[1] - a[1])
      .map(([label, count]) => ({ label, count })),
  };
}
