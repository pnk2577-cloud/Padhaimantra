import { useEffect, useState } from 'react';
import {
  ArrowRight,
  Bell,
  BookOpenCheck,
  ExternalLink,
  Globe,
  GraduationCap,
  LogOut,
  RefreshCw,
} from 'lucide-react';
import { AuthModal } from './components/AuthModal';
import { StudentPortal } from './components/StudentPortal';
import { TeacherPortal } from './components/TeacherPortal';
import { useAutoUpdates } from './hooks/useAutoUpdates';
import { CBSE_LANGUAGES, getLanguageMeta, t } from './i18n/languages';
import { LanguageCode, UserAccount, UserRole } from './types/padhaimantra';

type ActiveView = 'overview' | 'student' | 'teacher' | 'updates';

const STORAGE_USER_KEY = 'padhaimantra_active_user_v1';
const STORAGE_LANG_KEY = 'padhaimantra_language_v1';

export default function App() {
  const [view, setView] = useState<ActiveView>('overview');
  const [user, setUser] = useState<UserAccount | null>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_USER_KEY);
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const [language, setLanguage] = useState<LanguageCode>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_LANG_KEY) as LanguageCode | null;
      return saved || 'en';
    } catch {
      return 'en';
    }
  });

  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authInitialRole, setAuthInitialRole] = useState<UserRole>('student');

  const {
    updates,
    lastSyncedAt,
    isSyncing,
    autoUpdateEnabled,
    setAutoUpdateEnabled,
    newlySyncedCount,
    clearNewBadge,
    syncNow,
  } = useAutoUpdates();

  useEffect(() => {
    localStorage.setItem(STORAGE_LANG_KEY, language);
  }, [language]);

  const handleAuthenticated = (account: UserAccount) => {
    setUser(account);
    localStorage.setItem(STORAGE_USER_KEY, JSON.stringify(account));
    setView(account.role === 'teacher' ? 'teacher' : 'student');
  };

  const handleSignOut = () => {
    setUser(null);
    localStorage.removeItem(STORAGE_USER_KEY);
    setView('overview');
  };

  const openLoginForRole = (role: UserRole) => {
    setAuthInitialRole(role);
    setAuthModalOpen(true);
  };

  const langMeta = getLanguageMeta(language);

  return (
    <div
      dir={langMeta.rtl ? 'rtl' : 'ltr'}
      className="min-h-screen flex flex-col bg-slate-50 text-slate-900"
    >
      {/* STRICT 3-ZONE TOP BAR CONTRACT */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-xs border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single text element wordmark */}
          <button
            type="button"
            onClick={() => setView('overview')}
            className="font-display text-xl font-bold tracking-tight text-blue-950 whitespace-nowrap shrink-0 hover:text-blue-800 transition-colors"
          >
            {t(language, 'brand')}
          </button>

          {/* Zone 2: 4 concise single-line nav links */}
          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600">
            <button
              type="button"
              onClick={() => setView('student')}
              className={`whitespace-nowrap shrink-0 transition-colors ${
                view === 'student'
                  ? 'text-blue-900 font-semibold underline underline-offset-8'
                  : 'hover:text-slate-900'
              }`}
            >
              {t(language, 'navStudent')}
            </button>
            <button
              type="button"
              onClick={() => setView('teacher')}
              className={`whitespace-nowrap shrink-0 transition-colors ${
                view === 'teacher'
                  ? 'text-blue-900 font-semibold underline underline-offset-8'
                  : 'hover:text-slate-900'
              }`}
            >
              {t(language, 'navTeacher')}
            </button>
            <button
              type="button"
              onClick={() => setView('updates')}
              className={`whitespace-nowrap shrink-0 transition-colors ${
                view === 'updates'
                  ? 'text-blue-900 font-semibold underline underline-offset-8'
                  : 'hover:text-slate-900'
              }`}
            >
              {t(language, 'navUpdates')}
            </button>
            <button
              type="button"
              onClick={() => {
                setView('updates');
              }}
              className="whitespace-nowrap shrink-0 hover:text-slate-900 transition-colors"
            >
              {t(language, 'navExam')}
            </button>
          </nav>

          {/* Zone 3: 1 primary action */}
          <div className="shrink-0">
            {user ? (
              <button
                type="button"
                onClick={handleSignOut}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-slate-200 bg-white text-xs font-semibold text-slate-800 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
              >
                <span className="max-w-[140px] truncate">{user.name}</span>
                <LogOut className="w-3.5 h-3.5 text-slate-500" />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => openLoginForRole('student')}
                className="px-4 py-2 rounded-lg bg-blue-900 text-white text-xs font-semibold hover:bg-blue-800 transition-colors whitespace-nowrap shrink-0"
              >
                {t(language, 'signIn')}
              </button>
            )}
          </div>
        </div>
      </header>

      {/* WORKSPACE UTILITY TOOLBAR (Regional Languages + Live Auto-Update + Mobile Nav) */}
      <div className="bg-slate-100/80 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2.5 flex flex-wrap items-center justify-between gap-3">
          {/* Mobile / Quick Portal Switch */}
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setView('overview')}
              className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                view === 'overview'
                  ? 'bg-white text-slate-900 shadow-xs font-semibold'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Home
            </button>
            <button
              type="button"
              onClick={() => setView('student')}
              className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                view === 'student'
                  ? 'bg-white text-blue-900 shadow-xs font-semibold'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {t(language, 'navStudent')}
            </button>
            <button
              type="button"
              onClick={() => setView('teacher')}
              className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                view === 'teacher'
                  ? 'bg-white text-blue-900 shadow-xs font-semibold'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {t(language, 'navTeacher')}
            </button>
          </div>

          {/* Right Controls: 23 CBSE Regional Languages & Auto-Update */}
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2">
              <Globe className="w-3.5 h-3.5 text-slate-500 shrink-0" />
              <label htmlFor="cbse-lang-select" className="text-xs font-medium text-slate-600 whitespace-nowrap">
                {t(language, 'languageLabel')}:
              </label>
              <select
                id="cbse-lang-select"
                value={language}
                onChange={(e) => setLanguage(e.target.value as LanguageCode)}
                className="rounded-md border border-slate-300 bg-white px-2.5 py-1 text-xs font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-900"
              >
                {CBSE_LANGUAGES.map((l) => (
                  <option key={l.code} value={l.code}>
                    {l.nativeName} ({l.nameEn})
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-center gap-2 border-l border-slate-300 pl-3">
              <button
                type="button"
                onClick={() => setAutoUpdateEnabled(!autoUpdateEnabled)}
                className={`text-xs font-medium px-2 py-1 rounded-md border transition-colors whitespace-nowrap ${
                  autoUpdateEnabled
                    ? 'border-emerald-300 bg-emerald-50 text-emerald-800'
                    : 'border-slate-300 bg-white text-slate-600'
                }`}
              >
                {autoUpdateEnabled ? t(language, 'autoUpdateOn') : 'Auto-Update Paused'}
              </button>
              <button
                type="button"
                onClick={syncNow}
                disabled={isSyncing}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border border-slate-300 bg-white text-xs font-semibold text-slate-800 hover:bg-slate-50 transition-colors whitespace-nowrap"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin' : ''}`} />
                <span>{t(language, 'checkUpdates')}</span>
              </button>
              <span className="hidden lg:inline text-[11px] text-slate-500 tabular-nums">
                Synced {new Date(lastSyncedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* NEW SYNC NOTICE BANNER */}
      {newlySyncedCount > 0 && (
        <div className="bg-blue-900 text-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2 flex items-center justify-between gap-4 text-xs">
            <span>
              Auto-Update complete: {newlySyncedCount} new CBSE & NEP 2020 circular added to your feed.
            </span>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => {
                  setView('updates');
                  clearNewBadge();
                }}
                className="font-semibold underline"
              >
                View Updates
              </button>
              <button type="button" onClick={clearNewBadge} className="text-blue-200 hover:text-white">
                Dismiss
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MAIN CONTENT */}
      <main className="flex-1">
        {view === 'overview' && (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-12">
            {/* Hero 2-Column Balanced Split */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
              <div className="lg:col-span-7 flex flex-col justify-center space-y-6 py-2">
                <div className="space-y-3">
                  <p className="text-xs font-semibold text-blue-900">
                    CBSE Classes VI–XII · NEP 2020 & NCF-SE 2023 · {CBSE_LANGUAGES.length} Regional Languages
                  </p>
                  <h1 className="text-3xl sm:text-4xl lg:text-[42px] font-bold tracking-tight text-slate-900 leading-[1.15]">
                    {t(language, 'heroTitle')}
                  </h1>
                  <p className="text-base text-slate-600 leading-relaxed max-w-2xl">
                    {t(language, 'heroSubtitle')}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setView('student')}
                    className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-blue-900 text-white text-sm font-semibold hover:bg-blue-800 transition-colors whitespace-nowrap"
                  >
                    <GraduationCap className="w-4 h-4" />
                    <span>{t(language, 'enterStudentPortal')}</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setView('teacher')}
                    className="inline-flex items-center gap-2 px-5 py-3 rounded-lg border border-slate-300 bg-white text-slate-900 text-sm font-semibold hover:bg-slate-50 transition-colors whitespace-nowrap"
                  >
                    <BookOpenCheck className="w-4 h-4 text-blue-900" />
                    <span>{t(language, 'enterTeacherPortal')}</span>
                  </button>
                </div>

                <div className="flex flex-wrap items-center gap-4 pt-2 text-xs text-slate-500">
                  <button
                    type="button"
                    onClick={() => openLoginForRole('student')}
                    className="font-semibold text-slate-800 hover:text-blue-900 underline underline-offset-4"
                  >
                    Student Login
                  </button>
                  <span aria-hidden="true">·</span>
                  <button
                    type="button"
                    onClick={() => openLoginForRole('teacher')}
                    className="font-semibold text-slate-800 hover:text-blue-900 underline underline-offset-4"
                  >
                    Teacher Login
                  </button>
                  <span aria-hidden="true">·</span>
                  <span>Science · Arts · Commerce · NEET · JEE · Others</span>
                </div>
              </div>

              <div className="lg:col-span-5">
                <div className="h-full min-h-[280px] rounded-xl overflow-hidden border border-slate-200 bg-white">
                  <img
                    src="/src/assets/images/hero_padhaimantra_campus_1796835916252.jpg"
                    alt="Indian CBSE students studying in a sunlit academic library"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>
            </div>

            {/* 4-Column Full-Width Academic Coverage Strip */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 bg-white border border-slate-200 rounded-xl p-6">
              <div>
                <p className="text-xs text-slate-500">School Stages Covered</p>
                <p className="text-xl font-bold text-slate-900 mt-1 tabular-nums">Class VI to XII</p>
                <p className="text-xs text-slate-600 mt-0.5">Middle & Secondary NEP Stages</p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Academic & Competitive Tracks</p>
                <p className="text-xl font-bold text-slate-900 mt-1">6 Core Streams</p>
                <p className="text-xs text-slate-600 mt-0.5">Science, Arts, Commerce, NEET, JEE, Others</p>
              </div>
              <div>
                <p className="text-xs text-slate-500">CBSE Regional Languages</p>
                <p className="text-xl font-bold text-slate-900 mt-1 tabular-nums">23 Languages</p>
                <p className="text-xs text-slate-600 mt-0.5">Hindi, Tamil, Bengali, Urdu, Sanskrit & more</p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Live Circular Feed</p>
                <p className="text-xl font-bold text-slate-900 mt-1 tabular-nums">{updates.length} Bulletins</p>
                <p className="text-xs text-slate-600 mt-0.5">Auto-synced CBSE & Examination alerts</p>
              </div>
            </div>

            {/* Dual Portal Feature Split */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <article className="bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col">
                <img
                  src="/src/assets/images/nep_framework_visual_1796835916165.jpg"
                  alt="Multidisciplinary books and study instruments"
                  referrerPolicy="no-referrer"
                  className="w-full h-52 object-cover border-b border-slate-200"
                />
                <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                  <div className="space-y-2">
                    <p className="text-xs font-medium text-slate-500">
                      Classes VI–XII · Science · Arts · Commerce · NEET · JEE
                    </p>
                    <h2 className="text-xl font-bold text-slate-900">Student Learning & Exam Suite</h2>
                    <p className="text-sm text-slate-600 leading-relaxed">
                      NCERT chapter notes, 50% competency question banks, official CBSE pattern sample papers with marking schemes, timed CBT quizzes, Pomodoro study planner, and grade calculator.
                    </p>
                  </div>
                  <div className="flex items-center justify-between pt-3 border-t border-slate-100">
                    <button
                      type="button"
                      onClick={() => setView('student')}
                      className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-900 hover:text-blue-700"
                    >
                      <span>{t(language, 'enterStudentPortal')}</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => openLoginForRole('student')}
                      className="text-xs font-medium text-slate-600 hover:text-slate-900"
                    >
                      Student Login
                    </button>
                  </div>
                </div>
              </article>

              <article className="bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col">
                <img
                  src="/src/assets/images/teacher_workspace_desk_1796835916684.jpg"
                  alt="Organized educator workspace desk with syllabus planner"
                  referrerPolicy="no-referrer"
                  className="w-full h-52 object-cover border-b border-slate-200"
                />
                <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                  <div className="space-y-2">
                    <p className="text-xs font-medium text-slate-500">
                      NEP 2020 · CBSE Training · Educator Workspace
                    </p>
                    <h2 className="text-xl font-bold text-slate-900">Teacher Command & Daily Apps</h2>
                    <p className="text-sm text-slate-600 leading-relaxed">
                      NEP 5+3+3+4 and Holistic Progress Card tools, 50-hour CBSE CPD training tracker, question paper blueprint builder, CSV marks ledger, verified Govt portal links, and daily timetable/notice apps.
                    </p>
                  </div>
                  <div className="flex items-center justify-between pt-3 border-t border-slate-100">
                    <button
                      type="button"
                      onClick={() => setView('teacher')}
                      className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-900 hover:text-blue-700"
                    >
                      <span>{t(language, 'enterTeacherPortal')}</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => openLoginForRole('teacher')}
                      className="text-xs font-medium text-slate-600 hover:text-slate-900"
                    >
                      Teacher Login
                    </button>
                  </div>
                </div>
              </article>
            </div>

            {/* Latest Auto-Synced CBSE & Examination Updates */}
            <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4">
                <div>
                  <p className="text-xs font-medium text-slate-500">
                    Auto-Synced Academic Feed
                  </p>
                  <h2 className="text-lg font-bold text-slate-900">
                    Latest CBSE, NEP 2020 & Examination Updates
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setView('updates')}
                  className="text-xs font-semibold text-blue-900 hover:underline"
                >
                  View All {updates.length} Circulars
                </button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {updates.slice(0, 3).map((u) => (
                  <article
                    key={u.id}
                    className="rounded-lg border border-slate-200 p-4 flex flex-col justify-between space-y-3"
                  >
                    <div className="space-y-1.5">
                      <p className="text-[11px] font-mono text-slate-500">
                        {u.circularNo} · {u.publishedDate}
                      </p>
                      <h3 className="text-sm font-bold text-slate-900">{u.title}</h3>
                      <p className="text-xs text-slate-600 leading-relaxed">{u.summary}</p>
                    </div>
                    <a
                      href={u.targetUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-xs font-semibold text-blue-900 hover:underline"
                    >
                      <span>{u.actionLabel}</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </article>
                ))}
              </div>
            </div>
          </div>
        )}

        {view === 'student' && (
          <StudentPortal
            user={user}
            language={language}
            updates={updates}
            onRequestLogin={() => openLoginForRole('student')}
          />
        )}

        {view === 'teacher' && (
          <TeacherPortal
            user={user}
            language={language}
            updates={updates}
            onRequestLogin={() => openLoginForRole('teacher')}
          />
        )}

        {view === 'updates' && (
          <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
            <div className="bg-white border border-slate-200 rounded-xl p-6 flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="text-xs font-medium text-slate-500">
                  Auto-Update Feed · Last Checked {new Date(lastSyncedAt).toLocaleString()}
                </p>
                <h2 className="text-2xl font-bold text-slate-900 mt-1">
                  CBSE Circulars, NEP 2020 & Examination Notices
                </h2>
              </div>
              <button
                type="button"
                onClick={syncNow}
                disabled={isSyncing}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-900 text-white text-xs font-semibold hover:bg-blue-800"
              >
                <RefreshCw className={`w-4 h-4 ${isSyncing ? 'animate-spin' : ''}`} />
                <span>Check for Latest Updates</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {updates.map((upd) => (
                <article
                  key={upd.id}
                  className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between space-y-3"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-xs text-slate-500">
                      <span className="font-mono">{upd.circularNo}</span>
                      <span className="tabular-nums">
                        {upd.category} · {upd.publishedDate}
                      </span>
                    </div>
                    <h3 className="text-base font-bold text-slate-900">{upd.title}</h3>
                    <p className="text-sm text-slate-600 leading-relaxed">{upd.summary}</p>
                  </div>
                  <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                    <span className="text-xs text-slate-500">
                      For: {upd.audience} {upd.isNew ? '· Recent' : ''}
                    </span>
                    <a
                      href={upd.targetUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-900 hover:underline"
                    >
                      <span>{upd.actionLabel}</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </div>
                </article>
              ))}
            </div>
          </section>
        )}
      </main>

      {/* CLEAN QUIET FOOTER */}
      <footer className="bg-white border-t border-slate-200 mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <div className="flex items-center gap-3">
            <span className="font-semibold text-slate-800">Padhaimantra</span>
            <span aria-hidden="true">·</span>
            <span>CBSE Classes VI–XII & NEP 2020 Portal</span>
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <button type="button" onClick={() => setView('student')} className="hover:text-slate-900">
              Student Hub
            </button>
            <button type="button" onClick={() => setView('teacher')} className="hover:text-slate-900">
              Teacher Hub
            </button>
            <button type="button" onClick={() => setView('updates')} className="hover:text-slate-900">
              CBSE & Exam Updates
            </button>
            <button
              type="button"
              onClick={() => openLoginForRole('student')}
              className="hover:text-slate-900 inline-flex items-center gap-1"
            >
              <Bell className="w-3 h-3" /> Portal Login
            </button>
          </div>
        </div>
      </footer>

      <AuthModal
        isOpen={authModalOpen}
        initialRole={authInitialRole}
        activeLanguage={language}
        onClose={() => setAuthModalOpen(false)}
        onAuthenticated={handleAuthenticated}
      />
    </div>
  );
}
