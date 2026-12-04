import type { AnswerValue, FeedbackRecord, FeedbackSubmissionPayload } from '../types/survey';

const COOLDOWN_STORAGE_KEY = 'svi_last_submission_at';
const SUBMISSION_COOLDOWN_MS = 60_000; // 60 seconds client-side anti-spam cooldown
export const MAX_COMMENT_LENGTH = 1500;

export function sanitizeTextInput(raw: string): string {
  return raw
    .replace(/<[^>]*>/g, '')
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .trim()
    .slice(0, MAX_COMMENT_LENGTH);
}

export interface PiiWarning {
  hasEmail: boolean;
  hasPhone: boolean;
  hasUrl: boolean;
}

export function detectPotentialPii(text: string): PiiWarning {
  const emailRegex = /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i;
  // Detect Indian 10-digit mobile numbers or general phone-like sequences of 10+ digits
  const phoneRegex = /(?:\+?\d[\d\s-]{8,}\d)/;
  const urlRegex = /(?:https?:\/\/|www\.)\S+/i;

  return {
    hasEmail: emailRegex.test(text),
    hasPhone: phoneRegex.test(text),
    hasUrl: urlRegex.test(text),
  };
}

export function hasAnyPiiWarning(warning: PiiWarning): boolean {
  return warning.hasEmail || warning.hasPhone || warning.hasUrl;
}

export function validateAnswersObject(
  answers: Record<string, AnswerValue>
): Record<string, AnswerValue> {
  const clean: Record<string, AnswerValue> = {};
  for (const [key, value] of Object.entries(answers)) {
    if (!/^[a-z0-9_]{2,40}$/.test(key)) continue;
    if (typeof value === 'number' && Number.isInteger(value) && value >= 1 && value <= 5) {
      clean[key] = value;
    } else if (typeof value === 'string' && value.trim().length > 0 && value.length <= 60) {
      clean[key] = value.trim();
    }
  }
  return clean;
}

export function validateSubmissionPayload(
  payload: FeedbackSubmissionPayload
): { valid: boolean; errorKey?: string; sanitized?: FeedbackSubmissionPayload } {
  if (payload.honeypot && payload.honeypot.trim().length > 0) {
    return { valid: false, errorKey: 'spam_detected' };
  }

  const cleanAnswers = validateAnswersObject(payload.answers);
  const cleanComment = payload.optional_comment
    ? sanitizeTextInput(payload.optional_comment)
    : null;

  if (Object.keys(cleanAnswers).length === 0 && !cleanComment) {
    return { valid: false, errorKey: 'empty_submission' };
  }

  return {
    valid: true,
    sanitized: {
      state: payload.state && payload.state.trim() ? payload.state.trim() : null,
      education_level: payload.education_level || null,
      school_type: payload.school_type || null,
      preferred_language: payload.preferred_language === 'hi' ? 'hi' : 'en',
      answers: cleanAnswers,
      optional_comment: cleanComment || null,
      submission_token: payload.submission_token,
    },
  };
}

export function getRemainingCooldownSeconds(): number {
  try {
    const raw = localStorage.getItem(COOLDOWN_STORAGE_KEY);
    if (!raw) return 0;
    const elapsed = Date.now() - Number(raw);
    if (Number.isNaN(elapsed) || elapsed >= SUBMISSION_COOLDOWN_MS) return 0;
    return Math.ceil((SUBMISSION_COOLDOWN_MS - elapsed) / 1000);
  } catch {
    return 0;
  }
}

export function markSubmissionTimestamp(): void {
  try {
    localStorage.setItem(COOLDOWN_STORAGE_KEY, String(Date.now()));
  } catch {
    // Ignore storage restriction errors
  }
}

function escapeCsvCell(value: unknown): string {
  const str = value === null || value === undefined ? '' : String(value);
  // Protect against Excel/Sheets CSV formula injection (=, +, -, @, tab, CR)
  const safe = /^[=+\-@\t\r]/.test(str) ? `'${str}` : str;
  const escaped = safe.replace(/"/g, '""');
  return `"${escaped}"`;
}

export function exportAnonymizedCsv(records: FeedbackRecord[], includeComments: boolean): string {
  const answerKeys = Array.from(
    new Set(records.flatMap((r) => Object.keys(r.answers ?? {})))
  ).sort();

  const headers = [
    'submission_date_utc',
    'state',
    'education_level',
    'school_type',
    'preferred_language',
    'moderation_status',
    ...answerKeys,
    ...(includeComments ? ['optional_comment'] : []),
  ];

  const rows = records.map((record) => {
    const dateOnly = record.created_at ? record.created_at.slice(0, 10) : '';
    const baseCols = [
      dateOnly,
      record.state ?? 'prefer_not_to_say',
      record.education_level ?? 'prefer_not_to_say',
      record.school_type ?? 'prefer_not_to_say',
      record.preferred_language,
      record.moderation_status,
      ...answerKeys.map((k) => record.answers?.[k] ?? ''),
    ];
    if (includeComments) {
      baseCols.push(record.optional_comment ?? '');
    }
    return baseCols.map(escapeCsvCell).join(',');
  });

  return [headers.map(escapeCsvCell).join(','), ...rows].join('\r\n');
}
