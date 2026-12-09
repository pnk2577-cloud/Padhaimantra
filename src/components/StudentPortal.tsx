import React, { useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  Bookmark,
  CheckCircle2,
  Clock,
  FileText,
  HelpCircle,
  Play,
  Printer,
  RotateCcw,
  Search,
  Trophy,
  Bell,
  Calculator,
  ChevronRight,
  Eye,
  EyeOff,
  ExternalLink,
  Plus,
  Trash2,
} from 'lucide-react';
import {
  AcademicTrack,
  AcademicUpdateItem,
  ClassLevel,
  LanguageCode,
  QuizAttempt,
  SamplePaperItem,
  StudyMaterialItem,
  UserAccount,
} from '../types/padhaimantra';
import {
  ACADEMIC_TRACKS,
  CLASS_LEVELS,
  QUESTION_BANK,
  QUIZ_QUESTIONS,
  SAMPLE_PAPERS,
  STUDY_MATERIALS,
} from '../data/curriculumData';
import { getLanguageMeta, t } from '../i18n/languages';

type StudentSection = 'material' | 'qbank' | 'papers' | 'quiz' | 'updates' | 'planner';

interface StudentPortalProps {
  user: UserAccount | null;
  language: LanguageCode;
  updates: AcademicUpdateItem[];
  onRequestLogin: () => void;
}

interface PlannerTask {
  id: string;
  text: string;
  done: boolean;
}

export const StudentPortal: React.FC<StudentPortalProps> = ({
  user,
  language,
  updates,
  onRequestLogin,
}) => {
  const [section, setSection] = useState<StudentSection>('material');
  const [selectedClass, setSelectedClass] = useState<ClassLevel | 'All'>(user?.classLevel || 'All');
  const [selectedTrack, setSelectedTrack] = useState<AcademicTrack | 'All'>(user?.track || 'All');
  const [searchQuery, setSearchQuery] = useState('');

  // Bookmarks persisted locally
  const [bookmarks, setBookmarks] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('padhaimantra_student_bookmarks');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const toggleBookmark = (id: string) => {
    setBookmarks((prev) => {
      const next = prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id];
      localStorage.setItem('padhaimantra_student_bookmarks', JSON.stringify(next));
      return next;
    });
  };

  // Active material reader
  const [activeMaterial, setActiveMaterial] = useState<StudyMaterialItem | null>(null);
  // Active sample paper viewer
  const [activePaper, setActivePaper] = useState<SamplePaperItem | null>(SAMPLE_PAPERS[0]);
  const [showMarkingScheme, setShowMarkingScheme] = useState(false);

  // Question Bank revealed solutions
  const [revealedAnswers, setRevealedAnswers] = useState<Record<string, boolean>>({});
  const [qTypeFilter, setQTypeFilter] = useState<string>('All');

  // Quiz Engine State
  const [quizActive, setQuizActive] = useState(false);
  const [quizSubmitted, setQuizSubmitted] = useState(false);
  const [quizIndex, setQuizIndex] = useState(0);
  const [quizAnswers, setQuizAnswers] = useState<Record<string, number>>({});
  const [markedForReview, setMarkedForReview] = useState<Record<string, boolean>>({});
  const [secondsLeft, setSecondsLeft] = useState(600);
  const [quizStartTime, setQuizStartTime] = useState<number>(Date.now());
  const [quizHistory, setQuizHistory] = useState<QuizAttempt[]>(() => {
    try {
      const saved = localStorage.getItem('padhaimantra_quiz_history');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // Study Planner + Pomodoro + CBSE Marks Calculator
  const [tasks, setTasks] = useState<PlannerTask[]>(() => {
    try {
      const saved = localStorage.getItem('padhaimantra_student_tasks');
      return saved
        ? JSON.parse(saved)
        : [
            { id: 't1', text: 'Revise NCERT Light & Electrostatics Formula Sheet', done: false },
            { id: 't2', text: 'Solve 1 CBSE Competency Case-Study Set', done: true },
            { id: 't3', text: 'Attempt 15-minute NEET/JEE Mock Quiz', done: false },
          ];
    } catch {
      return [];
    }
  });
  const [newTaskText, setNewTaskText] = useState('');
  const [pomoSeconds, setPomoSeconds] = useState(25 * 60);
  const [pomoRunning, setPomoRunning] = useState(false);
  const [subjectMarks, setSubjectMarks] = useState<number[]>([92, 88, 95, 84, 90]);

  useEffect(() => {
    localStorage.setItem('padhaimantra_student_tasks', JSON.stringify(tasks));
  }, [tasks]);

  useEffect(() => {
    if (!pomoRunning) return;
    const timer = window.setInterval(() => {
      setPomoSeconds((prev) => {
        if (prev <= 1) {
          setPomoRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [pomoRunning]);

  const activeQuizPool = useMemo(() => {
    const filtered = QUIZ_QUESTIONS.filter((q) => {
      const clsMatch = selectedClass === 'All' || q.classLevel === selectedClass;
      const trkMatch = selectedTrack === 'All' || q.track === selectedTrack;
      return clsMatch && trkMatch;
    });
    return filtered.length > 0 ? filtered : QUIZ_QUESTIONS;
  }, [selectedClass, selectedTrack]);

  useEffect(() => {
    if (!quizActive || quizSubmitted) return;
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setQuizSubmitted(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [quizActive, quizSubmitted]);

  const startQuiz = () => {
    setQuizAnswers({});
    setMarkedForReview({});
    setQuizIndex(0);
    setQuizSubmitted(false);
    setSecondsLeft(activeQuizPool.length * 90);
    setQuizStartTime(Date.now());
    setQuizActive(true);
  };

  const finishQuiz = () => {
    setQuizSubmitted(true);
    const correctCount = activeQuizPool.reduce(
      (acc, q) => (quizAnswers[q.id] === q.correctIndex ? acc + 1 : acc),
      0
    );
    const durationSeconds = Math.max(5, Math.round((Date.now() - quizStartTime) / 1000));
    const attempt: QuizAttempt = {
      id: `att-${Date.now()}`,
      userId: user?.id || 'guest',
      title: `${selectedClass === 'All' ? 'VI–XII' : `Class ${selectedClass}`} · ${selectedTrack} Quiz`,
      classLevel: selectedClass === 'All' ? 'XII' : selectedClass,
      track: selectedTrack === 'All' ? 'CBSE Core' : selectedTrack,
      score: correctCount,
      total: activeQuizPool.length,
      accuracyPercent: Math.round((correctCount / activeQuizPool.length) * 100),
      durationSeconds,
      completedAt: new Date().toISOString(),
    };
    setQuizHistory((prev) => {
      const updated = [attempt, ...prev].slice(0, 12);
      localStorage.setItem('padhaimantra_quiz_history', JSON.stringify(updated));
      return updated;
    });
  };

  const filteredMaterials = useMemo(() => {
    return STUDY_MATERIALS.filter((item) => {
      const clsMatch = selectedClass === 'All' || item.classLevel === selectedClass;
      const trkMatch = selectedTrack === 'All' || item.track === selectedTrack;
      const q = searchQuery.trim().toLowerCase();
      const searchMatch =
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.subject.toLowerCase().includes(q) ||
        item.summary.toLowerCase().includes(q);
      return clsMatch && trkMatch && searchMatch;
    });
  }, [selectedClass, selectedTrack, searchQuery]);

  const filteredQuestions = useMemo(() => {
    return QUESTION_BANK.filter((item) => {
      const clsMatch = selectedClass === 'All' || item.classLevel === selectedClass;
      const trkMatch = selectedTrack === 'All' || item.track === selectedTrack;
      const typeMatch = qTypeFilter === 'All' || item.questionType === qTypeFilter;
      const q = searchQuery.trim().toLowerCase();
      const searchMatch =
        !q ||
        item.question.toLowerCase().includes(q) ||
        item.subject.toLowerCase().includes(q) ||
        item.chapter.toLowerCase().includes(q);
      return clsMatch && trkMatch && typeMatch && searchMatch;
    });
  }, [selectedClass, selectedTrack, qTypeFilter, searchQuery]);

  const filteredPapers = useMemo(() => {
    return SAMPLE_PAPERS.filter((item) => {
      const clsMatch = selectedClass === 'All' || item.classLevel === selectedClass;
      const trkMatch = selectedTrack === 'All' || item.track === selectedTrack;
      return clsMatch && trkMatch;
    });
  }, [selectedClass, selectedTrack]);

  const studentUpdates = useMemo(() => {
    return updates.filter((u) => u.audience === 'All' || u.audience === 'Student');
  }, [updates]);

  const langMeta = getLanguageMeta(language);

  const formatTimer = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const averagePct = (
    subjectMarks.reduce((acc, v) => acc + (Number.isFinite(v) ? v : 0), 0) / subjectMarks.length
  ).toFixed(1);

  const getCbseGrade = (pct: number) => {
    if (pct >= 91) return 'A1';
    if (pct >= 81) return 'A2';
    if (pct >= 71) return 'B1';
    if (pct >= 61) return 'B2';
    if (pct >= 51) return 'C1';
    if (pct >= 41) return 'C2';
    if (pct >= 33) return 'D';
    return 'E';
  };

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Workspace Header & Filters */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-slate-500">
              {t(language, 'welcomeStudent')} · {langMeta.nativeName} (CBSE {langMeta.cbseCode})
            </p>
            <h2 className="text-2xl font-bold text-slate-900 mt-1">
              {user ? `Welcome, ${user.name}` : 'Classes VI–XII Learning & Exam Center'}
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              {user
                ? `${user.schoolName} · Class ${user.classLevel || 'VI–XII'} · ${user.track || 'CBSE'}`
                : 'Explore NCERT notes, competency question banks, sample papers, and timed mock tests.'}
            </p>
          </div>
          {!user && (
            <button
              type="button"
              onClick={onRequestLogin}
              className="self-start lg:self-auto px-4 py-2 rounded-lg bg-blue-900 text-white text-sm font-semibold hover:bg-blue-800 transition-colors whitespace-nowrap shrink-0"
            >
              Sign In to Save Progress
            </button>
          )}
        </div>

        {/* Sub-navigation Tabs */}
        <div className="flex flex-wrap items-center gap-1.5 p-1 bg-slate-100 rounded-lg">
          {[
            { id: 'material', label: t(language, 'studyMaterial'), icon: BookOpen },
            { id: 'qbank', label: t(language, 'questionBank'), icon: HelpCircle },
            { id: 'papers', label: t(language, 'samplePapers'), icon: FileText },
            { id: 'quiz', label: t(language, 'quizTest'), icon: Trophy },
            { id: 'updates', label: t(language, 'examUpdates'), icon: Bell },
            { id: 'planner', label: t(language, 'studyPlanner'), icon: Calculator },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = section === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setSection(tab.id as StudentSection)}
                className={`flex items-center gap-2 px-3.5 py-2 rounded-md text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-white text-blue-900 shadow-xs font-semibold'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Global Class & Stream Filter Strip */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3 pt-1">
          <div className="md:col-span-5">
            <label className="block text-xs font-medium text-slate-500 mb-1.5">
              {t(language, 'selectClass')} (NEP Middle & Secondary Stages)
            </label>
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => setSelectedClass('All')}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold border transition-colors ${
                  selectedClass === 'All'
                    ? 'bg-blue-900 text-white border-blue-900'
                    : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                }`}
              >
                All VI–XII
              </button>
              {CLASS_LEVELS.map((cls) => (
                <button
                  key={cls}
                  type="button"
                  onClick={() => setSelectedClass(cls)}
                  className={`px-2.5 py-1.5 rounded-md text-xs font-semibold border transition-colors ${
                    selectedClass === cls
                      ? 'bg-blue-900 text-white border-blue-900'
                      : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  {cls}
                </button>
              ))}
            </div>
          </div>

          <div className="md:col-span-4">
            <label className="block text-xs font-medium text-slate-500 mb-1.5">
              {t(language, 'selectTrack')}
            </label>
            <select
              value={selectedTrack}
              onChange={(e) => setSelectedTrack(e.target.value as AcademicTrack | 'All')}
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-900"
            >
              <option value="All">All Streams & Exams (CBSE / Science / Arts / Commerce / NEET / JEE)</option>
              {ACADEMIC_TRACKS.map((tr) => (
                <option key={tr} value={tr}>
                  {tr}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-3">
            <label className="block text-xs font-medium text-slate-500 mb-1.5">Search Topics</label>
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Physics, DNA, Ratios..."
                className="w-full rounded-lg border border-slate-200 pl-9 pr-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-900"
              />
            </div>
          </div>
        </div>
      </div>

      {/* SECTION 1: STUDY MATERIAL */}
      {section === 'material' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 space-y-4">
            {filteredMaterials.length === 0 ? (
              <div className="bg-white border border-slate-200 rounded-xl p-8 text-center space-y-3">
                <p className="text-sm font-semibold text-slate-900">
                  No study chapters match Class {selectedClass} · {selectedTrack}
                </p>
                <p className="text-xs text-slate-500">
                  Reset filters to browse all Classes VI–XII NCERT and competitive chapters.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedClass('All');
                    setSelectedTrack('All');
                    setSearchQuery('');
                  }}
                  className="px-4 py-2 rounded-lg bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800"
                >
                  Reset Filters
                </button>
              </div>
            ) : (
              filteredMaterials.map((item) => {
                const isBookmarked = bookmarks.includes(item.id);
                const isSelected = activeMaterial?.id === item.id;
                return (
                  <article
                    key={item.id}
                    className={`bg-white border rounded-xl p-5 transition-colors ${
                      isSelected ? 'border-blue-900' : 'border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="space-y-1.5">
                        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                          <span className="font-semibold text-blue-900">Class {item.classLevel}</span>
                          <span aria-hidden="true">·</span>
                          <span>{item.track}</span>
                          <span aria-hidden="true">·</span>
                          <span>{item.subject}</span>
                          <span aria-hidden="true">·</span>
                          <span className="tabular-nums">{item.readMinutes} min read</span>
                        </div>
                        <h3 className="text-base font-bold text-slate-900">{item.title}</h3>
                        <p className="text-sm text-slate-600 leading-relaxed">{item.summary}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => toggleBookmark(item.id)}
                        className={`p-2 rounded-lg border transition-colors shrink-0 ${
                          isBookmarked
                            ? 'border-amber-300 bg-amber-50 text-amber-700'
                            : 'border-slate-200 text-slate-500 hover:text-slate-900'
                        }`}
                        aria-label={isBookmarked ? 'Remove bookmark' : 'Bookmark chapter'}
                      >
                        <Bookmark className="w-4 h-4" />
                      </button>
                    </div>
                    <div className="flex items-center justify-between mt-4 pt-3 border-t border-slate-100">
                      <span className="text-xs text-slate-500">{item.ncertRef}</span>
                      <button
                        type="button"
                        onClick={() => setActiveMaterial(item)}
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-900 hover:text-blue-700 whitespace-nowrap"
                      >
                        <span>Open Revision Notes</span>
                        <ChevronRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </article>
                );
              })
            )}
          </div>

          <div className="lg:col-span-5">
            <div className="bg-white border border-slate-200 rounded-xl p-6 sticky top-24 space-y-4">
              {activeMaterial ? (
                <>
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-xs font-medium text-slate-500">
                      {activeMaterial.nepStage} · {activeMaterial.chapterNo}
                    </span>
                    <button
                      type="button"
                      onClick={() => window.print()}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-50"
                    >
                      <Printer className="w-3.5 h-3.5" />
                      <span>Print Notes</span>
                    </button>
                  </div>
                  <h3 className="text-lg font-bold text-slate-900">{activeMaterial.title}</h3>
                  <p className="text-sm text-slate-600 leading-relaxed">{activeMaterial.summary}</p>
                  <div className="border-t border-slate-200 pt-4 space-y-2.5">
                    <h4 className="text-xs font-semibold text-slate-900">
                      Key NCERT Concepts & Formulae
                    </h4>
                    <ul className="space-y-2">
                      {activeMaterial.keyFormulasOrPoints.map((pt, idx) => (
                        <li
                          key={idx}
                          className="text-sm text-slate-700 bg-slate-50 border border-slate-200 rounded-lg px-3.5 py-2.5 font-mono text-xs leading-relaxed"
                        >
                          {pt}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div className="pt-2 text-xs text-slate-500">
                    Active Medium: <strong className="text-slate-800">{langMeta.nativeName}</strong> ({langMeta.nameEn}) · CBSE Code {langMeta.cbseCode}
                  </div>
                </>
              ) : (
                <div className="space-y-3 py-6">
                  <img
                    src="/src/assets/images/student_track_science_1796835916942.jpg"
                    alt="NCERT and CBSE study concepts illustration"
                    referrerPolicy="no-referrer"
                    className="w-full h-48 object-cover rounded-lg border border-slate-200"
                  />
                  <h3 className="text-base font-bold text-slate-900">
                    Select a Chapter to Read Notes
                  </h3>
                  <p className="text-sm text-slate-600">
                    Click “Open Revision Notes” on any chapter from Classes VI–XII to inspect formulas, NCERT takeaways, and printable study summaries.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* SECTION 2: QUESTION BANK */}
      {section === 'qbank' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 bg-white border border-slate-200 rounded-xl px-5 py-3.5">
            <div className="flex flex-wrap items-center gap-1.5">
              {['All', 'Competency MCQ', 'Assertion-Reason', 'Case Study', 'Short Answer', 'Numerical'].map(
                (qt) => (
                  <button
                    key={qt}
                    type="button"
                    onClick={() => setQTypeFilter(qt)}
                    className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                      qTypeFilter === qt
                        ? 'bg-blue-900 text-white'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    {qt}
                  </button>
                )
              )}
            </div>
            <span className="text-xs text-slate-500 tabular-nums">
              Showing {filteredQuestions.length} NEP Competency Items
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredQuestions.map((item) => {
              const revealed = !!revealedAnswers[item.id];
              return (
                <article
                  key={item.id}
                  className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between space-y-4"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                      <span>
                        Class {item.classLevel} · {item.track} · {item.subject}
                      </span>
                      <span className="font-mono font-medium text-slate-700 tabular-nums">
                        {item.questionType} · {item.marks}M
                      </span>
                    </div>
                    <p className="text-sm font-semibold text-slate-900 leading-relaxed">
                      {item.question}
                    </p>
                    {item.options && (
                      <ul className="space-y-1.5">
                        {item.options.map((opt, idx) => (
                          <li
                            key={idx}
                            className={`text-xs px-3 py-2 rounded-lg border ${
                              revealed && opt === item.answer
                                ? 'border-emerald-300 bg-emerald-50 text-emerald-900 font-semibold'
                                : 'border-slate-200 bg-slate-50 text-slate-700'
                            }`}
                          >
                            {String.fromCharCode(65 + idx)}. {opt}
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>

                  <div className="pt-3 border-t border-slate-100 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-slate-500">Chapter: {item.chapter}</span>
                      <button
                        type="button"
                        onClick={() =>
                          setRevealedAnswers((prev) => ({ ...prev, [item.id]: !prev[item.id] }))
                        }
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-900 hover:text-blue-700"
                      >
                        {revealed ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                        <span>{revealed ? 'Hide Solution' : 'View Answer & Steps'}</span>
                      </button>
                    </div>
                    {revealed && (
                      <div className="rounded-lg bg-slate-50 border border-slate-200 p-3 space-y-1">
                        <p className="text-xs font-bold text-emerald-800">Answer: {item.answer}</p>
                        <p className="text-xs text-slate-600 leading-relaxed">{item.explanation}</p>
                      </div>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      )}

      {/* SECTION 3: SAMPLE PAPERS */}
      {section === 'papers' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 space-y-3">
            {filteredPapers.map((paper) => {
              const selected = activePaper?.id === paper.id;
              return (
                <button
                  key={paper.id}
                  type="button"
                  onClick={() => setActivePaper(paper)}
                  className={`w-full text-left bg-white border rounded-xl p-5 transition-colors ${
                    selected ? 'border-blue-900 bg-blue-50/30' : 'border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <div className="text-xs text-slate-500">
                    Class {paper.classLevel} · {paper.track} · {paper.session}
                  </div>
                  <h3 className="text-sm font-bold text-slate-900 mt-1">{paper.title}</h3>
                  <div className="flex items-center gap-4 text-xs text-slate-600 mt-2 tabular-nums">
                    <span>Max Marks: {paper.maxMarks}</span>
                    <span>Duration: {paper.durationMinutes} min</span>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="lg:col-span-7">
            {activePaper && (
              <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
                <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-200 pb-4">
                  <div>
                    <p className="text-xs text-slate-500">
                      {activePaper.subject} · Session {activePaper.session}
                    </p>
                    <h3 className="text-lg font-bold text-slate-900 mt-1">{activePaper.title}</h3>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setShowMarkingScheme((s) => !s)}
                      className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                    >
                      {showMarkingScheme ? 'Hide Marking Scheme' : 'Show Marking Scheme'}
                    </button>
                    <button
                      type="button"
                      onClick={() => window.print()}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-900 text-white text-xs font-semibold hover:bg-blue-800"
                    >
                      <Printer className="w-3.5 h-3.5" />
                      <span>Print Paper</span>
                    </button>
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="border-b border-slate-200 text-slate-500">
                        <th className="py-2 pr-3 font-semibold">Section</th>
                        <th className="py-2 pr-3 font-semibold">Questions</th>
                        <th className="py-2 pr-3 font-semibold">Marks / Q</th>
                        <th className="py-2 font-semibold">Pattern Description</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {activePaper.sections.map((sec, idx) => (
                        <tr key={idx}>
                          <td className="py-2.5 pr-3 font-semibold text-slate-900">{sec.name}</td>
                          <td className="py-2.5 pr-3 tabular-nums text-slate-700">{sec.questionCount}</td>
                          <td className="py-2.5 pr-3 tabular-nums text-slate-700">{sec.marksPerQuestion}</td>
                          <td className="py-2.5 text-slate-600">{sec.description}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="space-y-3 pt-2">
                  <h4 className="text-xs font-semibold text-slate-900">Sample Questions Preview</h4>
                  {activePaper.sampleQuestions.map((sq, idx) => (
                    <div key={idx} className="rounded-lg border border-slate-200 p-4 space-y-2">
                      <div className="flex items-center justify-between text-xs text-slate-500">
                        <span className="font-semibold text-slate-800">{sq.qNo}</span>
                        <span className="tabular-nums">{sq.marks} Marks</span>
                      </div>
                      <p className="text-sm text-slate-800">{sq.prompt}</p>
                      {showMarkingScheme && (
                        <p className="text-xs font-mono text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-md px-3 py-2">
                          Marking Scheme: {sq.markingScheme}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* SECTION 4: QUIZ TEST (TIMED CBT ENGINE) */}
      {section === 'quiz' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-8 bg-white border border-slate-200 rounded-xl p-6">
            {!quizActive ? (
              <div className="space-y-5">
                <div>
                  <p className="text-xs font-medium text-slate-500">
                    Interactive CBT Mock Assessment
                  </p>
                  <h3 className="text-xl font-bold text-slate-900 mt-1">
                    Timed CBSE & NEET/JEE Practice Quiz
                  </h3>
                  <p className="text-sm text-slate-600 mt-1">
                    Pool filtered by Class ({selectedClass}) and Track ({selectedTrack}) — {activeQuizPool.length} questions ready with instant scoring and solutions.
                  </p>
                </div>
                <div className="grid grid-cols-3 gap-4 py-4 border-y border-slate-200 text-sm">
                  <div>
                    <p className="text-xs text-slate-500">Questions</p>
                    <p className="text-lg font-bold text-slate-900 tabular-nums">
                      {activeQuizPool.length}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500">Duration</p>
                    <p className="text-lg font-bold text-slate-900 tabular-nums">
                      {formatTimer(activeQuizPool.length * 90)}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500">Format</p>
                    <p className="text-lg font-bold text-slate-900">Competency MCQ</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={startQuiz}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-blue-900 text-white text-sm font-semibold hover:bg-blue-800 transition-colors"
                >
                  <Play className="w-4 h-4" />
                  <span>Start Timed Quiz</span>
                </button>
              </div>
            ) : quizSubmitted ? (
              <div className="space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-4">
                  <div>
                    <p className="text-xs font-medium text-emerald-700">Assessment Completed</p>
                    <h3 className="text-xl font-bold text-slate-900 mt-0.5">
                      Score:{' '}
                      <span className="tabular-nums">
                        {
                          activeQuizPool.filter((q) => quizAnswers[q.id] === q.correctIndex).length
                        }{' '}
                        / {activeQuizPool.length}
                      </span>
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={startQuiz}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-blue-900 text-white text-xs font-semibold hover:bg-blue-800"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Retake Quiz</span>
                  </button>
                </div>

                <div className="space-y-4">
                  {activeQuizPool.map((q, idx) => {
                    const userChoice = quizAnswers[q.id];
                    const isCorrect = userChoice === q.correctIndex;
                    return (
                      <div key={q.id} className="rounded-lg border border-slate-200 p-4 space-y-2">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-semibold text-slate-700">
                            Q{idx + 1} · {q.subject}
                          </span>
                          <span
                            className={`font-semibold ${
                              isCorrect ? 'text-emerald-700' : 'text-red-700'
                            }`}
                          >
                            {isCorrect ? 'Correct (+1)' : 'Needs Review'}
                          </span>
                        </div>
                        <p className="text-sm font-medium text-slate-900">{q.prompt}</p>
                        <p className="text-xs text-slate-600">
                          Correct Answer: <strong>{q.options[q.correctIndex]}</strong>
                        </p>
                        <p className="text-xs text-slate-500">{q.explanation}</p>
                      </div>
                    );
                  })}
                </div>
              </div>
            ) : (
              (() => {
                const currentQ = activeQuizPool[quizIndex];
                return (
                  <div className="space-y-5">
                    <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                      <span className="text-xs font-semibold text-slate-600 tabular-nums">
                        Question {quizIndex + 1} of {activeQuizPool.length} · {currentQ.subject}
                      </span>
                      <span className="inline-flex items-center gap-1.5 font-mono text-sm font-semibold text-blue-900 tabular-nums">
                        <Clock className="w-4 h-4" />
                        {formatTimer(secondsLeft)}
                      </span>
                    </div>

                    <p className="text-base font-semibold text-slate-900 leading-relaxed">
                      {currentQ.prompt}
                    </p>

                    <div className="space-y-2.5">
                      {currentQ.options.map((opt, idx) => {
                        const selected = quizAnswers[currentQ.id] === idx;
                        return (
                          <button
                            key={idx}
                            type="button"
                            onClick={() =>
                              setQuizAnswers((prev) => ({ ...prev, [currentQ.id]: idx }))
                            }
                            className={`w-full text-left px-4 py-3 rounded-lg border text-sm transition-colors ${
                              selected
                                ? 'border-blue-900 bg-blue-50 text-blue-950 font-semibold'
                                : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                            }`}
                          >
                            {String.fromCharCode(65 + idx)}. {opt}
                          </button>
                        );
                      })}
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-slate-200">
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          disabled={quizIndex === 0}
                          onClick={() => setQuizIndex((i) => Math.max(0, i - 1))}
                          className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 disabled:opacity-40"
                        >
                          Previous
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setMarkedForReview((prev) => ({
                              ...prev,
                              [currentQ.id]: !prev[currentQ.id],
                            }))
                          }
                          className={`px-3 py-1.5 rounded-lg border text-xs font-semibold ${
                            markedForReview[currentQ.id]
                              ? 'border-amber-400 bg-amber-50 text-amber-800'
                              : 'border-slate-200 text-slate-700'
                          }`}
                        >
                          {markedForReview[currentQ.id] ? 'Marked for Review' : 'Mark for Review'}
                        </button>
                      </div>

                      <div className="flex items-center gap-2">
                        {quizIndex < activeQuizPool.length - 1 ? (
                          <button
                            type="button"
                            onClick={() => setQuizIndex((i) => i + 1)}
                            className="px-4 py-2 rounded-lg bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800"
                          >
                            Save & Next
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={finishQuiz}
                            className="px-4 py-2 rounded-lg bg-blue-900 text-white text-xs font-semibold hover:bg-blue-800"
                          >
                            Submit Test
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })()
            )}
          </div>

          <div className="lg:col-span-4 space-y-4">
            {quizActive && !quizSubmitted && (
              <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
                <h4 className="text-xs font-semibold text-slate-900">Question Palette</h4>
                <div className="grid grid-cols-5 gap-2">
                  {activeQuizPool.map((q, idx) => {
                    const answered = quizAnswers[q.id] !== undefined;
                    const flagged = !!markedForReview[q.id];
                    return (
                      <button
                        key={q.id}
                        type="button"
                        onClick={() => setQuizIndex(idx)}
                        className={`py-2 rounded-md text-xs font-semibold border tabular-nums ${
                          quizIndex === idx
                            ? 'ring-2 ring-blue-900 border-blue-900'
                            : 'border-slate-200'
                        } ${
                          flagged
                            ? 'bg-amber-100 text-amber-900'
                            : answered
                            ? 'bg-emerald-100 text-emerald-900'
                            : 'bg-slate-50 text-slate-700'
                        }`}
                      >
                        {idx + 1}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
              <h4 className="text-sm font-bold text-slate-900">Recent Quiz Attempts</h4>
              {quizHistory.length === 0 ? (
                <p className="text-xs text-slate-500">
                  No quiz attempts recorded yet. Start a timed quiz to track accuracy.
                </p>
              ) : (
                <ul className="divide-y divide-slate-100">
                  {quizHistory.slice(0, 5).map((att) => (
                    <li key={att.id} className="py-2.5 flex items-center justify-between text-xs">
                      <div>
                        <p className="font-semibold text-slate-800">{att.title}</p>
                        <p className="text-slate-500">
                          {new Date(att.completedAt).toLocaleDateString()}
                        </p>
                      </div>
                      <span className="font-mono font-bold text-blue-900 tabular-nums">
                        {att.score}/{att.total} ({att.accuracyPercent}%)
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      )}

      {/* SECTION 5: EXAMINATION & NEP UPDATES */}
      {section === 'updates' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {studentUpdates.map((upd) => (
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
                <span className="text-xs font-medium text-slate-500">Audience: {upd.audience}</span>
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
      )}

      {/* SECTION 6: STUDY PLANNER, FOCUS TIMER & CBSE GRADE CALCULATOR */}
      {section === 'planner' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Daily Study Tasks */}
          <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
            <h3 className="text-base font-bold text-slate-900">Daily Study Checklist</h3>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!newTaskText.trim()) return;
                setTasks((prev) => [
                  { id: `task-${Date.now()}`, text: newTaskText.trim(), done: false },
                  ...prev,
                ]);
                setNewTaskText('');
              }}
              className="flex gap-2"
            >
              <input
                type="text"
                value={newTaskText}
                onChange={(e) => setNewTaskText(e.target.value)}
                placeholder="Add chapter or revision goal..."
                className="flex-1 rounded-lg border border-slate-200 px-3 py-2 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-900"
              />
              <button
                type="submit"
                className="px-3 py-2 rounded-lg bg-blue-900 text-white text-xs font-semibold hover:bg-blue-800"
                aria-label="Add study task"
              >
                <Plus className="w-4 h-4" />
              </button>
            </form>
            <ul className="divide-y divide-slate-100">
              {tasks.map((task) => (
                <li key={task.id} className="py-2.5 flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      setTasks((prev) =>
                        prev.map((tItem) =>
                          tItem.id === task.id ? { ...tItem, done: !tItem.done } : tItem
                        )
                      )
                    }
                    className="flex items-center gap-2.5 text-left text-xs text-slate-800"
                  >
                    <CheckCircle2
                      className={`w-4 h-4 shrink-0 ${
                        task.done ? 'text-emerald-600' : 'text-slate-300'
                      }`}
                    />
                    <span className={task.done ? 'line-through text-slate-400' : ''}>
                      {task.text}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setTasks((prev) => prev.filter((tItem) => tItem.id !== task.id))}
                    className="text-slate-400 hover:text-red-600 p-1"
                    aria-label="Delete task"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Pomodoro Focus Timer */}
          <div className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between space-y-4">
            <div>
              <p className="text-xs font-medium text-slate-500">Deep Study Timer</p>
              <h3 className="text-base font-bold text-slate-900 mt-0.5">25-Minute Focus Session</h3>
            </div>
            <div className="py-6 text-center bg-slate-50 border border-slate-200 rounded-xl">
              <span className="font-mono text-4xl font-bold text-blue-900 tabular-nums">
                {formatTimer(pomoSeconds)}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setPomoRunning((r) => !r)}
                className="flex-1 py-2 px-4 rounded-lg bg-blue-900 text-white text-xs font-semibold hover:bg-blue-800"
              >
                {pomoRunning ? 'Pause Timer' : 'Start Focus'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setPomoRunning(false);
                  setPomoSeconds(25 * 60);
                }}
                className="py-2 px-3 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                Reset
              </button>
            </div>
          </div>

          {/* CBSE Board Percentage & Grade Estimator */}
          <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
            <div>
              <p className="text-xs font-medium text-slate-500">CBSE 8-Point Scale</p>
              <h3 className="text-base font-bold text-slate-900 mt-0.5">
                Subject Percentage & Grade Estimator
              </h3>
            </div>
            <div className="grid grid-cols-5 gap-2">
              {subjectMarks.map((val, idx) => (
                <div key={idx}>
                  <label className="block text-[11px] text-slate-500 mb-1">Sub {idx + 1}</label>
                  <input
                    type="number"
                    min={0}
                    max={100}
                    value={val}
                    onChange={(e) => {
                      const next = Math.min(100, Math.max(0, Number(e.target.value) || 0));
                      setSubjectMarks((prev) => prev.map((v, i) => (i === idx ? next : v)));
                    }}
                    className="w-full rounded-lg border border-slate-200 px-2 py-1.5 text-xs font-mono text-center tabular-nums"
                  />
                </div>
              ))}
            </div>
            <div className="flex items-center justify-between pt-3 border-t border-slate-200">
              <div>
                <p className="text-xs text-slate-500">Aggregate Percentage</p>
                <p className="text-2xl font-bold text-slate-900 tabular-nums">{averagePct}%</p>
              </div>
              <div className="text-right">
                <p className="text-xs text-slate-500">CBSE Grade</p>
                <p className="text-2xl font-bold text-blue-900 font-mono">
                  {getCbseGrade(Number(averagePct))}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
