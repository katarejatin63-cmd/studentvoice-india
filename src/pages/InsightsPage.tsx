import React, { useEffect, useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { AlertCircle, BarChart3, Info, Lock, MapPin, ShieldCheck } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { getStateLabel } from '../data/indianStates';
import { SURVEY_CATEGORIES, SURVEY_QUESTIONS } from '../data/surveyQuestions';
import { fetchPublicInsights } from '../services/feedbackService';
import type { PublicInsights, QuestionAggregate } from '../types/survey';

function computeScaleAverage(stat?: QuestionAggregate): number {
  if (!stat || stat.total_answered === 0) return 0;
  let sum = 0;
  let total = 0;
  for (const [k, count] of Object.entries(stat.counts)) {
    const num = Number(k);
    if (num >= 1 && num <= 5) {
      sum += num * count;
      total += count;
    }
  }
  return total > 0 ? Number((sum / total).toFixed(2)) : 0;
}

function buildScaleChartData(stat: QuestionAggregate | undefined, lang: 'en' | 'hi') {
  const labels: Record<number, { en: string; hi: string }> = {
    1: { en: '1 (Low)', hi: '1 (कम)' },
    2: { en: '2', hi: '2' },
    3: { en: '3 (Mid)', hi: '3 (मध्यम)' },
    4: { en: '4', hi: '4' },
    5: { en: '5 (High)', hi: '5 (उच्च)' },
  };
  return [1, 2, 3, 4, 5].map((score) => ({
    rating: labels[score][lang],
    count: stat?.counts[String(score)] ?? 0,
  }));
}

function buildChoiceChartData(
  questionId: string,
  stat: QuestionAggregate | undefined,
  lang: 'en' | 'hi'
) {
  const q = SURVEY_QUESTIONS.find((item) => item.id === questionId);
  if (!q?.options) return [];
  return q.options.map((opt) => ({
    name: opt.label[lang],
    count: stat?.counts[opt.value] ?? 0,
  }));
}

export const InsightsPage: React.FC = () => {
  const { language, t } = useLanguage();
  const [insights, setInsights] = useState<PublicInsights | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    fetchPublicInsights()
      .then((data) => {
        if (active) setInsights(data);
      })
      .catch((err: Error) => {
        if (active) setError(err.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const categoryAverages = useMemo(() => {
    if (!insights) return [];
    return SURVEY_CATEGORIES.map((cat) => {
      const scaleQ = SURVEY_QUESTIONS.find(
        (q) => q.categoryId === cat.id && q.type === 'scale'
      );
      const stat = scaleQ ? insights.question_stats[scaleQ.id] : undefined;
      return {
        category: cat.title[language],
        average: computeScaleAverage(stat),
        answered: stat?.total_answered ?? 0,
      };
    });
  }, [insights, language]);

  const freedomScaleData = useMemo(
    () => buildScaleChartData(insights?.question_stats['fe_1'], language),
    [insights, language]
  );

  const freedomChoiceData = useMemo(
    () => buildChoiceChartData('fe_2', insights?.question_stats['fe_2'], language),
    [insights, language]
  );

  const flexibilityScaleData = useMemo(
    () => buildScaleChartData(insights?.question_stats['lf_1'], language),
    [insights, language]
  );

  const flexibilityChoiceData = useMemo(
    () => buildChoiceChartData('lf_2', insights?.question_stats['lf_2'], language),
    [insights, language]
  );

  const participationScaleData = useMemo(
    () => buildScaleChartData(insights?.question_stats['pd_1'], language),
    [insights, language]
  );

  const participationChoiceData = useMemo(
    () => buildChoiceChartData('pd_2', insights?.question_stats['pd_2'], language),
    [insights, language]
  );

  const stateChartData = useMemo(() => {
    if (!insights) return [];
    // Strictly alphabetical order—never sorted as a quality or freedom leaderboard
    return [...insights.state_counts]
      .sort((a, b) => a.state.localeCompare(b.state))
      .map((item) => ({
        state: getStateLabel(item.state, language),
        count: item.count,
      }));
  }, [insights, language]);

  if (loading) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-16 text-center text-sm text-slate-500">
        {language === 'hi' ? 'आँकड़े लोड हो रहे हैं...' : 'Loading aggregated insights...'}
      </div>
    );
  }

  if (error || !insights) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16">
        <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-sm text-red-900">
          {error || 'Unable to load insights right now.'}
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-12">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-[#0F1E3D]">
            <BarChart3 className="h-3.5 w-3.5 text-[#EA7C1D]" />
            <span>{t('navInsights')}</span>
            {insights.is_demo_data && (
              <span className="ml-1 rounded-md bg-amber-100 px-2 py-0.5 text-[11px] font-bold text-amber-900">
                DEMO PREVIEW
              </span>
            )}
          </div>
          <h1 className="font-display mt-3 text-3xl font-bold text-[#0F1E3D]">
            {t('insightsTitle')}
          </h1>
          <p className="mt-1.5 text-sm text-slate-600 sm:text-base">
            {t('insightsSubtitle')}
          </p>
        </div>
      </div>

      {/* Methodology & Privacy Threshold Notices */}
      <div className="mt-6 grid gap-4 md:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4">
          <div className="flex items-start gap-3">
            <Info className="mt-0.5 h-5 w-5 shrink-0 text-[#0F1E3D]" />
            <div>
              <h2 className="text-sm font-bold text-[#0F1E3D]">
                {t('voluntaryDisclaimerTitle')}
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-slate-600">
                {t('voluntaryDisclaimerText')}
              </p>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-emerald-200 bg-emerald-50/60 p-4">
          <div className="flex items-start gap-3">
            <Lock className="mt-0.5 h-5 w-5 shrink-0 text-[#138808]" />
            <div>
              <h2 className="text-sm font-bold text-[#0F1E3D]">
                {t('privacyThresholdTitle')}
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-slate-700">
                {t('privacyThresholdText')}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <p className="text-xs font-semibold text-slate-500 uppercase">
            {t('statTotalResponses')}
          </p>
          <p className="font-display mt-2 text-3xl font-bold text-[#0F1E3D]">
            {insights.total_responses.toLocaleString()}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <p className="text-xs font-semibold text-slate-500 uppercase">
            {t('statStatesRepresented')}
          </p>
          <p className="font-display mt-2 text-3xl font-bold text-[#0F1E3D]">
            {insights.states_represented.toLocaleString()}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <p className="text-xs font-semibold text-slate-500 uppercase">
            {language === 'hi' ? 'गोपनीयता सीमा पूरी करने वाले राज्य (≥5)' : 'States Meeting Privacy Threshold (≥5)'}
          </p>
          <p className="font-display mt-2 text-3xl font-bold text-[#0F1E3D]">
            {insights.states_meeting_threshold.toLocaleString()}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <p className="text-xs font-semibold text-slate-500 uppercase">
            {t('statExperiencesShared')}
          </p>
          <p className="font-display mt-2 text-3xl font-bold text-[#138808]">
            {insights.experiences_shared.toLocaleString()}
          </p>
        </div>
      </div>

      {/* Category Averages Chart (All 7 Dimensions) */}
      <section className="mt-8 rounded-3xl border border-slate-200 bg-white p-6 shadow-xs">
        <h2 className="font-display text-lg font-bold text-[#0F1E3D]">
          {t('categoryOverviewTitle')}
        </h2>
        <p className="mt-1 text-xs text-slate-500">
          {language === 'hi'
            ? '1 (न्यूनतम सकारात्मक अनुभव) से 5 (उच्चतम सकारात्मक अनुभव) तक औसत'
            : 'Aggregated national averages across 1–5 scale items (not separated by state)'}
        </p>

        <div className="mt-6 h-80 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={categoryAverages}
              layout="vertical"
              margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" horizontal={false} />
              <XAxis type="number" domain={[0, 5]} ticks={[0, 1, 2, 3, 4, 5]} tick={{ fontSize: 12 }} />
              <YAxis
                type="category"
                dataKey="category"
                width={185}
                tick={{ fontSize: 12, fill: '#0F1E3D' }}
              />
              <Tooltip
                formatter={(value: number) => [`${value} / 5`, language === 'hi' ? 'औसत' : 'Average']}
                contentStyle={{ borderRadius: 12, borderColor: '#e2e8f0' }}
              />
              <Bar dataKey="average" radius={[0, 8, 8, 0]} barSize={22}>
                {categoryAverages.map((_, idx) => (
                  <Cell
                    key={idx}
                    fill={idx % 3 === 0 ? '#EA7C1D' : idx % 3 === 1 ? '#0F1E3D' : '#138808'}
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>

      {/* Freedom of Expression & Learning Flexibility */}
      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        {/* Freedom of Expression */}
        <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs">
          <h2 className="font-display text-lg font-bold text-[#0F1E3D]">
            {t('freedomStatsTitle')}
          </h2>
          <p className="mt-1 text-xs text-slate-500">
            {SURVEY_QUESTIONS.find((q) => q.id === 'fe_1')?.prompt[language]}
          </p>
          <div className="mt-4 h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={freedomScaleData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                <XAxis dataKey="rating" tick={{ fontSize: 11 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                <Tooltip contentStyle={{ borderRadius: 12 }} />
                <Bar dataKey="count" fill="#EA7C1D" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="mt-6 border-t border-slate-100 pt-4">
            <p className="text-xs font-semibold text-[#0F1E3D]">
              {SURVEY_QUESTIONS.find((q) => q.id === 'fe_2')?.prompt[language]}
            </p>
            <div className="mt-3 space-y-2">
              {freedomChoiceData.map((row) => {
                const total = freedomChoiceData.reduce((acc, r) => acc + r.count, 0);
                const pct = total > 0 ? Math.round((row.count / total) * 100) : 0;
                return (
                  <div key={row.name} className="text-xs">
                    <div className="flex justify-between text-slate-700">
                      <span>{row.name}</span>
                      <span className="font-semibold">
                        {row.count} ({pct}%)
                      </span>
                    </div>
                    <div className="mt-1 h-2 overflow-hidden rounded-full bg-slate-100">
                      <div
                        className="h-full rounded-full bg-[#0F1E3D]"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Learning Flexibility */}
        <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs">
          <h2 className="font-display text-lg font-bold text-[#0F1E3D]">
            {t('flexibilityStatsTitle')}
          </h2>
          <p className="mt-1 text-xs text-slate-500">
            {SURVEY_QUESTIONS.find((q) => q.id === 'lf_1')?.prompt[language]}
          </p>
          <div className="mt-4 h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={flexibilityScaleData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                <XAxis dataKey="rating" tick={{ fontSize: 11 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                <Tooltip contentStyle={{ borderRadius: 12 }} />
                <Bar dataKey="count" fill="#138808" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="mt-6 border-t border-slate-100 pt-4">
            <p className="text-xs font-semibold text-[#0F1E3D]">
              {SURVEY_QUESTIONS.find((q) => q.id === 'lf_2')?.prompt[language]}
            </p>
            <div className="mt-3 space-y-2">
              {flexibilityChoiceData.map((row) => {
                const total = flexibilityChoiceData.reduce((acc, r) => acc + r.count, 0);
                const pct = total > 0 ? Math.round((row.count / total) * 100) : 0;
                return (
                  <div key={row.name} className="text-xs">
                    <div className="flex justify-between text-slate-700">
                      <span>{row.name}</span>
                      <span className="font-semibold">
                        {row.count} ({pct}%)
                      </span>
                    </div>
                    <div className="mt-1 h-2 overflow-hidden rounded-full bg-slate-100">
                      <div
                        className="h-full rounded-full bg-[#138808]"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      </div>

      {/* Student Participation Statistics */}
      <section className="mt-8 rounded-3xl border border-slate-200 bg-white p-6 shadow-xs">
        <h2 className="font-display text-lg font-bold text-[#0F1E3D]">
          {t('participationStatsTitle')}
        </h2>
        <div className="mt-4 grid gap-6 lg:grid-cols-2">
          <div>
            <p className="text-xs text-slate-500">
              {SURVEY_QUESTIONS.find((q) => q.id === 'pd_1')?.prompt[language]}
            </p>
            <div className="mt-4 h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={participationScaleData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                  <XAxis dataKey="rating" tick={{ fontSize: 11 }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                  <Tooltip contentStyle={{ borderRadius: 12 }} />
                  <Bar dataKey="count" fill="#0F1E3D" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="flex flex-col justify-center">
            <p className="text-xs font-semibold text-[#0F1E3D]">
              {SURVEY_QUESTIONS.find((q) => q.id === 'pd_2')?.prompt[language]}
            </p>
            <div className="mt-4 space-y-3">
              {participationChoiceData.map((row) => {
                const total = participationChoiceData.reduce((acc, r) => acc + r.count, 0);
                const pct = total > 0 ? Math.round((row.count / total) * 100) : 0;
                return (
                  <div key={row.name} className="text-xs">
                    <div className="flex justify-between text-slate-700">
                      <span>{row.name}</span>
                      <span className="font-semibold">
                        {row.count} ({pct}%)
                      </span>
                    </div>
                    <div className="mt-1 h-2.5 overflow-hidden rounded-full bg-slate-100">
                      <div
                        className="h-full rounded-full bg-[#EA7C1D]"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* State-wise Response Counts (Strictly Neutral Participation Volume, >= 5 threshold) */}
      <section className="mt-8 rounded-3xl border border-slate-200 bg-white p-6 shadow-xs">
        <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-display flex items-center gap-2 text-lg font-bold text-[#0F1E3D]">
              <MapPin className="h-5 w-5 text-[#0F1E3D]" />
              {t('stateParticipationTitle')}
            </h2>
            <p className="mt-1 text-xs text-slate-500">{t('stateParticipationNote')}</p>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700">
            <ShieldCheck className="h-3.5 w-3.5 text-[#138808]" />
            n ≥ {insights.privacy_threshold}
          </span>
        </div>

        {stateChartData.length === 0 ? (
          <div className="mt-6 flex items-center gap-2.5 rounded-2xl border border-slate-200 bg-slate-50 p-5 text-sm text-slate-600">
            <AlertCircle className="h-5 w-5 shrink-0 text-slate-500" />
            <span>{t('noStatesAboveThreshold')}</span>
          </div>
        ) : (
          <div className="mt-6 h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stateChartData} margin={{ top: 10, right: 20, left: 0, bottom: 20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                <XAxis dataKey="state" tick={{ fontSize: 12, fill: '#0F1E3D' }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                <Tooltip
                  formatter={(value: number) => [`${value} ${t('responsesLabel')}`, 'Participation']}
                  contentStyle={{ borderRadius: 12 }}
                />
                <Bar dataKey="count" fill="#334155" radius={[8, 8, 0, 0]} barSize={44} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}

        {insights.below_threshold_count > 0 && (
          <p className="mt-4 rounded-xl bg-slate-50 px-4 py-2.5 text-xs text-slate-600">
            <strong>{insights.below_threshold_count}</strong> {t('belowThresholdNote')}.
          </p>
        )}
      </section>
    </div>
  );
};
