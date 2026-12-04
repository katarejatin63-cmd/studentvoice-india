import React from 'react';
import { Link } from 'react-router-dom';
import { Check, EyeOff, Lock, Server, Shield } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

export const PrivacyPage: React.FC = () => {
  const { language, t } = useLanguage();
  const isHi = language === 'hi';

  const notCollected = isHi
    ? [
        'पूरा नाम या उपनाम',
        'मोबाइल नंबर या व्हाट्सएप नंबर',
        'ईमेल पता',
        'स्कूल, कॉलेज या कोचिंग का नाम',
        'घर का पता, पिन कोड या जीपीएस लोकेशन',
        'जन्मतिथि, आधार या रोल नंबर',
        'विज्ञापन कुकीज़ या थर्ड-पार्टी ट्रैकर',
      ]
    : [
        'Full name or username',
        'Phone or WhatsApp number',
        'Email address',
        'School, college, or coaching institute name',
        'Exact home address, PIN code, or GPS location',
        'Date of birth, student ID, or government ID',
        'Advertising cookies, analytics trackers, or public profiles',
      ];

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 sm:py-14">
      <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-10">
        <div className="inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-[#138808]">
          <Shield className="h-3.5 w-3.5" />
          <span>{t('navPrivacy')}</span>
        </div>

        <h1 className="font-display mt-4 text-3xl font-bold text-[#0F1E3D]">
          {t('privacyTitle')}
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
          {isHi
            ? 'आपकी सुरक्षा और गोपनीयता हमारी सर्वोच्च प्राथमिकता है। यह मंच शुरू से ही कम-से-कम जानकारी एकत्र करने (Identity-Minimizing by Design) के सिद्धांत पर बनाया गया है।'
            : 'Your safety and anonymity come first. StudentVoice India is engineered to be identity-minimizing by design—we only ask for what is strictly needed to understand broad educational experiences.'}
        </p>

        {/* Not Collected Card */}
        <div className="mt-8 rounded-2xl border border-slate-200 bg-slate-50/70 p-6">
          <h2 className="font-display flex items-center gap-2 text-base font-bold text-[#0F1E3D]">
            <EyeOff className="h-5 w-5 text-[#EA7C1D]" />
            {isHi ? 'हम यह जानकारी कभी नहीं माँगते या सहेजते' : 'What We Never Ask For or Store'}
          </h2>
          <ul className="mt-4 grid gap-2.5 sm:grid-cols-2">
            {notCollected.map((item) => (
              <li key={item} className="flex items-center gap-2.5 text-sm text-slate-700">
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-[#138808]">
                  <Check className="h-3.5 w-3.5" />
                </span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-8 space-y-6 text-sm leading-relaxed text-slate-700 sm:text-base">
          <div className="rounded-2xl border border-slate-200 p-5">
            <h3 className="font-display flex items-center gap-2 text-base font-bold text-[#0F1E3D]">
              <Lock className="h-4 w-4 text-[#0F1E3D]" />
              {isHi ? 'व्यक्तिगत प्रतिक्रियाएँ सार्वजनिक नहीं होतीं' : 'Individual Responses Are Never Exposed'}
            </h3>
            <p className="mt-2 text-sm text-slate-600">
              {isHi
                ? 'डेटाबेस में सख्त Row Level Security (RLS) लागू है। कोई भी सार्वजनिक विज़िटर व्यक्तिगत पंक्तियों को पढ़ नहीं सकता। केवल समग्र आँकड़े (जैसे कुल संख्या और प्रतिशत) और मॉडरेटर द्वारा स्वीकृत कहानियाँ ही सार्वजनिक रूप से दिखाई जाती हैं।'
                : 'Strict database Row Level Security ensures public visitors cannot query individual survey rows. Only aggregate totals and moderator-approved written stories (with identifying details removed) are ever visible.'}
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 p-5">
            <h3 className="font-display flex items-center gap-2 text-base font-bold text-[#0F1E3D]">
              <Server className="h-4 w-4 text-[#138808]" />
              {isHi ? 'कहानियों की समीक्षा और डेटा हटाना' : 'Moderation & Data Removal'}
            </h3>
            <p className="mt-2 text-sm text-slate-600">
              {isHi
                ? 'हर लिखित टिप्पणी पहले "लंबित (Pending)" स्थिति में रहती है। यदि किसी छात्र ने अनजाने में अपना नाम, स्कूल या फोन नंबर लिख दिया हो, तो मॉडरेटर उसे प्रकाशित नहीं करते या डेटाबेस से स्थायी रूप से हटा देते हैं।'
                : 'Every written reflection enters a private moderation queue first. If a student accidentally includes a name, school, email, or phone number, moderators reject or permanently delete that submission so identifying details are never published.'}
            </p>
          </div>
        </div>

        <div className="mt-8 flex flex-wrap gap-3 border-t border-slate-100 pt-6">
          <Link
            to="/basic-info"
            className="rounded-xl bg-[#0F1E3D] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#19305E]"
          >
            {t('heroCtaPrimary')}
          </Link>
          <Link
            to="/insights"
            className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            {t('navInsights')}
          </Link>
        </div>
      </div>
    </div>
  );
};
