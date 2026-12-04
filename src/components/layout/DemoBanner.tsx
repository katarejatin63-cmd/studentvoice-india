import React from 'react';
import { FlaskConical } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { isSupabaseConfigured } from '../../lib/supabase';

export const DemoBanner: React.FC = () => {
  const { t } = useLanguage();

  if (isSupabaseConfigured) return null;

  return (
    <div
      role="status"
      className="border-b border-amber-200 bg-amber-50/90 px-4 py-2.5 text-amber-950"
    >
      <div className="mx-auto flex max-w-6xl items-start gap-2.5 text-xs sm:text-sm">
        <FlaskConical className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" aria-hidden="true" />
        <p className="leading-relaxed">
          <span className="font-semibold">{t('demoBannerTitle')}:</span>{' '}
          <span className="text-amber-900">{t('demoBannerText')}</span>
        </p>
      </div>
    </div>
  );
};
