import React from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, BookOpenCheck, Compass, Scale, ShieldCheck } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

export const AboutPage: React.FC = () => {
  const { language, t } = useLanguage();
  const isHi = language === 'hi';

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 sm:py-14">
      <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-10">
        <div className="inline-flex items-center gap-2 rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-[#0F1E3D]">
          <Compass className="h-3.5 w-3.5 text-[#EA7C1D]" />
          <span>{t('navAbout')}</span>
        </div>

        <h1 className="font-display mt-4 text-3xl font-bold text-[#0F1E3D]">
          {t('aboutTitle')}
        </h1>

        {/* Clear Independent Initiative Notice */}
        <div className="mt-6 rounded-2xl border border-amber-200 bg-amber-50/70 p-4 text-sm leading-relaxed text-amber-950">
          <strong>{isHi ? 'महत्वपूर्ण सूचना:' : 'Important Notice:'}</strong>{' '}
          {isHi
            ? 'स्टूडेंटवॉयस इंडिया एक स्वतंत्र, गैर-दलीय छात्र फीडबैक पहल है। यह कोई आधिकारिक सरकारी सर्वेक्षण नहीं है और किसी भी राजनीतिक दल, सरकारी मंत्रालय या व्यावसायिक संगठन से संबद्ध नहीं है।'
            : 'StudentVoice India is an independent, non-partisan student feedback initiative. It is not an official government survey and is not affiliated with any political party, ministry, or partisan organization.'}
        </div>

        <div className="mt-8 space-y-8 text-sm leading-relaxed text-slate-700 sm:text-base">
          <section>
            <h2 className="font-display flex items-center gap-2 text-lg font-bold text-[#0F1E3D]">
              <BookOpenCheck className="h-5 w-5 text-[#EA7C1D]" />
              {isHi ? 'स्टूडेंटवॉयस इंडिया क्यों बनाया गया है' : 'Why StudentVoice India Exists'}
            </h2>
            <p className="mt-2">
              {isHi
                ? 'भारत के विभिन्न राज्यों, स्कूलों और कॉलेजों में छात्रों के दैनिक अनुभव बहुत अलग-अलग होते हैं। स्टूडेंटवॉयस इंडिया छात्रों को अपनी कक्षा की स्वतंत्रता, रचनात्मक अवसर, परीक्षा के दबाव और संस्थान में भागीदारी के बारे में बिना किसी डर या पक्षपात के अपने अनुभव साझा करने के लिए एक शांत, सुरक्षित और सम्मानजनक मंच प्रदान करता है।'
                : 'Across India’s diverse states, schools, and colleges, student realities vary widely. StudentVoice India exists to give students a calm, respectful, and non-partisan space to share how they experience expression, classroom independence, learning flexibility, exam pressure, and campus participation.'}
            </p>
          </section>

          <section>
            <h2 className="font-display flex items-center gap-2 text-lg font-bold text-[#0F1E3D]">
              <Scale className="h-5 w-5 text-[#0F1E3D]" />
              {isHi ? 'हम कौन-सा फीडबैक एकत्र करते हैं' : 'What Feedback We Collect'}
            </h2>
            <p className="mt-2">
              {isHi
                ? 'हम सात प्रमुख शैक्षणिक आयामों पर संतुलित प्रश्न पूछते हैं: अभिव्यक्ति की स्वतंत्रता, कक्षा में स्वतंत्रता, सीखने का लचीलापन, रचनात्मकता और नवाचार, परीक्षा का दबाव, शिक्षक-छात्र संबंध और निर्णयों में भागीदारी। साथ ही, आप चाहें तो अपना राज्य, शिक्षा स्तर और संक्षिप्त लिखित अनुभव साझा कर सकते हैं—हर प्रश्न पूरी तरह वैकल्पिक है।'
                : 'We ask balanced, non-leading questions across seven themes: freedom of expression, classroom independence, learning flexibility, creativity and innovation, examination pressure, teacher-student relationships, and participation in school decisions. Optional context (State/UT, education stage, institution type) and an optional written reflection may also be shared.'}
            </p>
          </section>

          <section>
            <h2 className="font-display flex items-center gap-2 text-lg font-bold text-[#0F1E3D]">
              <ShieldCheck className="h-5 w-5 text-[#138808]" />
              {isHi ? 'फीडबैक का विश्लेषण और गोपनीयता सुरक्षा' : 'How Feedback Is Analyzed & Privacy Protected'}
            </h2>
            <p className="mt-2">
              {isHi
                ? 'सार्वजनिक अंतर्दृष्टि पृष्ठ पर केवल समग्र आँकड़े दिखाए जाते हैं। किसी भी राज्य का डेटा तब तक अलग से नहीं दिखाया जाता जब तक वहाँ से कम से कम 5 प्रतिक्रियाएँ न आ जाएँ। सभी लिखित कहानियाँ तब तक निजी रहती हैं जब तक मॉडरेटर यह जांच न कर लें कि उनमें कोई नाम, स्कूल का नाम या व्यक्तिगत संपर्क विवरण शामिल नहीं है।'
                : 'Public insights display only aggregated counts and distributions—never individual rows. State-level counts appear only once a state or union territory reaches at least 5 responses, and we never rank or grade states. All written stories stay private until moderators verify that no personal or institutional identifiers are exposed.'}
            </p>
          </section>

          <section>
            <h2 className="font-display flex items-center gap-2 text-lg font-bold text-[#0F1E3D]">
              <AlertCircle className="h-5 w-5 text-amber-600" />
              {isHi ? 'सर्वेक्षण की सीमाएँ' : 'Limitations of the Survey'}
            </h2>
            <p className="mt-2">
              {isHi
                ? 'यह एक स्वैच्छिक ऑनलाइन पहल है, न कि वैज्ञानिक रूप से यादृच्छिक (random) राष्ट्रीय जनमत सर्वेक्षण। जिन छात्रों के पास इंटरनेट की सुविधा है और जिन्होंने स्वेच्छा से भाग लिया, परिणाम उन्हीं के अनुभवों को दर्शाते हैं। इन आँकड़ों को पूरे देश या किसी राज्य के सभी छात्रों का पूर्ण प्रतिनिधित्व नहीं माना जाना चाहिए।'
                : 'This is a voluntary, self-selected online feedback survey—not a scientifically representative probability poll. Responses depend on internet access and voluntary participation, so insights should be read as perspectives from participating students rather than definitive national or state-wide measurements.'}
            </p>
          </section>
        </div>

        <div className="mt-10 flex flex-wrap gap-3 border-t border-slate-100 pt-6">
          <Link
            to="/basic-info"
            className="rounded-xl bg-[#0F1E3D] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#19305E]"
          >
            {t('heroCtaPrimary')}
          </Link>
          <Link
            to="/privacy"
            className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            {t('navPrivacy')}
          </Link>
        </div>
      </div>
    </div>
  );
};
