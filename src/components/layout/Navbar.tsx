import React, { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Globe, Menu, ShieldCheck, X } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';

export const Navbar: React.FC = () => {
  const { language, setLanguage, t } = useLanguage();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems = [
    { to: '/', label: t('navHome') },
    { to: '/feedback', label: t('navFeedback') },
    { to: '/insights', label: t('navInsights') },
    { to: '/stories', label: t('navStories') },
    { to: '/about', label: t('navAbout') },
    { to: '/privacy', label: t('navPrivacy') },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/95 backdrop-blur-md">
      <div className="tricolor-bar h-1 w-full" aria-hidden="true" />
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5 sm:px-6">
        <Link
          to="/"
          className="flex items-center gap-2.5 text-[#0F1E3D] transition-opacity hover:opacity-90"
          onClick={() => setMobileOpen(false)}
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 shadow-xs">
            <span className="flex flex-col gap-0.5" aria-hidden="true">
              <span className="h-1 w-4 rounded-full bg-[#EA7C1D]" />
              <span className="h-1 w-4 rounded-full bg-[#0F1E3D]" />
              <span className="h-1 w-4 rounded-full bg-[#138808]" />
            </span>
          </span>
          <div className="leading-tight">
            <span className="font-display block text-base font-bold tracking-tight text-[#0F1E3D] sm:text-lg">
              {t('brandName')}
            </span>
            <span className="hidden text-[11px] font-medium text-slate-500 sm:block">
              {language === 'hi' ? 'स्वतंत्र छात्र मंच' : 'National Student Feedback'}
            </span>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden items-center gap-1 lg:flex" aria-label="Primary navigation">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) =>
                `rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-[#0F1E3D]/8 text-[#0F1E3D] font-semibold'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-[#0F1E3D]'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        {/* Right Controls */}
        <div className="flex items-center gap-2">
          <div
            className="inline-flex items-center rounded-xl border border-slate-200 bg-slate-50 p-0.5"
            role="group"
            aria-label="Language switcher"
          >
            <Globe className="ml-2 mr-1 hidden h-3.5 w-3.5 text-slate-500 sm:block" aria-hidden="true" />
            <button
              type="button"
              onClick={() => setLanguage('en')}
              className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition-all ${
                language === 'en'
                  ? 'bg-[#0F1E3D] text-white shadow-xs'
                  : 'text-slate-600 hover:text-[#0F1E3D]'
              }`}
            >
              EN
            </button>
            <button
              type="button"
              onClick={() => setLanguage('hi')}
              className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition-all ${
                language === 'hi'
                  ? 'bg-[#0F1E3D] text-white shadow-xs'
                  : 'text-slate-600 hover:text-[#0F1E3D]'
              }`}
            >
              हिंदी
            </button>
          </div>

          <Link
            to="/admin"
            className="hidden items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:border-slate-300 hover:bg-slate-50 sm:inline-flex"
          >
            <ShieldCheck className="h-3.5 w-3.5 text-[#0F1E3D]" />
            {t('navAdmin')}
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            className="inline-flex items-center justify-center rounded-xl border border-slate-200 p-2 text-slate-700 hover:bg-slate-50 lg:hidden"
            aria-label="Toggle navigation menu"
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Nav */}
      {mobileOpen && (
        <nav
          className="border-t border-slate-200 bg-white px-4 py-3 lg:hidden"
          aria-label="Mobile navigation"
        >
          <div className="flex flex-col gap-1">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-[#0F1E3D] text-white'
                      : 'text-slate-700 hover:bg-slate-100'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
            <NavLink
              to="/admin"
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) =>
                `mt-1 flex items-center gap-2 rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm font-medium ${
                  isActive ? 'bg-[#0F1E3D] text-white' : 'text-slate-700 hover:bg-slate-50'
                }`
              }
            >
              <ShieldCheck className="h-4 w-4" />
              {t('navAdmin')}
            </NavLink>
          </div>
        </nav>
      )}
    </header>
  );
};
