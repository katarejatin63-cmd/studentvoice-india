import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { MessageSquareQuote, ShieldCheck } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import {
  EDUCATION_LEVELS,
  getEducationLabel,
  getSchoolTypeLabel,
  getStateLabel,
} from '../data/indianStates';
import { fetchApprovedStories } from '../services/feedbackService';
import type { PublicStory } from '../types/survey';

export const StoriesPage: React.FC = () => {
  const { language, t } = useLanguage();
  const [stories, setStories] = useState<PublicStory[]>([]);
  const [isDemo, setIsDemo] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [langFilter, setLangFilter] = useState<string>('');
  const [eduFilter, setEduFilter] = useState<string>('');

  useEffect(() => {
    let active = true;
    setLoading(true);
    fetchApprovedStories({
      language: langFilter || null,
      educationLevel: eduFilter || null,
    })
      .then((res) => {
        if (active) {
          setStories(res.stories);
          setIsDemo(res.isDemo);
          setError(null);
        }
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
  }, [langFilter, eduFilter]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-12">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-[#0F1E3D]">
            <MessageSquareQuote className="h-3.5 w-3.5 text-[#138808]" />
            <span>{t('navStories')}</span>
            {isDemo && (
              <span className="ml-1 rounded-md bg-amber-100 px-2 py-0.5 text-[11px] font-bold text-amber-900">
                DEMO PREVIEW
              </span>
            )}
          </div>
          <h1 className="font-display mt-3 text-3xl font-bold text-[#0F1E3D]">
            {t('storiesTitle')}
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm text-slate-600 sm:text-base">
            {t('storiesSubtitle')}
          </p>
        </div>

        <Link
          to="/basic-info"
          className="inline-flex shrink-0 items-center justify-center rounded-xl bg-[#0F1E3D] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#19305E]"
        >
          {t('heroCtaPrimary')}
        </Link>
      </div>

      {/* Moderation Guarantee & Filters */}
      <div className="mt-6 flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-slate-50/70 p-4 md:flex-row md:items-center">
        <div className="flex items-center gap-2.5 text-xs font-medium text-slate-700 sm:text-sm">
          <ShieldCheck className="h-5 w-5 shrink-0 text-[#138808]" />
          <span>{t('moderationShieldNote')}</span>
        </div>

        <div className="flex flex-wrap gap-3">
          <select
            aria-label={t('filterLanguageLabel')}
            value={langFilter}
            onChange={(e) => setLangFilter(e.target.value)}
            className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-[#0F1E3D]"
          >
            <option value="">{t('filterAllLanguages')}</option>
            <option value="en">English</option>
            <option value="hi">हिन्दी (Hindi)</option>
          </select>

          <select
            aria-label={t('filterEducationLabel')}
            value={eduFilter}
            onChange={(e) => setEduFilter(e.target.value)}
            className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-[#0F1E3D]"
          >
            <option value="">{t('filterAllEducation')}</option>
            {EDUCATION_LEVELS.filter((e) => e.value !== 'prefer_not_to_say').map((ed) => (
              <option key={ed.value} value={ed.value}>
                {ed.label[language]}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Stories Grid */}
      {loading ? (
        <div className="py-16 text-center text-sm text-slate-500">
          {language === 'hi' ? 'कहानियाँ लोड हो रही हैं...' : 'Loading moderated stories...'}
        </div>
      ) : error ? (
        <div className="mt-6 rounded-2xl border border-red-200 bg-red-50 p-6 text-sm text-red-900">
          {error}
        </div>
      ) : stories.length === 0 ? (
        <div className="mt-8 rounded-3xl border border-slate-200 bg-white p-10 text-center">
          <h2 className="font-display text-lg font-bold text-[#0F1E3D]">
            {t('noStoriesTitle')}
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-slate-600">
            {t('noStoriesText')}
          </p>
        </div>
      ) : (
        <div className="mt-8 grid gap-5 md:grid-cols-2">
          {stories.map((story) => (
            <article
              key={story.id}
              className="flex flex-col justify-between rounded-3xl border border-slate-200 bg-white p-6 shadow-xs transition-shadow hover:shadow-md"
            >
              <div>
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="rounded-full bg-slate-100 px-2.5 py-1 font-semibold text-[#0F1E3D]">
                    {story.state
                      ? getStateLabel(story.state, language)
                      : language === 'hi'
                      ? 'भारत'
                      : 'India'}
                  </span>
                  {story.education_level && story.education_level !== 'prefer_not_to_say' && (
                    <span className="rounded-full bg-orange-50 px-2.5 py-1 font-medium text-amber-900">
                      {getEducationLabel(story.education_level, language)}
                    </span>
                  )}
                  {story.school_type && story.school_type !== 'prefer_not_to_say' && (
                    <span className="rounded-full bg-emerald-50 px-2.5 py-1 font-medium text-emerald-900">
                      {getSchoolTypeLabel(story.school_type, language)}
                    </span>
                  )}
                </div>

                <blockquote className="mt-4 text-sm leading-relaxed text-slate-800 sm:text-base">
                  “{story.optional_comment}”
                </blockquote>
              </div>

              <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-3 text-xs text-slate-500">
                <span>{story.submitted_month}</span>
                <span>{story.preferred_language === 'hi' ? 'हिन्दी' : 'English'}</span>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
};
