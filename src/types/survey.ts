export type Language = 'en' | 'hi';

export type ModerationStatus = 'pending' | 'approved' | 'rejected';

export type EducationLevel =
  | 'middle_school'
  | 'secondary'
  | 'higher_secondary'
  | 'undergraduate'
  | 'postgraduate'
  | 'diploma_vocational'
  | 'prefer_not_to_say';

export type SchoolType =
  | 'government'
  | 'private_aided'
  | 'private_unaided'
  | 'central_govt'
  | 'open_distance'
  | 'other'
  | 'prefer_not_to_say';

export type SurveyCategoryId =
  | 'freedom_of_expression'
  | 'classroom_independence'
  | 'learning_flexibility'
  | 'creativity_and_innovation'
  | 'examination_pressure'
  | 'teacher_student_relationships'
  | 'participation_in_school_decisions';

export type QuestionType = 'scale' | 'choice';

export interface QuestionOption {
  value: string;
  label: Record<Language, string>;
}

export interface SurveyQuestion {
  id: string;
  categoryId: SurveyCategoryId;
  type: QuestionType;
  prompt: Record<Language, string>;
  helperText?: Record<Language, string>;
  scaleLabels?: {
    low: Record<Language, string>;
    mid: Record<Language, string>;
    high: Record<Language, string>;
  };
  options?: QuestionOption[];
}

export interface SurveyCategory {
  id: SurveyCategoryId;
  title: Record<Language, string>;
  description: Record<Language, string>;
}

export interface BasicInfoDraft {
  state: string;
  education_level: EducationLevel | '';
  school_type: SchoolType | '';
  preferred_language: Language;
}

export type AnswerValue = number | string;

export interface FeedbackSubmissionPayload {
  state: string | null;
  education_level: EducationLevel | null;
  school_type: SchoolType | null;
  preferred_language: Language;
  answers: Record<string, AnswerValue>;
  optional_comment: string | null;
  submission_token?: string;
  honeypot?: string;
}

export interface FeedbackRecord {
  id: string;
  created_at: string;
  state: string | null;
  education_level: EducationLevel | null;
  school_type: SchoolType | null;
  preferred_language: Language;
  answers: Record<string, AnswerValue>;
  optional_comment: string | null;
  moderation_status: ModerationStatus;
}

export interface PublicStory {
  id: string;
  submitted_month: string;
  state: string | null;
  education_level: EducationLevel | null;
  school_type: SchoolType | null;
  preferred_language: Language;
  optional_comment: string;
}

export interface QuestionAggregate {
  total_answered: number;
  counts: Record<string, number>;
}

export interface PublicInsights {
  total_responses: number;
  states_represented: number;
  states_meeting_threshold: number;
  experiences_shared: number;
  privacy_threshold: number;
  below_threshold_count: number;
  state_counts: { state: string; count: number }[];
  education_counts: { label: string; count: number }[];
  school_counts: { label: string; count: number }[];
  question_stats: Record<string, QuestionAggregate>;
  is_demo_data?: boolean;
}

export interface AdminDashboardSummary {
  total_responses: number;
  pending_count: number;
  approved_count: number;
  rejected_count: number;
  states_represented: number;
  daily_submissions: { period: string; count: number }[];
  monthly_submissions: { period: string; count: number }[];
  by_state: { state: string; count: number }[];
  by_education_level: { label: string; count: number }[];
  question_stats?: Record<string, QuestionAggregate>;
}
