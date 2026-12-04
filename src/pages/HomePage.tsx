import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BarChart3,
  BookOpen,
  Compass,
  EyeOff,
  FileText,
  Lightbulb,
  MapPin,
  MessageSquareHeart,
  Scale,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { SURVEY_CATEGORIES } from '../data/surveyQuestions';
import { fetchPublicInsights } from '../services/feedbackService';
import type { PublicInsights } from '../types/survey';

const CATEGORY_ICONS = [
  Scale,
  Compass,
  BookOpen,
  Lightbulb,
  FileText,
  Users,
  MessageSquareHeart,
];

export const HomePage: React.FC = () => {
  const { language, t } = useLanguage();
  const [insights, setInsights] = useState<PublicInsights | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    fetchPublicInsights()
      .then((data) => {
        if (active) setInsights(data);
      })
      .catch(() => {
        if (active) setInsights(null);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const isDemo = insights?.is_demo_data ?? false;

  return (
    <div>
      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-slate-100 bg-gradient-to-b from-slate-50/70 via-white to-white">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24">
          <div className="mx-auto max-w-3xl text-center">
            <div className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-1.5 text-xs font-semibold tracking-wide text-[#0F1E3D] shadow-xs">
              <span className="h-2 w-2 rounded-full bg-[#EA7C1D]" />
              <span>{t('heroBadge')}</span>
              <span className="h-2 w-2 rounded-full bg-[#138808]" />
            </div>

            <h1 className="font-display mt-6 text-4xl font-extrabold tracking-tight text-[#0F1E3D] sm:text-5xl lg:text-6xl">
              {t('heroTitle')}
            </h1>

            <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg">
              {t('heroSubtitle')}
            </p>

            <div className="mt-8 flex flex-col items-center justify-center gap-3.5 sm:flex-row">
              <Link
                to="/basic-info"
                className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-[#0F1E3D] px-7 py-3.5 text-sm font-semibold text-white shadow-sm transition-all hover:bg-[#19305E] sm:w-auto"
              >
                <span>{t('heroCtaPrimary')}</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/insights"
                className="inline-flex w-full items-center justify-center gap-2 rounded-2xl border border-slate-300 bg-white px-7 py-3.5 text-sm font-semibold text-[#0F1E3D] shadow-xs transition-all hover:border-slate-400 hover:bg-slate-50 sm:w-auto"
              >
                <BarChart3 className="h-4 w-4 text-[#EA7C1D]" />
                <span>{t('heroCtaSecondary')}</span>
              </Link>
            </div>
          </div>

          {/* Live / Demo-labelled Statistics */}
          <div className="mx-auto mt-14 grid max-w-4xl gap-4 sm:grid-cols-3">
            <div className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xs transition-shadow hover:shadow-md">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold tracking-wide text-slate-500 uppercase">
                  {t('statTotalResponses')}
                </span>
                <Users className="h-4 w-4 text-[#EA7C1D]" />
              </div>
              <p className="font-display mt-3 text-3xl font-bold text-[#0F1E3D]">
                {loading || !insights ? '—' : insights.total_responses.toLocaleString()}
              </p>
              {isDemo && (
                <span className="mt-1.5 inline-block rounded-md bg-amber-50 px-2 py-0.5 text-[11px] font-medium text-amber-800">
                  {t('statDemoSuffix')}
                </span>
              )}
            </div>

            <div className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xs transition-shadow hover:shadow-md">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold tracking-wide text-slate-500 uppercase">
                  {t('statStatesRepresented')}
                </span>
                <MapPin className="h-4 w-4 text-[#0F1E3D]" />
              </div>
              <p className="font-display mt-3 text-3xl font-bold text-[#0F1E3D]">
                {loading || !insights ? '—' : insights.states_represented.toLocaleString()}
              </p>
              {isDemo && (
                <span className="mt-1.5 inline-block rounded-md bg-amber-50 px-2 py-0.5 text-[11px] font-medium text-amber-800">
                  {t('statDemoSuffix')}
                </span>
              )}
            </div>

            <div className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xs transition-shadow hover:shadow-md">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold tracking-wide text-slate-500 uppercase">
                  {t('statExperiencesShared')}
                </span>
                <MessageSquareHeart className="h-4 w-4 text-[#138808]" />
              </div>
              <p className="font-display mt-3 text-3xl font-bold text-[#0F1E3D]">
                {loading || !insights ? '—' : insights.experiences_shared.toLocaleString()}
              </p>
              {isDemo && (
                <span className="mt-1.5 inline-block rounded-md bg-amber-50 px-2 py-0.5 text-[11px] font-medium text-amber-800">
                  {t('statDemoSuffix')}
                </span>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* 7 Survey Dimensions */}
      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="font-display text-2xl font-bold text-[#0F1E3D] sm:text-3xl">
            {t('homePillarsTitle')}
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
            {t('homePillarsSubtitle')}
          </p>
        </div>

        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {SURVEY_CATEGORIES.map((category, idx) => {
            const Icon = CATEGORY_ICONS[idx % CATEGORY_ICONS.length];
            const accentColor =
              idx % 3 === 0
                ? 'text-[#EA7C1D] bg-orange-50'
                : idx % 3 === 1
                ? 'text-[#0F1E3D] bg-slate-100'
                : 'text-[#138808] bg-emerald-50';
            return (
              <div
                key={category.id}
                className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs transition-all hover:-translate-y-0.5 hover:shadow-md"
              >
                <div className={`inline-flex rounded-xl p-2.5 ${accentColor}`}>
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="font-display mt-4 text-base font-bold text-[#0F1E3D]">
                  {category.title[language]}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  {category.description[language]}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Safety & Neutrality Section */}
      <section className="border-t border-slate-100 bg-slate-50/50">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
          <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <h2 className="font-display text-2xl font-bold text-[#0F1E3D] sm:text-3xl">
                {t('homeTrustTitle')}
              </h2>
              <p className="mt-2 text-sm text-slate-600">
                {t('tagline')}
              </p>
            </div>
            <Link
              to="/privacy"
              className="text-sm font-semibold text-[#0F1E3D] underline decoration-slate-300 underline-offset-4 hover:decoration-[#0F1E3D]"
            >
              {t('navPrivacy')} →
            </Link>
          </div>

          <div className="mt-8 grid gap-5 md:grid-cols-3">
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
              <EyeOff className="h-6 w-6 text-[#EA7C1D]" />
              <h3 className="font-display mt-4 text-base font-bold text-[#0F1E3D]">
                {t('homeTrust1Title')}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                {t('homeTrust1Desc')}
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
              <ShieldCheck className="h-6 w-6 text-[#0F1E3D]" />
              <h3 className="font-display mt-4 text-base font-bold text-[#0F1E3D]">
                {t('homeTrust2Title')}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                {t('homeTrust2Desc')}
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
              <BarChart3 className="h-6 w-6 text-[#138808]" />
              <h3 className="font-display mt-4 text-base font-bold text-[#0F1E3D]">
                {t('homeTrust3Title')}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                {t('homeTrust3Desc')}
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
