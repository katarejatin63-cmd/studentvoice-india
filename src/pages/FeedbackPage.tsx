import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Edit3,
  Lock,
  Send,
  SkipForward,
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useSurveyDraft } from '../context/SurveyDraftContext';
import {
  getEducationLabel,
  getSchoolTypeLabel,
  getStateLabel,
} from '../data/indianStates';
import { SURVEY_CATEGORIES, SURVEY_QUESTIONS } from '../data/surveyQuestions';
import {
  detectPotentialPii,
  hasAnyPiiWarning,
  MAX_COMMENT_LENGTH,
} from '../lib/security';
import { submitFeedback } from '../services/feedbackService';

const TOTAL_STEPS = SURVEY_CATEGORIES.length + 2; // 7 categories + written reflection + review

export const FeedbackPage: React.FC = () => {
  const { language, t } = useLanguage();
  const {
    basicInfo,
    answers,
    setAnswer,
    optionalComment,
    setOptionalComment,
    resetDraft,
  } = useSurveyDraft();

  const [stepIndex, setStepIndex] = useState(0);
  const [honeypot, setHoneypot] = useState('');
  const [submissionToken, setSubmissionToken] = useState(() =>
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID()
      : undefined
  );
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submittedState, setSubmittedState] = useState<{
    done: boolean;
    isDemo: boolean;
  }>({ done: false, isDemo: false });

  const isCategoryStep = stepIndex < SURVEY_CATEGORIES.length;
  const isWrittenStep = stepIndex === SURVEY_CATEGORIES.length;
  const isReviewStep = stepIndex === SURVEY_CATEGORIES.length + 1;

  const currentCategory = isCategoryStep ? SURVEY_CATEGORIES[stepIndex] : null;
  const categoryQuestions = useMemo(() => {
    if (!currentCategory) return [];
    return SURVEY_QUESTIONS.filter((q) => q.categoryId === currentCategory.id);
  }, [currentCategory]);

  const piiWarning = useMemo(
    () => detectPotentialPii(optionalComment),
    [optionalComment]
  );

  const answeredCount = Object.keys(answers).length;
  const progressPercent = Math.round(((stepIndex + 1) / TOTAL_STEPS) * 100);

  const handleSkipCategory = () => {
    if (!currentCategory) return;
    categoryQuestions.forEach((q) => setAnswer(q.id, null));
    setErrorMsg(null);
    setStepIndex((prev) => Math.min(prev + 1, TOTAL_STEPS - 1));
  };

  const handleSubmit = async () => {
    setErrorMsg(null);
    setSubmitting(true);
    try {
      const result = await submitFeedback({
        state: basicInfo.state || null,
        education_level: basicInfo.education_level || null,
        school_type: basicInfo.school_type || null,
        preferred_language: language,
        answers,
        optional_comment: optionalComment.trim() || null,
        submission_token: submissionToken,
        honeypot,
      });

      if (!result.success) {
        if (result.error === 'empty_submission') {
          setErrorMsg(t('errEmpty'));
        } else if (result.error === 'rate_limit') {
          setErrorMsg(
            result.cooldownSeconds
              ? `${t('errCooldown')} (${result.cooldownSeconds}s)`
              : t('errCooldown')
          );
        } else if (result.error && result.error !== 'submission_failed' && result.error !== 'validation_failed') {
          setErrorMsg(`${t('errGeneric')} (${result.error})`);
        } else {
          setErrorMsg(t('errGeneric'));
        }
        return;
      }

      setSubmittedState({ done: true, isDemo: result.isDemo });
      resetDraft(language);
      if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
        setSubmissionToken(crypto.randomUUID());
      }
    } catch {
      setErrorMsg(t('errGeneric'));
    } finally {
      setSubmitting(false);
    }
  };

  if (submittedState.done) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 sm:px-6">
        <div className="rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-sm sm:p-10">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 text-[#138808]">
            <CheckCircle2 className="h-8 w-8" />
          </div>
          <h1 className="font-display mt-5 text-2xl font-bold text-[#0F1E3D]">
            {t('submitSuccessTitle')}
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
            {submittedState.isDemo ? t('submitSuccessDemo') : t('submitSuccessLive')}
          </p>
          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            <Link
              to="/insights"
              className="inline-flex items-center justify-center rounded-xl bg-[#0F1E3D] px-6 py-3 text-sm font-semibold text-white hover:bg-[#19305E]"
            >
              {t('viewInsightsBtn')}
            </Link>
            <Link
              to="/"
              className="inline-flex items-center justify-center rounded-xl border border-slate-200 px-6 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              {t('submitAnotherBtn')}
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 sm:py-12">
      {/* Header & Edit Basic Info Link */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#0F1E3D] sm:text-3xl">
            {t('surveyTitle')}
          </h1>
          <p className="mt-1.5 text-sm text-slate-600">{t('surveySubtitle')}</p>
        </div>
        <Link
          to="/basic-info"
          className="inline-flex shrink-0 items-center gap-1.5 self-start rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-[#0F1E3D] hover:bg-slate-50"
        >
          <Edit3 className="h-3.5 w-3.5 text-[#EA7C1D]" />
          {t('editBasicInfo')}
        </Link>
      </div>

      {/* Progress Bar */}
      <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
        <div className="flex items-center justify-between text-xs font-semibold text-slate-600">
          <span>
            {t('stepOf')} {stepIndex + 1} {t('of')} {TOTAL_STEPS}
          </span>
          <span>{progressPercent}%</span>
        </div>
        <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-100">
          <div
            className="h-full rounded-full bg-[#0F1E3D] transition-all duration-300"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
        <div className="mt-3 flex flex-wrap gap-1.5">
          {SURVEY_CATEGORIES.map((cat, idx) => {
            const hasAnswerInCat = SURVEY_QUESTIONS.some(
              (q) => q.categoryId === cat.id && answers[q.id] !== undefined
            );
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setStepIndex(idx)}
                className={`rounded-lg px-2.5 py-1 text-[11px] font-medium transition-colors ${
                  stepIndex === idx
                    ? 'bg-[#0F1E3D] text-white'
                    : hasAnswerInCat
                    ? 'bg-emerald-50 text-[#138808]'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {idx + 1}. {cat.title[language]}
              </button>
            );
          })}
          <button
            type="button"
            onClick={() => setStepIndex(SURVEY_CATEGORIES.length)}
            className={`rounded-lg px-2.5 py-1 text-[11px] font-medium transition-colors ${
              isWrittenStep
                ? 'bg-[#0F1E3D] text-white'
                : optionalComment.trim()
                ? 'bg-emerald-50 text-[#138808]'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            8. {t('writtenStepLabel')}
          </button>
          <button
            type="button"
            onClick={() => setStepIndex(SURVEY_CATEGORIES.length + 1)}
            className={`rounded-lg px-2.5 py-1 text-[11px] font-medium transition-colors ${
              isReviewStep
                ? 'bg-[#0F1E3D] text-white'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            9. {t('reviewStepLabel')}
          </button>
        </div>
      </div>

      {/* Main Step Card */}
      <div className="mt-6 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        {/* Category Questions */}
        {isCategoryStep && currentCategory && (
          <div>
            <div className="flex flex-col justify-between gap-2 border-b border-slate-100 pb-5 sm:flex-row sm:items-start">
              <div>
                <span className="text-xs font-bold tracking-wide text-[#EA7C1D] uppercase">
                  {stepIndex + 1} / {SURVEY_CATEGORIES.length}
                </span>
                <h2 className="font-display mt-1 text-xl font-bold text-[#0F1E3D] sm:text-2xl">
                  {currentCategory.title[language]}
                </h2>
                <p className="mt-1.5 text-sm text-slate-600">
                  {currentCategory.description[language]}
                </p>
              </div>
              <button
                type="button"
                onClick={handleSkipCategory}
                className="inline-flex shrink-0 items-center gap-1.5 self-start rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50"
              >
                <SkipForward className="h-3.5 w-3.5" />
                {t('skipSection')}
              </button>
            </div>

            <div className="mt-6 space-y-8">
              {categoryQuestions.map((question, qIdx) => {
                const selectedValue = answers[question.id];
                return (
                  <div
                    key={question.id}
                    className="rounded-2xl border border-slate-100 bg-slate-50/50 p-5"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <p className="text-sm font-semibold leading-relaxed text-[#0F1E3D] sm:text-base">
                        <span className="mr-1.5 text-slate-400">{qIdx + 1}.</span>
                        {question.prompt[language]}
                      </p>
                      {selectedValue !== undefined && (
                        <button
                          type="button"
                          onClick={() => setAnswer(question.id, null)}
                          className="shrink-0 text-xs font-medium text-slate-500 underline hover:text-[#0F1E3D]"
                        >
                          {t('skipQuestion')}
                        </button>
                      )}
                    </div>

                    {question.type === 'scale' && question.scaleLabels && (
                      <div className="mt-4">
                        <div className="grid grid-cols-5 gap-2 sm:gap-3">
                          {[1, 2, 3, 4, 5].map((num) => {
                            const active = selectedValue === num;
                            return (
                              <button
                                key={num}
                                type="button"
                                onClick={() => setAnswer(question.id, num)}
                                className={`flex h-12 items-center justify-center rounded-xl border text-sm font-bold transition-all sm:h-13 sm:text-base ${
                                  active
                                    ? 'border-[#0F1E3D] bg-[#0F1E3D] text-white shadow-sm'
                                    : 'border-slate-200 bg-white text-slate-700 hover:border-slate-400'
                                }`}
                              >
                                {num}
                              </button>
                            );
                          })}
                        </div>
                        <div className="mt-2.5 flex justify-between gap-2 text-[11px] font-medium text-slate-500 sm:text-xs">
                          <span>{question.scaleLabels.low[language]}</span>
                          <span className="hidden text-center sm:inline">
                            {question.scaleLabels.mid[language]}
                          </span>
                          <span className="text-right">
                            {question.scaleLabels.high[language]}
                          </span>
                        </div>
                      </div>
                    )}

                    {question.type === 'choice' && question.options && (
                      <div className="mt-4 grid gap-2.5">
                        {question.options.map((option) => {
                          const active = selectedValue === option.value;
                          return (
                            <button
                              key={option.value}
                              type="button"
                              onClick={() => setAnswer(question.id, option.value)}
                              className={`flex items-center justify-between rounded-xl border px-4 py-3 text-left text-sm transition-all ${
                                active
                                  ? 'border-[#0F1E3D] bg-[#0F1E3D] font-semibold text-white shadow-xs'
                                  : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                              }`}
                            >
                              <span>{option.label[language]}</span>
                              <span
                                className={`ml-3 h-4 w-4 shrink-0 rounded-full border ${
                                  active
                                    ? 'border-white bg-white/25 ring-2 ring-white'
                                    : 'border-slate-300'
                                }`}
                              />
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Written Reflection Step */}
        {isWrittenStep && (
          <div>
            <h2 className="font-display text-xl font-bold text-[#0F1E3D] sm:text-2xl">
              {t('writtenTitle')}
            </h2>
            <p className="mt-2 text-sm text-slate-600">{t('writtenSubtitle')}</p>

            <div className="mt-5 flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50/70 p-4 text-xs leading-relaxed text-amber-950 sm:text-sm">
              <Lock className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
              <p>{t('writtenPrivacyReminder')}</p>
            </div>

            <div className="mt-5">
              <textarea
                rows={6}
                maxLength={MAX_COMMENT_LENGTH}
                value={optionalComment}
                onChange={(e) => setOptionalComment(e.target.value)}
                placeholder={t('writtenPlaceholder')}
                className="w-full rounded-2xl border border-slate-300 bg-white p-4 text-sm text-[#0F1E3D] placeholder:text-slate-400 focus:border-[#0F1E3D] focus:ring-2 focus:ring-[#0F1E3D]/15 focus:outline-none"
              />
              <div className="mt-2 flex items-center justify-between text-xs text-slate-500">
                <span>
                  {optionalComment.length} / {MAX_COMMENT_LENGTH}
                </span>
                {optionalComment.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setOptionalComment('')}
                    className="font-medium text-slate-500 underline hover:text-[#0F1E3D]"
                  >
                    {t('skipQuestion')}
                  </button>
                )}
              </div>
            </div>

            {hasAnyPiiWarning(piiWarning) && (
              <div
                role="alert"
                className="mt-4 flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-3.5 text-xs text-red-900 sm:text-sm"
              >
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
                <p>{t('piiWarningText')}</p>
              </div>
            )}
          </div>
        )}

        {/* Review & Submit Step */}
        {isReviewStep && (
          <div>
            <h2 className="font-display text-xl font-bold text-[#0F1E3D] sm:text-2xl">
              {t('reviewTitle')}
            </h2>
            <p className="mt-2 text-sm text-slate-600">{t('reviewSubtitle')}</p>

            {/* Hidden Anti-Spam Honeypot */}
            <div className="pointer-events-none absolute -left-[9999px] opacity-0" aria-hidden="true">
              <label htmlFor="svi-website">Website</label>
              <input
                id="svi-website"
                type="text"
                tabIndex={-1}
                autoComplete="off"
                value={honeypot}
                onChange={(e) => setHoneypot(e.target.value)}
              />
            </div>

            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4">
                <p className="text-xs font-semibold text-slate-500 uppercase">
                  {t('answeredCountLabel')}
                </p>
                <p className="font-display mt-1.5 text-2xl font-bold text-[#0F1E3D]">
                  {answeredCount} / {SURVEY_QUESTIONS.length}
                </p>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4">
                <p className="text-xs font-semibold text-slate-500 uppercase">
                  {t('writtenIncludedLabel')}
                </p>
                <p className="mt-1.5 text-sm font-semibold text-[#0F1E3D]">
                  {optionalComment.trim() ? t('yesText') : t('noText')}
                </p>
              </div>
            </div>

            <div className="mt-4 rounded-2xl border border-slate-200 bg-white p-4 text-sm">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-semibold text-[#0F1E3D]">
                  {t('basicInfoStepLabel')}
                </span>
                <Link
                  to="/basic-info"
                  className="text-xs font-semibold text-[#EA7C1D] hover:underline"
                >
                  {t('editBasicInfo')}
                </Link>
              </div>
              <div className="mt-3 grid gap-2 text-xs text-slate-600 sm:grid-cols-3">
                <div>
                  <span className="font-medium text-slate-500">State / UT: </span>
                  {getStateLabel(basicInfo.state, language)}
                </div>
                <div>
                  <span className="font-medium text-slate-500">Education: </span>
                  {getEducationLabel(basicInfo.education_level, language)}
                </div>
                <div>
                  <span className="font-medium text-slate-500">Institution: </span>
                  {getSchoolTypeLabel(basicInfo.school_type, language)}
                </div>
              </div>
            </div>

            {errorMsg && (
              <div
                role="alert"
                className="mt-4 flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
              >
                <AlertTriangle className="h-4 w-4 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}
          </div>
        )}

        {/* Navigation Buttons */}
        <div className="mt-8 flex items-center justify-between border-t border-slate-100 pt-6">
          <button
            type="button"
            disabled={stepIndex === 0 || submitting}
            onClick={() => {
              setErrorMsg(null);
              setStepIndex((prev) => Math.max(prev - 1, 0));
            }}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>{t('previousBtn')}</span>
          </button>

          {!isReviewStep ? (
            <button
              type="button"
              onClick={() => {
                setErrorMsg(null);
                setStepIndex((prev) => Math.min(prev + 1, TOTAL_STEPS - 1));
              }}
              className="inline-flex items-center gap-2 rounded-xl bg-[#0F1E3D] px-6 py-2.5 text-sm font-semibold text-white shadow-xs transition-all hover:bg-[#19305E]"
            >
              <span>{t('nextBtn')}</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          ) : (
            <button
              type="button"
              disabled={submitting}
              onClick={handleSubmit}
              className="inline-flex items-center gap-2 rounded-xl bg-[#138808] px-6 py-2.5 text-sm font-semibold text-white shadow-xs transition-all hover:bg-emerald-700 disabled:opacity-60"
            >
              <Send className="h-4 w-4" />
              <span>{submitting ? t('submittingBtn') : t('submitFeedbackBtn')}</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
