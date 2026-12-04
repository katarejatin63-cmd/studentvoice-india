import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, ShieldAlert, SkipForward } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useSurveyDraft } from '../context/SurveyDraftContext';
import {
  EDUCATION_LEVELS,
  INDIAN_STATES_AND_UTS,
  SCHOOL_TYPES,
} from '../data/indianStates';
import type { EducationLevel, Language, SchoolType } from '../types/survey';

export const BasicInfoPage: React.FC = () => {
  const navigate = useNavigate();
  const { language, setLanguage, t } = useLanguage();
  const { basicInfo, setBasicInfo } = useSurveyDraft();

  const handleLanguagePick = (lang: Language) => {
    setBasicInfo((prev) => ({ ...prev, preferred_language: lang }));
    setLanguage(lang);
  };

  const handleSkipAll = () => {
    setBasicInfo({
      state: '',
      education_level: '',
      school_type: '',
      preferred_language: language,
    });
    navigate('/feedback');
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 sm:py-14">
      <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-10">
        <div className="inline-flex items-center gap-2 rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-[#0F1E3D]">
          <span className="h-2 w-2 rounded-full bg-[#138808]" />
          <span>{t('basicInfoStepLabel')}</span>
        </div>

        <h1 className="font-display mt-4 text-2xl font-bold text-[#0F1E3D] sm:text-3xl">
          {t('basicInfoTitle')}
        </h1>
        <p className="mt-2.5 text-sm leading-relaxed text-slate-600 sm:text-base">
          {t('basicInfoSubtitle')}
        </p>

        {/* Zero Personal Data Guarantee */}
        <div className="mt-6 rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4">
          <div className="flex items-start gap-3">
            <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-[#138808]" />
            <div>
              <h2 className="text-sm font-bold text-[#0F1E3D]">{t('neverCollectTitle')}</h2>
              <p className="mt-1 text-xs leading-relaxed text-slate-700 sm:text-sm">
                {t('neverCollectList')}
              </p>
            </div>
          </div>
        </div>

        <div className="mt-8 space-y-6">
          {/* Preferred Language */}
          <div>
            <label className="block text-sm font-semibold text-[#0F1E3D]">
              {t('basicInfoLangLabel')}
            </label>
            <div className="mt-2 grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => handleLanguagePick('en')}
                className={`rounded-xl border px-4 py-3 text-sm font-semibold transition-all ${
                  (basicInfo.preferred_language || language) === 'en'
                    ? 'border-[#0F1E3D] bg-[#0F1E3D] text-white shadow-xs'
                    : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                }`}
              >
                English
              </button>
              <button
                type="button"
                onClick={() => handleLanguagePick('hi')}
                className={`rounded-xl border px-4 py-3 text-sm font-semibold transition-all ${
                  (basicInfo.preferred_language || language) === 'hi'
                    ? 'border-[#0F1E3D] bg-[#0F1E3D] text-white shadow-xs'
                    : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                }`}
              >
                हिन्दी (Hindi)
              </button>
            </div>
          </div>

          {/* State / UT */}
          <div>
            <label htmlFor="svi-state" className="block text-sm font-semibold text-[#0F1E3D]">
              {t('basicInfoStateLabel')}
            </label>
            <select
              id="svi-state"
              value={basicInfo.state}
              onChange={(e) => setBasicInfo((prev) => ({ ...prev, state: e.target.value }))}
              className="mt-2 w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm text-[#0F1E3D] focus:border-[#0F1E3D] focus:ring-2 focus:ring-[#0F1E3D]/15 focus:outline-none"
            >
              <option value="">{t('basicInfoStatePlaceholder')}</option>
              {INDIAN_STATES_AND_UTS.map((s) => (
                <option key={s.value} value={s.value}>
                  {s.label[language]}
                </option>
              ))}
            </select>
          </div>

          {/* Education Level */}
          <div>
            <label htmlFor="svi-education" className="block text-sm font-semibold text-[#0F1E3D]">
              {t('basicInfoEduLabel')}
            </label>
            <select
              id="svi-education"
              value={basicInfo.education_level}
              onChange={(e) =>
                setBasicInfo((prev) => ({
                  ...prev,
                  education_level: e.target.value as EducationLevel | '',
                }))
              }
              className="mt-2 w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm text-[#0F1E3D] focus:border-[#0F1E3D] focus:ring-2 focus:ring-[#0F1E3D]/15 focus:outline-none"
            >
              <option value="">{t('basicInfoEduPlaceholder')}</option>
              {EDUCATION_LEVELS.map((ed) => (
                <option key={ed.value} value={ed.value}>
                  {ed.label[language]}
                </option>
              ))}
            </select>
          </div>

          {/* School / Institution Type */}
          <div>
            <label htmlFor="svi-school-type" className="block text-sm font-semibold text-[#0F1E3D]">
              {t('basicInfoSchoolLabel')}
            </label>
            <select
              id="svi-school-type"
              value={basicInfo.school_type}
              onChange={(e) =>
                setBasicInfo((prev) => ({
                  ...prev,
                  school_type: e.target.value as SchoolType | '',
                }))
              }
              className="mt-2 w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm text-[#0F1E3D] focus:border-[#0F1E3D] focus:ring-2 focus:ring-[#0F1E3D]/15 focus:outline-none"
            >
              <option value="">{t('basicInfoSchoolPlaceholder')}</option>
              {SCHOOL_TYPES.map((st) => (
                <option key={st.value} value={st.value}>
                  {st.label[language]}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="mt-10 flex flex-col-reverse gap-3 border-t border-slate-100 pt-6 sm:flex-row sm:justify-between">
          <button
            type="button"
            onClick={handleSkipAll}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600 transition-colors hover:bg-slate-50 hover:text-[#0F1E3D]"
          >
            <SkipForward className="h-4 w-4" />
            <span>{t('skipBasicInfo')}</span>
          </button>

          <button
            type="button"
            onClick={() => navigate('/feedback')}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#0F1E3D] px-6 py-3 text-sm font-semibold text-white shadow-xs transition-all hover:bg-[#19305E]"
          >
            <span>{t('continueToSurvey')}</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
