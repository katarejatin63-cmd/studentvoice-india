import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  AlertTriangle,
  CheckCircle,
  Download,
  FlaskConical,
  Lock,
  LogOut,
  RotateCcw,
  ShieldCheck,
  Trash2,
  XCircle,
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { getEducationLabel, getSchoolTypeLabel, getStateLabel } from '../data/indianStates';
import { SURVEY_CATEGORIES, SURVEY_QUESTIONS } from '../data/surveyQuestions';
import { detectPotentialPii, exportAnonymizedCsv, hasAnyPiiWarning } from '../lib/security';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import {
  checkAdminAuthorization,
  deleteFeedbackRecord,
  fetchAdminDashboardData,
  resetDemoDataInBrowser,
  signInAdmin,
  signOutAdmin,
  updateModerationStatus,
} from '../services/feedbackService';
import type { AdminDashboardSummary, FeedbackRecord, ModerationStatus } from '../types/survey';

export const AdminPage: React.FC = () => {
  const { language, t } = useLanguage();

  const [authState, setAuthState] = useState<{
    loading: boolean;
    authenticated: boolean;
    isAdmin: boolean;
    email: string | null;
    demoPreviewEnabled: boolean;
  }>({
    loading: true,
    authenticated: false,
    isAdmin: false,
    email: null,
    demoPreviewEnabled: false,
  });

  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [loggingIn, setLoggingIn] = useState(false);

  const [summary, setSummary] = useState<AdminDashboardSummary | null>(null);
  const [records, setRecords] = useState<FeedbackRecord[]>([]);
  const [dataLoading, setDataLoading] = useState(false);
  const [dataError, setDataError] = useState<string | null>(null);

  const [trendMode, setTrendMode] = useState<'daily' | 'monthly'>('daily');
  const [statusFilter, setStatusFilter] = useState<'all' | ModerationStatus>('pending');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const loadDashboard = useCallback(async () => {
    setDataLoading(true);
    setDataError(null);
    try {
      const res = await fetchAdminDashboardData();
      setSummary(res.summary);
      setRecords(res.records);
    } catch (err) {
      setDataError(err instanceof Error ? err.message : 'Failed to load dashboard data.');
    } finally {
      setDataLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!isSupabaseConfigured) {
      setAuthState({
        loading: false,
        authenticated: false,
        isAdmin: false,
        email: null,
        demoPreviewEnabled: false,
      });
      return;
    }

    checkAdminAuthorization()
      .then((res) => {
        setAuthState({
          loading: false,
          authenticated: res.authenticated,
          isAdmin: res.isAdmin,
          email: res.email,
          demoPreviewEnabled: false,
        });
        if (res.authenticated && res.isAdmin) {
          loadDashboard();
        }
      })
      .catch(() => {
        setAuthState({
          loading: false,
          authenticated: false,
          isAdmin: false,
          email: null,
          demoPreviewEnabled: false,
        });
      });

    if (!supabase) return;
    const { data: authListener } = supabase.auth.onAuthStateChange((event) => {
      if (event === 'SIGNED_OUT') {
        setSummary(null);
        setRecords([]);
        setAuthState({
          loading: false,
          authenticated: false,
          isAdmin: false,
          email: null,
          demoPreviewEnabled: false,
        });
      }
    });

    return () => {
      authListener.subscription.unsubscribe();
    };
  }, [loadDashboard]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setLoggingIn(true);
    try {
      await signInAdmin(loginEmail.trim(), loginPassword);
      const res = await checkAdminAuthorization();
      setAuthState({
        loading: false,
        authenticated: res.authenticated,
        isAdmin: res.isAdmin,
        email: res.email,
        demoPreviewEnabled: false,
      });
      if (res.authenticated && res.isAdmin) {
        await loadDashboard();
      }
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Sign in failed.');
    } finally {
      setLoggingIn(false);
    }
  };

  const handleSignOut = async () => {
    await signOutAdmin();
    setSummary(null);
    setRecords([]);
    setAuthState({
      loading: false,
      authenticated: false,
      isAdmin: false,
      email: null,
      demoPreviewEnabled: false,
    });
  };

  const handleModerate = async (id: string, status: ModerationStatus) => {
    try {
      setDataError(null);
      await updateModerationStatus(id, status);
      await loadDashboard();
    } catch (err) {
      setDataError(err instanceof Error ? err.message : 'Unable to update moderation status.');
    }
  };

  const handleDelete = async (id: string) => {
    try {
      setDataError(null);
      await deleteFeedbackRecord(id);
      setConfirmDeleteId(null);
      await loadDashboard();
    } catch (err) {
      setDataError(err instanceof Error ? err.message : 'Unable to delete submission.');
    }
  };

  const handleExportCsv = (includeComments: boolean) => {
    const csv = exportAnonymizedCsv(records, includeComments);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `studentvoice-anonymized-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const filteredRecords = useMemo(() => {
    if (statusFilter === 'all') return records;
    return records.filter((r) => r.moderation_status === statusFilter);
  }, [records, statusFilter]);

  const categoryAnalytics = useMemo(() => {
    const serverStats = summary?.question_stats;
    return SURVEY_CATEGORIES.map((cat) => {
      const scaleQ = SURVEY_QUESTIONS.find((q) => q.categoryId === cat.id && q.type === 'scale');
      if (!scaleQ) return { name: cat.title[language], avg: 0, count: 0 };

      if (serverStats && serverStats[scaleQ.id]) {
        const stat = serverStats[scaleQ.id];
        let sum = 0;
        let count = 0;
        for (const [k, cnt] of Object.entries(stat.counts)) {
          const num = Number(k);
          if (num >= 1 && num <= 5) {
            sum += num * cnt;
            count += cnt;
          }
        }
        return {
          name: cat.title[language],
          avg: count > 0 ? Number((sum / count).toFixed(2)) : 0,
          count,
        };
      }

      let sum = 0;
      let count = 0;
      for (const r of records) {
        const val = r.answers?.[scaleQ.id];
        if (typeof val === 'number' && val >= 1 && val <= 5) {
          sum += val;
          count += 1;
        }
      }
      return {
        name: cat.title[language],
        avg: count > 0 ? Number((sum / count).toFixed(2)) : 0,
        count,
      };
    });
  }, [summary, records, language]);

  if (authState.loading) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16 text-center text-sm text-slate-500">
        Verifying administrator session...
      </div>
    );
  }

  // Case 1: Backend Not Configured (Demo Mode) and user hasn't opened Demo Preview yet
  if (!isSupabaseConfigured && !authState.demoPreviewEnabled) {
    return (
      <div className="mx-auto max-w-lg px-4 py-14 sm:px-6">
        <div className="rounded-3xl border border-slate-200 bg-white p-8 shadow-sm">
          <div className="inline-flex items-center gap-2 rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-900">
            <FlaskConical className="h-3.5 w-3.5" />
            <span>Demo Mode</span>
          </div>
          <h1 className="font-display mt-4 text-2xl font-bold text-[#0F1E3D]">
            {t('adminTitle')}
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">
            Live administrator authentication requires <code className="rounded bg-slate-100 px-1.5 py-0.5 text-xs">NEXT_PUBLIC_SUPABASE_URL</code>,{' '}
            <code className="rounded bg-slate-100 px-1.5 py-0.5 text-xs">NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY</code>, and an entry in{' '}
            <code className="rounded bg-slate-100 px-1.5 py-0.5 text-xs">public.admin_users</code>.
          </p>
          <p className="mt-3 text-sm leading-relaxed text-slate-600">
            Because backend credentials are not configured, you can inspect the moderation workflow, analytics, and CSV export using local browser demo data.
          </p>

          <button
            type="button"
            onClick={() => {
              setAuthState((prev) => ({ ...prev, demoPreviewEnabled: true }));
              loadDashboard();
            }}
            className="mt-6 w-full rounded-xl bg-[#0F1E3D] px-5 py-3 text-sm font-semibold text-white hover:bg-[#19305E]"
          >
            Open Demo Admin Preview (Local Data Only)
          </button>
        </div>
      </div>
    );
  }

  // Case 2: Supabase IS Configured, user not signed in
  if (isSupabaseConfigured && !authState.authenticated) {
    return (
      <div className="mx-auto max-w-md px-4 py-14 sm:px-6">
        <div className="rounded-3xl border border-slate-200 bg-white p-8 shadow-sm">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-slate-100 text-[#0F1E3D]">
            <Lock className="h-5 w-5" />
          </div>
          <h1 className="font-display mt-4 text-2xl font-bold text-[#0F1E3D]">
            Administrator Sign In
          </h1>
          <p className="mt-1.5 text-sm text-slate-600">
            {t('adminSubtitle')}
          </p>

          <form onSubmit={handleLogin} className="mt-6 space-y-4">
            <div>
              <label htmlFor="admin-email" className="block text-xs font-semibold text-slate-700">
                Email
              </label>
              <input
                id="admin-email"
                type="email"
                required
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#0F1E3D] focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="admin-password" className="block text-xs font-semibold text-slate-700">
                Password
              </label>
              <input
                id="admin-password"
                type="password"
                required
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#0F1E3D] focus:outline-none"
              />
            </div>

            {authError && (
              <div className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-800">
                {authError}
              </div>
            )}

            <button
              type="submit"
              disabled={loggingIn}
              className="w-full rounded-xl bg-[#0F1E3D] px-5 py-3 text-sm font-semibold text-white hover:bg-[#19305E] disabled:opacity-60"
            >
              {loggingIn ? 'Signing in...' : 'Sign In'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  // Case 3: Supabase IS Configured, signed in, but NOT authorized in admin_users
  if (isSupabaseConfigured && authState.authenticated && !authState.isAdmin) {
    return (
      <div className="mx-auto max-w-lg px-4 py-14 sm:px-6">
        <div className="rounded-3xl border border-red-200 bg-white p-8 shadow-sm">
          <h1 className="font-display text-xl font-bold text-red-900">
            Administrator Authorization Required
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            Signed in as <strong>{authState.email}</strong>, but this account is not listed in{' '}
            <code className="rounded bg-slate-100 px-1.5 py-0.5 text-xs">public.admin_users</code>.
          </p>
          <button
            type="button"
            onClick={handleSignOut}
            className="mt-6 inline-flex items-center gap-2 rounded-xl border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            <LogOut className="h-4 w-4" />
            Sign Out
          </button>
        </div>
      </div>
    );
  }

  const trendData =
    trendMode === 'daily'
      ? summary?.daily_submissions ?? []
      : summary?.monthly_submissions ?? [];

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      {/* Top Bar */}
      <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-6 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-5 w-5 text-[#138808]" />
            <h1 className="font-display text-2xl font-bold text-[#0F1E3D]">
              {t('adminTitle')}
            </h1>
            {!isSupabaseConfigured && (
              <span className="rounded-md bg-amber-100 px-2 py-0.5 text-xs font-bold text-amber-900">
                DEMO PREVIEW
              </span>
            )}
          </div>
          <p className="mt-1 text-xs text-slate-500">
            {isSupabaseConfigured
              ? `Signed in as ${authState.email}`
              : 'Local browser demo dataset — changes affect only this browser.'}
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => handleExportCsv(false)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-[#0F1E3D] hover:bg-slate-50"
          >
            <Download className="h-3.5 w-3.5" />
            Export CSV (No Comments)
          </button>
          <button
            type="button"
            onClick={() => handleExportCsv(true)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#0F1E3D] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#19305E]"
          >
            <Download className="h-3.5 w-3.5" />
            Export Full Anonymized CSV
          </button>
          {!isSupabaseConfigured ? (
            <button
              type="button"
              onClick={() => {
                resetDemoDataInBrowser();
                loadDashboard();
              }}
              className="inline-flex items-center gap-1.5 rounded-xl border border-amber-300 bg-amber-50 px-3.5 py-2 text-xs font-semibold text-amber-900 hover:bg-amber-100"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset Demo Data
            </button>
          ) : (
            <button
              type="button"
              onClick={handleSignOut}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              <LogOut className="h-3.5 w-3.5" />
              Sign Out
            </button>
          )}
        </div>
      </div>

      {dataError && (
        <div className="mt-4 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-900">
          {dataError}
        </div>
      )}

      {/* Metrics Summary */}
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <p className="text-xs font-semibold text-slate-500">Total Responses</p>
          <p className="font-display mt-1 text-2xl font-bold text-[#0F1E3D]">
            {summary?.total_responses ?? 0}
          </p>
        </div>
        <div className="rounded-2xl border border-amber-200 bg-amber-50/50 p-4">
          <p className="text-xs font-semibold text-amber-800">Pending Review</p>
          <p className="font-display mt-1 text-2xl font-bold text-amber-900">
            {summary?.pending_count ?? 0}
          </p>
        </div>
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50/50 p-4">
          <p className="text-xs font-semibold text-emerald-800">Approved Stories</p>
          <p className="font-display mt-1 text-2xl font-bold text-emerald-900">
            {summary?.approved_count ?? 0}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <p className="text-xs font-semibold text-slate-500">Rejected / Private</p>
          <p className="font-display mt-1 text-2xl font-bold text-slate-700">
            {summary?.rejected_count ?? 0}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <p className="text-xs font-semibold text-slate-500">States Represented</p>
          <p className="font-display mt-1 text-2xl font-bold text-[#0F1E3D]">
            {summary?.states_represented ?? 0}
          </p>
        </div>
      </div>

      {/* Charts: Daily/Monthly & Education Level */}
      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-base font-bold text-[#0F1E3D]">
              Submissions Over Time
            </h2>
            <div className="inline-flex rounded-lg border border-slate-200 p-0.5 text-xs">
              <button
                type="button"
                onClick={() => setTrendMode('daily')}
                className={`rounded-md px-2.5 py-1 font-semibold ${
                  trendMode === 'daily' ? 'bg-[#0F1E3D] text-white' : 'text-slate-600'
                }`}
              >
                Daily
              </button>
              <button
                type="button"
                onClick={() => setTrendMode('monthly')}
                className={`rounded-md px-2.5 py-1 font-semibold ${
                  trendMode === 'monthly' ? 'bg-[#0F1E3D] text-white' : 'text-slate-600'
                }`}
              >
                Monthly
              </button>
            </div>
          </div>
          <div className="mt-4 h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={trendData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                <XAxis dataKey="period" tick={{ fontSize: 11 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                <Tooltip contentStyle={{ borderRadius: 12 }} />
                <Area
                  type="monotone"
                  dataKey="count"
                  stroke="#0F1E3D"
                  fill="#0F1E3D"
                  fillOpacity={0.12}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs">
          <h2 className="font-display text-base font-bold text-[#0F1E3D]">
            Responses by Education Level
          </h2>
          <div className="mt-4 h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={(summary?.by_education_level ?? []).map((item) => ({
                  label: getEducationLabel(item.label, language),
                  count: item.count,
                }))}
                layout="vertical"
                margin={{ left: 10, right: 20 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" horizontal={false} />
                <XAxis type="number" allowDecimals={false} tick={{ fontSize: 11 }} />
                <YAxis type="category" dataKey="label" width={170} tick={{ fontSize: 11 }} />
                <Tooltip contentStyle={{ borderRadius: 12 }} />
                <Bar dataKey="count" fill="#EA7C1D" radius={[0, 6, 6, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>

      {/* Responses by State & Survey Category Analytics */}
      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs">
          <h2 className="font-display text-base font-bold text-[#0F1E3D]">
            Responses by State / UT
          </h2>
          <div className="mt-4 max-h-64 overflow-y-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-200 text-slate-500">
                <tr>
                  <th className="py-2 font-semibold">State / UT</th>
                  <th className="py-2 text-right font-semibold">Count</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {(summary?.by_state ?? []).map((row) => (
                  <tr key={row.state}>
                    <td className="py-2 text-slate-700">{getStateLabel(row.state, language)}</td>
                    <td className="py-2 text-right font-semibold text-[#0F1E3D]">{row.count}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs">
          <h2 className="font-display text-base font-bold text-[#0F1E3D]">
            Survey Analytics (Scale Averages)
          </h2>
          <div className="mt-4 space-y-2.5">
            {categoryAnalytics.map((cat) => (
              <div key={cat.name} className="text-xs">
                <div className="flex justify-between">
                  <span className="font-medium text-slate-700">{cat.name}</span>
                  <span className="font-bold text-[#0F1E3D]">
                    {cat.avg} / 5 ({cat.count})
                  </span>
                </div>
                <div className="mt-1 h-2 overflow-hidden rounded-full bg-slate-100">
                  <div
                    className="h-full rounded-full bg-[#138808]"
                    style={{ width: `${(cat.avg / 5) * 100}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Moderation Queue */}
      <section className="mt-8 rounded-3xl border border-slate-200 bg-white p-6 shadow-xs">
        <div className="flex flex-col justify-between gap-3 border-b border-slate-100 pb-4 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-display text-lg font-bold text-[#0F1E3D]">
              Moderation Queue & Stored Submissions
            </h2>
            <p className="text-xs text-slate-500">
              Approve safe reflections for Student Stories, reject inappropriate or identifying text, or permanently delete records.
            </p>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {(['pending', 'approved', 'rejected', 'all'] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setStatusFilter(tab)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold capitalize ${
                  statusFilter === tab
                    ? 'bg-[#0F1E3D] text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>

        {dataLoading ? (
          <p className="py-8 text-center text-sm text-slate-500">Loading submissions...</p>
        ) : filteredRecords.length === 0 ? (
          <p className="py-8 text-center text-sm text-slate-500">
            No submissions in this queue view.
          </p>
        ) : (
          <div className="mt-4 space-y-4">
            {filteredRecords.map((rec) => {
              const pii = rec.optional_comment ? detectPotentialPii(rec.optional_comment) : null;
              const piiFlagged = pii ? hasAnyPiiWarning(pii) : false;

              return (
                <div
                  key={rec.id}
                  className="rounded-2xl border border-slate-200 bg-slate-50/40 p-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span
                        className={`rounded-full px-2.5 py-0.5 font-bold uppercase ${
                          rec.moderation_status === 'approved'
                            ? 'bg-emerald-100 text-emerald-900'
                            : rec.moderation_status === 'rejected'
                            ? 'bg-red-100 text-red-900'
                            : 'bg-amber-100 text-amber-900'
                        }`}
                      >
                        {rec.moderation_status}
                      </span>
                      <span className="text-slate-500">
                        {new Date(rec.created_at).toLocaleDateString()}
                      </span>
                      <span className="rounded bg-white px-2 py-0.5 text-slate-700 ring-1 ring-slate-200">
                        {getStateLabel(rec.state, 'en')}
                      </span>
                      <span className="rounded bg-white px-2 py-0.5 text-slate-700 ring-1 ring-slate-200">
                        {getEducationLabel(rec.education_level, 'en')}
                      </span>
                      <span className="rounded bg-white px-2 py-0.5 text-slate-700 ring-1 ring-slate-200">
                        {getSchoolTypeLabel(rec.school_type, 'en')}
                      </span>
                      <span className="text-slate-500">
                        {Object.keys(rec.answers ?? {}).length} answers
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5">
                      {rec.optional_comment && rec.moderation_status !== 'approved' && (
                        <button
                          type="button"
                          onClick={() => handleModerate(rec.id, 'approved')}
                          className="inline-flex items-center gap-1 rounded-lg bg-[#138808] px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700"
                        >
                          <CheckCircle className="h-3.5 w-3.5" />
                          Approve
                        </button>
                      )}
                      {rec.moderation_status !== 'rejected' && (
                        <button
                          type="button"
                          onClick={() => handleModerate(rec.id, 'rejected')}
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                        >
                          <XCircle className="h-3.5 w-3.5" />
                          Reject
                        </button>
                      )}
                      {confirmDeleteId === rec.id ? (
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => handleDelete(rec.id)}
                            className="rounded-lg bg-red-600 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-red-700"
                          >
                            Confirm Delete
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(null)}
                            className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs font-semibold text-slate-600"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(rec.id)}
                          className="inline-flex items-center gap-1 rounded-lg border border-red-200 bg-red-50 px-2.5 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-100"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          Delete
                        </button>
                      )}
                    </div>
                  </div>

                  {rec.optional_comment ? (
                    <div className="mt-3">
                      <p className="rounded-xl border border-slate-200 bg-white p-3 text-sm text-slate-800">
                        {rec.optional_comment}
                      </p>
                      {piiFlagged && (
                        <div className="mt-2 flex items-center gap-1.5 text-xs font-semibold text-red-700">
                          <AlertTriangle className="h-3.5 w-3.5" />
                          Potential email, phone number, or URL detected — verify before approving.
                        </div>
                      )}
                    </div>
                  ) : (
                    <p className="mt-2 text-xs italic text-slate-400">
                      No written reflection included (ratings/choices only).
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
};
