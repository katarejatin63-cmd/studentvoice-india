import React from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../../context/LanguageContext';

export const Footer: React.FC = () => {
  const { t } = useLanguage();

  return (
    <footer className="border-t border-slate-200 bg-slate-50/70">
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <div className="grid gap-8 md:grid-cols-3">
          <div>
            <div className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-[#EA7C1D]" />
              <span className="h-2 w-2 rounded-full bg-[#0F1E3D]" />
              <span className="h-2 w-2 rounded-full bg-[#138808]" />
              <span className="font-display text-base font-bold text-[#0F1E3D]">
                {t('brandName')}
              </span>
            </div>
            <p className="mt-2.5 text-sm leading-relaxed text-slate-600">{t('tagline')}</p>
          </div>

          <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-slate-600 md:justify-center">
            <Link to="/feedback" className="hover:text-[#0F1E3D]">
              {t('navFeedback')}
            </Link>
            <Link to="/basic-info" className="hover:text-[#0F1E3D]">
              {t('basicInfoStepLabel')}
            </Link>
            <Link to="/insights" className="hover:text-[#0F1E3D]">
              {t('navInsights')}
            </Link>
            <Link to="/stories" className="hover:text-[#0F1E3D]">
              {t('navStories')}
            </Link>
            <Link to="/about" className="hover:text-[#0F1E3D]">
              {t('navAbout')}
            </Link>
            <Link to="/privacy" className="hover:text-[#0F1E3D]">
              {t('navPrivacy')}
            </Link>
          </div>

          <div className="text-xs leading-relaxed text-slate-500 md:text-right">
            <p className="font-medium text-slate-700">{t('footerInitiativeNote')}</p>
            <p className="mt-1.5">{t('footerRights')}</p>
          </div>
        </div>
      </div>
    </footer>
  );
};
