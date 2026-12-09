import React, { useEffect, useMemo, useState } from 'react';
import {
  Award,
  Briefcase,
  CheckCircle2,
  ClipboardList,
  Download,
  ExternalLink,
  FileSpreadsheet,
  FolderKanban,
  GraduationCap,
  Layers,
  Link2,
  Plus,
  Printer,
  Shuffle,
  Trash2,
  Clock,
  Copy,
} from 'lucide-react';
import {
  AcademicUpdateItem,
  ClassLevel,
  LanguageCode,
  LessonPlanRecord,
  OfficialLinkItem,
  StudentMarkEntry,
  TeacherWorkspaceTask,
  UserAccount,
} from '../types/padhaimantra';
import {
  CLASS_LEVELS,
  OFFICIAL_TEACHER_LINKS,
  TEACHER_TRAINING_MODULES,
} from '../data/curriculumData';
import { getLanguageMeta, t } from '../i18n/languages';

type TeacherSection = 'nep' | 'training' | 'utility' | 'links' | 'workspace' | 'apps';

interface TeacherPortalProps {
  user: UserAccount | null;
  language: LanguageCode;
  updates: AcademicUpdateItem[];
  onRequestLogin: () => void;
}

export const TeacherPortal: React.FC<TeacherPortalProps> = ({
  user,
  language,
  updates,
  onRequestLogin,
}) => {
  const [section, setSection] = useState<TeacherSection>('nep');

  // 1. NEP 2020 Stage Explorer & HPC Builder
  const [nepStage, setNepStage] = useState<'Foundational' | 'Preparatory' | 'Middle' | 'Secondary'>('Secondary');
  const [hpcStudent, setHpcStudent] = useState('Rohan Verma · Class IX-B');
  const [hpcCognitive, setHpcCognitive] = useState('Proficient');
  const [hpcSocio, setHpcSocio] = useState('Collaborative');
  const [hpcSkill, setHpcSkill] = useState('Demonstrates coding & lab inquiry');

  // 2. CBSE Training & 50-Hr CPD Tracker
  const [completedTrainingIds, setCompletedTrainingIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('padhaimantra_teacher_cpd_ids');
      return saved ? JSON.parse(saved) : ['trg-01'];
    } catch {
      return ['trg-01'];
    }
  });
  const [extraCpdHours, setExtraCpdHours] = useState<number>(() => {
    try {
      return Number(localStorage.getItem('padhaimantra_teacher_extra_cpd') || 12);
    } catch {
      return 12;
    }
  });

  useEffect(() => {
    localStorage.setItem('padhaimantra_teacher_cpd_ids', JSON.stringify(completedTrainingIds));
  }, [completedTrainingIds]);

  useEffect(() => {
    localStorage.setItem('padhaimantra_teacher_extra_cpd', String(extraCpdHours));
  }, [extraCpdHours]);

  const totalCpdHours = useMemo(() => {
    const moduleHours = TEACHER_TRAINING_MODULES.filter((m) =>
      completedTrainingIds.includes(m.id)
    ).reduce((acc, m) => acc + m.cpdHours, 0);
    return moduleHours + extraCpdHours;
  }, [completedTrainingIds, extraCpdHours]);

  // 3. Teachers Utility: Question Paper Blueprint + Marks Ledger
  const [bpClass, setBpClass] = useState<ClassLevel>('X');
  const [bpSubject, setBpSubject] = useState('Science (086)');
  const [bpMaxMarks, setBpMaxMarks] = useState(80);
  const [bpCompetencyPct, setBpCompetencyPct] = useState(50);
  const [bpQuestions, setBpQuestions] = useState<string[]>([
    'Q1 (1M Competency): Predict focal length shift when concave mirror is immersed in water.',
    'Q2 (3M Analytical): Derive relationship between current and drift velocity.',
    'Q3 (4M Case Study): Analyze solar cell p-n junction efficiency under varying load.',
  ]);
  const [newBpQuestion, setNewBpQuestion] = useState('');

  const [marksLedger, setMarksLedger] = useState<StudentMarkEntry[]>(() => {
    try {
      const saved = localStorage.getItem('padhaimantra_marks_ledger');
      return saved
        ? JSON.parse(saved)
        : [
            { id: 'm1', rollNo: '101', studentName: 'Aarav Sharma', classLevel: 'X', subject: 'Science', theoryMarks: 74, internalMarks: 19 },
            { id: 'm2', rollNo: '102', studentName: 'Diya Nair', classLevel: 'X', subject: 'Science', theoryMarks: 68, internalMarks: 20 },
            { id: 'm3', rollNo: '103', studentName: 'Kabir Mehta', classLevel: 'X', subject: 'Science', theoryMarks: 59, internalMarks: 18 },
          ];
    } catch {
      return [];
    }
  });
  const [newMarkName, setNewMarkName] = useState('');
  const [newMarkRoll, setNewMarkRoll] = useState('');
  const [newTheory, setNewTheory] = useState(65);
  const [newInternal, setNewInternal] = useState(18);

  useEffect(() => {
    localStorage.setItem('padhaimantra_marks_ledger', JSON.stringify(marksLedger));
  }, [marksLedger]);

  // 4. Official Links + Custom School Links
  const [linkFilter, setLinkFilter] = useState<string>('All');
  const [customLinks, setCustomLinks] = useState<OfficialLinkItem[]>(() => {
    try {
      const saved = localStorage.getItem('padhaimantra_teacher_custom_links');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [customLinkName, setCustomLinkName] = useState('');
  const [customLinkUrl, setCustomLinkUrl] = useState('');

  useEffect(() => {
    localStorage.setItem('padhaimantra_teacher_custom_links', JSON.stringify(customLinks));
  }, [customLinks]);

  // 5. Teacher Workspace: Lesson Plans + Task Board
  const [lessonPlans, setLessonPlans] = useState<LessonPlanRecord[]>(() => {
    try {
      const saved = localStorage.getItem('padhaimantra_lesson_plans');
      return saved
        ? JSON.parse(saved)
        : [
            {
              id: 'lp-1',
              title: 'Refraction Through Glass Prism & Dispersion',
              classLevel: 'X',
              subject: 'Physics',
              nepCompetency: 'Experimental observation & geometric ray tracing',
              pedagogyMethod: '5E Inquiry & Toy-Based Optical Kit',
              objectives: 'Students measure angle of deviation and verify Snell’s Law experimentally.',
              activity: 'Hands-on prism pin-alignment lab in groups of 4.',
              createdAt: '2026-12-07',
            },
          ];
    } catch {
      return [];
    }
  });
  const [lpTitle, setLpTitle] = useState('');
  const [lpClass, setLpClass] = useState<ClassLevel>('IX');
  const [lpSubject, setLpSubject] = useState('Mathematics');
  const [lpMethod, setLpMethod] = useState('5E Experiential Learning');
  const [lpObjective, setLpObjective] = useState('');

  const [teacherTasks, setTeacherTasks] = useState<TeacherWorkspaceTask[]>(() => {
    try {
      const saved = localStorage.getItem('padhaimantra_teacher_tasks');
      return saved
        ? JSON.parse(saved)
        : [
            { id: 'tt-1', title: 'Upload Pre-Board Class XII Practical Marks', classLevel: 'XII', subject: 'Physics', dueDate: '2026-12-15', status: 'in_progress' },
            { id: 'tt-2', title: 'Review NEP Holistic Progress Cards (IX-A)', classLevel: 'IX', subject: 'Science', dueDate: '2026-12-18', status: 'todo' },
            { id: 'tt-3', title: 'Complete CBSE Competency Item-Writing Module', classLevel: 'X', subject: 'All', dueDate: '2026-12-05', status: 'done' },
          ];
    } catch {
      return [];
    }
  });
  const [newTeacherTask, setNewTeacherTask] = useState('');

  useEffect(() => {
    localStorage.setItem('padhaimantra_lesson_plans', JSON.stringify(lessonPlans));
  }, [lessonPlans]);

  useEffect(() => {
    localStorage.setItem('padhaimantra_teacher_tasks', JSON.stringify(teacherTasks));
  }, [teacherTasks]);

  // 6. Day-to-Day Teacher Apps
  const [timetable, setTimetable] = useState<{ period: string; time: string; slot: string }[]>([
    { period: 'Period 1', time: '08:15 – 08:55', slot: 'Class XII-A · Physics (Electrostatics)' },
    { period: 'Period 2', time: '08:55 – 09:35', slot: 'Class X-B · Science (Optics Lab)' },
    { period: 'Period 3', time: '09:35 – 10:15', slot: 'Preparation & HPC Evaluation' },
    { period: 'Period 4', time: '10:35 – 11:15', slot: 'Class XI-A · JEE Rotational Mechanics' },
    { period: 'Period 5', time: '11:15 – 11:55', slot: 'Class IX-C · Competency Doubt Clinic' },
  ]);
  const [rosterInput, setRosterInput] = useState('Aarav, Diya, Kabir, Ishita, Pranav, Sneha, Rohan, Ananya');
  const [pickedStudent, setPickedStudent] = useState<string>('');
  const [noticeTemplate, setNoticeTemplate] = useState<'PTM' | 'Practical' | 'Holiday'>('PTM');
  const [noticeText, setNoticeText] = useState(
    'Dear Parents, Parent-Teacher Meeting for Classes VI–XII will be held this Saturday from 09:00 AM to 12:30 PM to review Holistic Progress Cards and Pre-Board readiness.'
  );
  const [copiedNotice, setCopiedNotice] = useState(false);
  const [classTimerSec, setClassTimerSec] = useState(600);
  const [classTimerActive, setClassTimerActive] = useState(false);

  useEffect(() => {
    if (!classTimerActive) return;
    const tmr = window.setInterval(() => {
      setClassTimerSec((s) => {
        if (s <= 1) {
          setClassTimerActive(false);
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => window.clearInterval(tmr);
  }, [classTimerActive]);

  const computeGrade = (total: number) => {
    if (total >= 91) return 'A1';
    if (total >= 81) return 'A2';
    if (total >= 71) return 'B1';
    if (total >= 61) return 'B2';
    if (total >= 51) return 'C1';
    if (total >= 41) return 'C2';
    if (total >= 33) return 'D';
    return 'E';
  };

  const exportLedgerCsv = () => {
    const header = 'RollNo,StudentName,Class,Subject,Theory80,Internal20,Total100,Grade\n';
    const rows = marksLedger
      .map((m) => {
        const total = m.theoryMarks + m.internalMarks;
        return `${m.rollNo},"${m.studentName}",${m.classLevel},${m.subject},${m.theoryMarks},${m.internalMarks},${total},${computeGrade(total)}`;
      })
      .join('\n');
    const blob = new Blob([header + rows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `padhaimantra_marks_ledger_${bpClass}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const langMeta = getLanguageMeta(language);
  const allLinks = useMemo(() => [...customLinks, ...OFFICIAL_TEACHER_LINKS], [customLinks]);
  const visibleLinks = useMemo(
    () => allLinks.filter((l) => linkFilter === 'All' || l.category === linkFilter),
    [allLinks, linkFilter]
  );

  const teacherUpdates = useMemo(
    () => updates.filter((u) => u.audience === 'All' || u.audience === 'Teacher'),
    [updates]
  );

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Header & Teacher Tabs */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-slate-500">
              {t(language, 'welcomeTeacher')} · {langMeta.nativeName}
            </p>
            <h2 className="text-2xl font-bold text-slate-900 mt-1">
              {user ? `${user.name} — Educator Command Desk` : 'CBSE Educator & NEP 2020 Suite'}
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              {user
                ? `${user.schoolName} · ${user.department || 'CBSE Faculty'}`
                : 'Manage NEP 2020 lesson plans, 50-hr CBSE training CPD, marks ledgers, and daily classroom apps.'}
            </p>
          </div>
          {!user && (
            <button
              type="button"
              onClick={onRequestLogin}
              className="self-start lg:self-auto px-4 py-2 rounded-lg bg-blue-900 text-white text-sm font-semibold hover:bg-blue-800 transition-colors whitespace-nowrap shrink-0"
            >
              Teacher Sign In
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-1.5 p-1 bg-slate-100 rounded-lg">
          {[
            { id: 'nep', label: t(language, 'nep2020'), icon: Layers },
            { id: 'training', label: t(language, 'cbseTraining'), icon: Award },
            { id: 'utility', label: t(language, 'teachersUtility'), icon: FileSpreadsheet },
            { id: 'links', label: t(language, 'officialLinks'), icon: Link2 },
            { id: 'workspace', label: t(language, 'workspace'), icon: FolderKanban },
            { id: 'apps', label: t(language, 'dailyApps'), icon: Briefcase },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = section === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setSection(tab.id as TeacherSection)}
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
      </div>

      {/* SECTION 1: NEP 2020 HUB */}
      {section === 'nep' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 space-y-5">
            <div>
              <p className="text-xs font-medium text-slate-500">NCF-SE 2023 & PARAKH Alignment</p>
              <h3 className="text-lg font-bold text-slate-900 mt-1">
                5+3+3+4 Curricular & Pedagogical Structure
              </h3>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {(['Foundational', 'Preparatory', 'Middle', 'Secondary'] as const).map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setNepStage(st)}
                  className={`px-3 py-2 rounded-lg border text-xs font-semibold transition-colors ${
                    nepStage === st
                      ? 'bg-blue-900 text-white border-blue-900'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>

            <div className="rounded-lg border border-slate-200 bg-slate-50 p-4 space-y-2">
              {nepStage === 'Foundational' && (
                <>
                  <p className="text-sm font-bold text-slate-900">Foundational Stage (Ages 3–8 · Balvatika to Class II)</p>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    Play-based, activity-driven discovery learning focusing on foundational literacy, numeracy (NIPUN Bharat), and mother-tongue fluency.
                  </p>
                </>
              )}
              {nepStage === 'Preparatory' && (
                <>
                  <p className="text-sm font-bold text-slate-900">Preparatory Stage (Ages 8–11 · Classes III–V)</p>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    Transition to light textbooks with interactive classroom inquiry across languages, mathematics, art, and "The World Around Us".
                  </p>
                </>
              )}
              {nepStage === 'Middle' && (
                <>
                  <p className="text-sm font-bold text-slate-900">Middle Stage (Ages 11–14 · Classes VI–VIII)</p>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    Subject-teacher introduction in Sciences, Mathematics, Social Sciences, Humanities, plus mandatory 10 Bagless Days & Coding/Vocational exposure.
                  </p>
                </>
              )}
              {nepStage === 'Secondary' && (
                <>
                  <p className="text-sm font-bold text-slate-900">Secondary Stage (Ages 14–18 · Classes IX–XII)</p>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    Multidisciplinary subject flexibility with no rigid silos between Arts, Commerce, and Sciences; 50% competency-based CBSE board assessments.
                  </p>
                </>
              )}
            </div>

            <div className="space-y-2 pt-2">
              <h4 className="text-xs font-semibold text-slate-900">Recent NEP & Teacher Circulars</h4>
              <div className="divide-y divide-slate-100">
                {teacherUpdates.slice(0, 3).map((u) => (
                  <div key={u.id} className="py-2.5 flex items-start justify-between gap-3">
                    <div>
                      <p className="text-xs font-semibold text-slate-800">{u.title}</p>
                      <p className="text-[11px] text-slate-500 mt-0.5">{u.circularNo} · {u.publishedDate}</p>
                    </div>
                    <a
                      href={u.targetUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="text-xs font-semibold text-blue-900 hover:underline shrink-0"
                    >
                      Open
                    </a>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Holistic Progress Card (HPC) Quick Builder */}
          <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-slate-500">PARAKH 360° Assessment</p>
                <h3 className="text-base font-bold text-slate-900">Holistic Progress Card Builder</h3>
              </div>
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>Print</span>
              </button>
            </div>
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">Student Name & Class</label>
                <input
                  type="text"
                  value={hpcStudent}
                  onChange={(e) => setHpcStudent(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs text-slate-900"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">Cognitive Domain</label>
                <select
                  value={hpcCognitive}
                  onChange={(e) => setHpcCognitive(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs text-slate-900 bg-white"
                >
                  <option>Stream / Mastery (Independent Inquiry)</option>
                  <option>Proficient (Applies Concepts Accurately)</option>
                  <option>Developing (Requires Guided Practice)</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">Socio-Emotional & Peer Collaboration</label>
                <input
                  type="text"
                  value={hpcSocio}
                  onChange={(e) => setHpcSocio(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs text-slate-900"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">Skill / Art-Integrated Observation</label>
                <input
                  type="text"
                  value={hpcSkill}
                  onChange={(e) => setHpcSkill(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs text-slate-900"
                />
              </div>
            </div>
            <div className="rounded-lg bg-slate-50 border border-slate-200 p-3.5 text-xs space-y-1">
              <p className="font-bold text-slate-900">HPC Preview: {hpcStudent}</p>
              <p className="text-slate-600">Cognitive: {hpcCognitive}</p>
              <p className="text-slate-600">Socio-Emotional: {hpcSocio}</p>
              <p className="text-slate-600">Vocational / Skill: {hpcSkill}</p>
            </div>
          </div>
        </div>
      )}

      {/* SECTION 2: CBSE TRAINING & 50-HR CPD TRACKER */}
      {section === 'training' && (
        <div className="space-y-6">
          <div className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-1">
              <p className="text-xs font-medium text-slate-500">NEP 2020 Mandatory Requirement</p>
              <h3 className="text-lg font-bold text-slate-900">
                Annual 50-Hour Continuous Professional Development (CPD)
              </h3>
              <p className="text-xs text-slate-600">
                Includes 25 hours from CBSE Centres of Excellence (CoE) / DIKSHA NISHTHA + 25 hours in-school experiential workshops.
              </p>
            </div>
            <div className="min-w-[240px] space-y-2">
              <div className="flex items-center justify-between text-xs font-semibold">
                <span className="text-slate-600">Logged CPD Progress</span>
                <span className="font-mono text-blue-900 tabular-nums">{totalCpdHours} / 50 hrs</span>
              </div>
              <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden border border-slate-200">
                <div
                  className="h-full bg-blue-900 transition-all"
                  style={{ width: `${Math.min(100, (totalCpdHours / 50) * 100)}%` }}
                />
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-500">In-school hours: {extraCpdHours}h</span>
                <button
                  type="button"
                  onClick={() => setExtraCpdHours((h) => h + 2)}
                  className="font-semibold text-blue-900 hover:underline"
                >
                  + Log 2 Workshop Hrs
                </button>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {TEACHER_TRAINING_MODULES.map((mod) => {
              const completed = completedTrainingIds.includes(mod.id);
              return (
                <article
                  key={mod.id}
                  className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between space-y-4"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-xs text-slate-500">
                      <span className="font-mono">{mod.code} · {mod.provider}</span>
                      <span className="tabular-nums font-semibold text-slate-700">{mod.cpdHours} CPD hrs</span>
                    </div>
                    <h4 className="text-base font-bold text-slate-900">{mod.title}</h4>
                    <p className="text-xs text-slate-600">Focus: {mod.nepFocus}</p>
                  </div>
                  <div className="flex items-center justify-between pt-3 border-t border-slate-100">
                    <span className="text-xs text-slate-500">{mod.mode}</span>
                    <button
                      type="button"
                      onClick={() =>
                        setCompletedTrainingIds((prev) =>
                          prev.includes(mod.id)
                            ? prev.filter((id) => id !== mod.id)
                            : [...prev, mod.id]
                        )
                      }
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                        completed
                          ? 'border-emerald-300 bg-emerald-50 text-emerald-800'
                          : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>{completed ? 'Completed' : 'Mark Completed'}</span>
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      )}

      {/* SECTION 3: TEACHERS UTILITY (BLUEPRINT + MARKS LEDGER) */}
      {section === 'utility' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Question Paper Blueprint Composer */}
          <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-slate-500">NEP 50% Competency Blueprint</p>
                <h3 className="text-base font-bold text-slate-900">Question Paper Generator</h3>
              </div>
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-900 text-white text-xs font-semibold hover:bg-blue-800"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>Print</span>
              </button>
            </div>

            <div className="grid grid-cols-3 gap-2">
              <div>
                <label className="block text-[11px] font-medium text-slate-500 mb-1">Class</label>
                <select
                  value={bpClass}
                  onChange={(e) => setBpClass(e.target.value as ClassLevel)}
                  className="w-full rounded-lg border border-slate-200 px-2 py-1.5 text-xs bg-white"
                >
                  {CLASS_LEVELS.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-[11px] font-medium text-slate-500 mb-1">Subject</label>
                <input
                  type="text"
                  value={bpSubject}
                  onChange={(e) => setBpSubject(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 px-2 py-1.5 text-xs"
                />
              </div>
              <div>
                <label className="block text-[11px] font-medium text-slate-500 mb-1">Max Marks</label>
                <input
                  type="number"
                  value={bpMaxMarks}
                  onChange={(e) => setBpMaxMarks(Number(e.target.value) || 80)}
                  className="w-full rounded-lg border border-slate-200 px-2 py-1.5 text-xs font-mono tabular-nums"
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="font-medium text-slate-600">Competency Weightage</span>
                <span className="font-mono font-semibold text-blue-900 tabular-nums">
                  {bpCompetencyPct}% ({Math.round((bpMaxMarks * bpCompetencyPct) / 100)}M)
                </span>
              </div>
              <input
                type="range"
                min={30}
                max={70}
                step={5}
                value={bpCompetencyPct}
                onChange={(e) => setBpCompetencyPct(Number(e.target.value))}
                className="w-full accent-blue-900"
              />
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!newBpQuestion.trim()) return;
                setBpQuestions((prev) => [...prev, newBpQuestion.trim()]);
                setNewBpQuestion('');
              }}
              className="flex gap-2"
            >
              <input
                type="text"
                value={newBpQuestion}
                onChange={(e) => setNewBpQuestion(e.target.value)}
                placeholder="Add question item to blueprint..."
                className="flex-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs"
              />
              <button
                type="submit"
                className="px-3 py-1.5 rounded-lg bg-slate-900 text-white text-xs font-semibold"
              >
                Add
              </button>
            </form>

            <ul className="space-y-2 max-h-56 overflow-y-auto">
              {bpQuestions.map((q, i) => (
                <li
                  key={i}
                  className="flex items-start justify-between gap-2 text-xs bg-slate-50 border border-slate-200 rounded-lg p-2.5"
                >
                  <span className="text-slate-700">{q}</span>
                  <button
                    type="button"
                    onClick={() => setBpQuestions((prev) => prev.filter((_, idx) => idx !== i))}
                    className="text-slate-400 hover:text-red-600"
                    aria-label="Remove question"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Class Marks Ledger & Grade Sheet */}
          <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-xs font-medium text-slate-500">Theory (80) + Internal (20) Auto-Grading</p>
                <h3 className="text-base font-bold text-slate-900">Class Marks & CBSE Grade Ledger</h3>
              </div>
              <button
                type="button"
                onClick={exportLedgerCsv}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Export CSV</span>
              </button>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!newMarkName.trim() || !newMarkRoll.trim()) return;
                setMarksLedger((prev) => [
                  ...prev,
                  {
                    id: `mk-${Date.now()}`,
                    rollNo: newMarkRoll.trim(),
                    studentName: newMarkName.trim(),
                    classLevel: bpClass,
                    subject: bpSubject.split(' ')[0],
                    theoryMarks: Math.min(80, Math.max(0, newTheory)),
                    internalMarks: Math.min(20, Math.max(0, newInternal)),
                  },
                ]);
                setNewMarkName('');
                setNewMarkRoll('');
              }}
              className="grid grid-cols-2 sm:grid-cols-5 gap-2"
            >
              <input
                type="text"
                value={newMarkRoll}
                onChange={(e) => setNewMarkRoll(e.target.value)}
                placeholder="Roll No"
                className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs"
              />
              <input
                type="text"
                value={newMarkName}
                onChange={(e) => setNewMarkName(e.target.value)}
                placeholder="Student Name"
                className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs sm:col-span-2"
              />
              <input
                type="number"
                min={0}
                max={80}
                value={newTheory}
                onChange={(e) => setNewTheory(Number(e.target.value) || 0)}
                placeholder="Th/80"
                className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-mono tabular-nums"
              />
              <div className="flex gap-1.5">
                <input
                  type="number"
                  min={0}
                  max={20}
                  value={newInternal}
                  onChange={(e) => setNewInternal(Number(e.target.value) || 0)}
                  placeholder="Int/20"
                  className="w-full rounded-lg border border-slate-200 px-2 py-1.5 text-xs font-mono tabular-nums"
                />
                <button
                  type="submit"
                  className="px-3 py-1.5 rounded-lg bg-blue-900 text-white text-xs font-semibold shrink-0"
                >
                  Add
                </button>
              </div>
            </form>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500">
                    <th className="py-2 pr-3 font-semibold">Roll</th>
                    <th className="py-2 pr-3 font-semibold">Student</th>
                    <th className="py-2 pr-3 font-semibold text-right">Theory</th>
                    <th className="py-2 pr-3 font-semibold text-right">Internal</th>
                    <th className="py-2 pr-3 font-semibold text-right">Total</th>
                    <th className="py-2 pr-3 font-semibold text-right">Grade</th>
                    <th className="py-2 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {marksLedger.map((row) => {
                    const total = row.theoryMarks + row.internalMarks;
                    return (
                      <tr key={row.id} className="hover:bg-slate-50">
                        <td className="py-2.5 pr-3 font-mono tabular-nums text-slate-600">{row.rollNo}</td>
                        <td className="py-2.5 pr-3 font-semibold text-slate-900">{row.studentName}</td>
                        <td className="py-2.5 pr-3 text-right font-mono tabular-nums">{row.theoryMarks}</td>
                        <td className="py-2.5 pr-3 text-right font-mono tabular-nums">{row.internalMarks}</td>
                        <td className="py-2.5 pr-3 text-right font-mono font-bold tabular-nums text-slate-900">{total}</td>
                        <td className="py-2.5 pr-3 text-right font-mono font-bold text-blue-900">
                          {computeGrade(total)}
                        </td>
                        <td className="py-2.5 text-right">
                          <button
                            type="button"
                            onClick={() => setMarksLedger((prev) => prev.filter((r) => r.id !== row.id))}
                            className="text-slate-400 hover:text-red-600"
                            aria-label="Delete row"
                          >
                            <Trash2 className="w-3.5 h-3.5 inline" />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* SECTION 4: OFFICIAL CBSE & EDUCATOR LINKS */}
      {section === 'links' && (
        <div className="space-y-5">
          <div className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="flex flex-wrap gap-1.5">
              {['All', 'CBSE Official', 'NCERT & Content', 'Teacher Training', 'Assessment & NEP'].map(
                (cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setLinkFilter(cat)}
                    className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                      linkFilter === cat
                        ? 'bg-blue-900 text-white'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    {cat}
                  </button>
                )
              )}
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!customLinkName.trim() || !customLinkUrl.trim()) return;
                const formattedUrl = customLinkUrl.startsWith('http')
                  ? customLinkUrl.trim()
                  : `https://${customLinkUrl.trim()}`;
                setCustomLinks((prev) => [
                  {
                    id: `cl-${Date.now()}`,
                    name: customLinkName.trim(),
                    category: 'CBSE Official',
                    url: formattedUrl,
                    description: 'Custom educator quick link saved to your workspace.',
                  },
                  ...prev,
                ]);
                setCustomLinkName('');
                setCustomLinkUrl('');
              }}
              className="flex flex-wrap sm:flex-nowrap gap-2"
            >
              <input
                type="text"
                value={customLinkName}
                onChange={(e) => setCustomLinkName(e.target.value)}
                placeholder="Portal Name"
                className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs"
              />
              <input
                type="text"
                value={customLinkUrl}
                onChange={(e) => setCustomLinkUrl(e.target.value)}
                placeholder="https://..."
                className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs"
              />
              <button
                type="submit"
                className="px-3 py-1.5 rounded-lg bg-slate-900 text-white text-xs font-semibold whitespace-nowrap"
              >
                + Save Link
              </button>
            </form>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {visibleLinks.map((lnk) => (
              <a
                key={lnk.id}
                href={lnk.url}
                target="_blank"
                rel="noreferrer"
                className="bg-white border border-slate-200 rounded-xl p-5 hover:border-blue-900 transition-colors flex flex-col justify-between space-y-3"
              >
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs text-slate-500">
                    <span>{lnk.category}</span>
                    <ExternalLink className="w-3.5 h-3.5 text-slate-400" />
                  </div>
                  <h4 className="text-sm font-bold text-slate-900">{lnk.name}</h4>
                  <p className="text-xs text-slate-600 leading-relaxed">{lnk.description}</p>
                </div>
                <span className="text-[11px] font-mono text-blue-900 truncate">{lnk.url}</span>
              </a>
            ))}
          </div>
        </div>
      )}

      {/* SECTION 5: TEACHER WORKSPACE (LESSON PLANS & TASK BOARD) */}
      {section === 'workspace' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 space-y-5">
            <div>
              <p className="text-xs font-medium text-slate-500">NEP-Aligned Pedagogy Records</p>
              <h3 className="text-base font-bold text-slate-900">Lesson Plan Repository</h3>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!lpTitle.trim()) return;
                setLessonPlans((prev) => [
                  {
                    id: `lp-${Date.now()}`,
                    title: lpTitle.trim(),
                    classLevel: lpClass,
                    subject: lpSubject,
                    nepCompetency: 'Critical Inquiry & Conceptual Application',
                    pedagogyMethod: lpMethod,
                    objectives: lpObjective.trim() || 'Achieve NCERT competency benchmark.',
                    activity: 'Group activity & formative check',
                    createdAt: new Date().toISOString().slice(0, 10),
                  },
                  ...prev,
                ]);
                setLpTitle('');
                setLpObjective('');
              }}
              className="grid grid-cols-1 sm:grid-cols-4 gap-2.5 border-b border-slate-200 pb-5"
            >
              <input
                type="text"
                value={lpTitle}
                onChange={(e) => setLpTitle(e.target.value)}
                placeholder="Lesson topic title..."
                className="sm:col-span-2 rounded-lg border border-slate-200 px-3 py-2 text-xs"
              />
              <select
                value={lpClass}
                onChange={(e) => setLpClass(e.target.value as ClassLevel)}
                className="rounded-lg border border-slate-200 px-2.5 py-2 text-xs bg-white"
              >
                {CLASS_LEVELS.map((c) => (
                  <option key={c} value={c}>Class {c}</option>
                ))}
              </select>
              <input
                type="text"
                value={lpSubject}
                onChange={(e) => setLpSubject(e.target.value)}
                placeholder="Subject"
                className="rounded-lg border border-slate-200 px-3 py-2 text-xs"
              />
              <input
                type="text"
                value={lpMethod}
                onChange={(e) => setLpMethod(e.target.value)}
                placeholder="Pedagogy (e.g. 5E Inquiry)"
                className="sm:col-span-2 rounded-lg border border-slate-200 px-3 py-2 text-xs"
              />
              <input
                type="text"
                value={lpObjective}
                onChange={(e) => setLpObjective(e.target.value)}
                placeholder="Learning outcome objective..."
                className="sm:col-span-1 rounded-lg border border-slate-200 px-3 py-2 text-xs"
              />
              <button
                type="submit"
                className="rounded-lg bg-blue-900 text-white text-xs font-semibold px-4 py-2 hover:bg-blue-800"
              >
                Save Lesson Plan
              </button>
            </form>

            <div className="space-y-3">
              {lessonPlans.map((lp) => (
                <div key={lp.id} className="rounded-lg border border-slate-200 p-4 space-y-1.5">
                  <div className="flex items-center justify-between text-xs text-slate-500">
                    <span>
                      Class {lp.classLevel} · {lp.subject} · {lp.pedagogyMethod}
                    </span>
                    <button
                      type="button"
                      onClick={() => setLessonPlans((prev) => prev.filter((p) => p.id !== lp.id))}
                      className="text-slate-400 hover:text-red-600"
                      aria-label="Delete lesson plan"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <h4 className="text-sm font-bold text-slate-900">{lp.title}</h4>
                  <p className="text-xs text-slate-600">{lp.objectives}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 space-y-4">
            <h3 className="text-base font-bold text-slate-900">Faculty Action Checklist</h3>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!newTeacherTask.trim()) return;
                setTeacherTasks((prev) => [
                  {
                    id: `tt-${Date.now()}`,
                    title: newTeacherTask.trim(),
                    classLevel: bpClass,
                    subject: 'General',
                    dueDate: new Date().toISOString().slice(0, 10),
                    status: 'todo',
                  },
                  ...prev,
                ]);
                setNewTeacherTask('');
              }}
              className="flex gap-2"
            >
              <input
                type="text"
                value={newTeacherTask}
                onChange={(e) => setNewTeacherTask(e.target.value)}
                placeholder="Add faculty task or deadline..."
                className="flex-1 rounded-lg border border-slate-200 px-3 py-2 text-xs"
              />
              <button
                type="submit"
                className="px-3 py-2 rounded-lg bg-slate-900 text-white text-xs font-semibold"
                aria-label="Add task"
              >
                <Plus className="w-4 h-4" />
              </button>
            </form>

            <ul className="divide-y divide-slate-100">
              {teacherTasks.map((tk) => (
                <li key={tk.id} className="py-3 flex items-center justify-between gap-3">
                  <div className="space-y-0.5">
                    <p
                      className={`text-xs font-semibold ${
                        tk.status === 'done' ? 'line-through text-slate-400' : 'text-slate-800'
                      }`}
                    >
                      {tk.title}
                    </p>
                    <p className="text-[11px] text-slate-500">
                      Class {tk.classLevel} · Due {tk.dueDate}
                    </p>
                  </div>
                  <select
                    value={tk.status}
                    onChange={(e) =>
                      setTeacherTasks((prev) =>
                        prev.map((item) =>
                          item.id === tk.id
                            ? { ...item, status: e.target.value as TeacherWorkspaceTask['status'] }
                            : item
                        )
                      )
                    }
                    className="rounded-md border border-slate-200 bg-white px-2 py-1 text-[11px] font-medium text-slate-700"
                  >
                    <option value="todo">To Do</option>
                    <option value="in_progress">In Progress</option>
                    <option value="done">Done</option>
                  </select>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {/* SECTION 6: DAY-TO-DAY TEACHER APPS */}
      {section === 'apps' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* App 1: Daily Period Timetable */}
          <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <ClipboardList className="w-4 h-4 text-blue-900" />
                <h3 className="text-base font-bold text-slate-900">Daily Period Timetable</h3>
              </div>
              <span className="text-xs text-slate-500">Editable Schedule</span>
            </div>
            <div className="space-y-2">
              {timetable.map((row, idx) => (
                <div key={row.period} className="grid grid-cols-12 gap-2 items-center text-xs">
                  <span className="col-span-3 font-semibold text-slate-700">{row.period}</span>
                  <span className="col-span-3 font-mono text-slate-500 tabular-nums">{row.time}</span>
                  <input
                    type="text"
                    value={row.slot}
                    onChange={(e) =>
                      setTimetable((prev) =>
                        prev.map((item, i) => (i === idx ? { ...item, slot: e.target.value } : item))
                      )
                    }
                    className="col-span-6 rounded-md border border-slate-200 px-2.5 py-1.5 text-xs text-slate-800"
                  />
                </div>
              ))}
            </div>
          </div>

          {/* App 2: Classroom Random Student Picker & Activity Timer */}
          <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-5">
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <GraduationCap className="w-4 h-4 text-blue-900" />
                <h3 className="text-base font-bold text-slate-900">Fair Classroom Student Picker</h3>
              </div>
              <input
                type="text"
                value={rosterInput}
                onChange={(e) => setRosterInput(e.target.value)}
                placeholder="Comma-separated student names..."
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs text-slate-800"
              />
              <div className="flex items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => {
                    const list = rosterInput
                      .split(',')
                      .map((s) => s.trim())
                      .filter(Boolean);
                    if (list.length === 0) return;
                    const chosen = list[Math.floor(Math.random() * list.length)];
                    setPickedStudent(chosen);
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-blue-900 text-white text-xs font-semibold hover:bg-blue-800"
                >
                  <Shuffle className="w-3.5 h-3.5" />
                  <span>Pick Next Student</span>
                </button>
                <span className="text-sm font-bold text-slate-900">
                  {pickedStudent ? `Selected: ${pickedStudent}` : 'Ready to pick'}
                </span>
              </div>
            </div>

            <div className="pt-4 border-t border-slate-200 flex items-center justify-between gap-4">
              <div>
                <p className="text-xs font-medium text-slate-500 flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5" /> Classroom Activity Timer
                </p>
                <p className="font-mono text-2xl font-bold text-slate-900 tabular-nums mt-0.5">
                  {String(Math.floor(classTimerSec / 60)).padStart(2, '0')}:
                  {String(classTimerSec % 60).padStart(2, '0')}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setClassTimerActive((a) => !a)}
                  className="px-3 py-1.5 rounded-lg bg-slate-900 text-white text-xs font-semibold"
                >
                  {classTimerActive ? 'Pause' : 'Start'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setClassTimerActive(false);
                    setClassTimerSec(600);
                  }}
                  className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700"
                >
                  10m Reset
                </button>
              </div>
            </div>
          </div>

          {/* App 3: Parent & Student Circular Composer */}
          <div className="md:col-span-2 bg-white border border-slate-200 rounded-xl p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h3 className="text-base font-bold text-slate-900">
                Parent Notice & Class Circular Composer
              </h3>
              <div className="flex items-center gap-1.5">
                {(['PTM', 'Practical', 'Holiday'] as const).map((tpl) => (
                  <button
                    key={tpl}
                    type="button"
                    onClick={() => {
                      setNoticeTemplate(tpl);
                      if (tpl === 'PTM') {
                        setNoticeText(
                          'Dear Parents, Parent-Teacher Meeting for Classes VI–XII will be held this Saturday from 09:00 AM to 12:30 PM to review Holistic Progress Cards and Pre-Board readiness.'
                        );
                      } else if (tpl === 'Practical') {
                        setNoticeText(
                          'Important Notice: CBSE Class XII Practical & Internal Assessments commence from 10 January. Students must bring duly signed lab manuals and admit slips.'
                        );
                      } else {
                        setNoticeText(
                          'Circular: School will remain closed tomorrow on account of scheduled regional holidays. Digital revision assignments are posted on Padhaimantra.'
                        );
                      }
                    }}
                    className={`px-3 py-1 rounded-md text-xs font-medium ${
                      noticeTemplate === tpl
                        ? 'bg-blue-900 text-white'
                        : 'bg-slate-100 text-slate-700'
                    }`}
                  >
                    {tpl} Template
                  </button>
                ))}
              </div>
            </div>
            <textarea
              rows={3}
              value={noticeText}
              onChange={(e) => setNoticeText(e.target.value)}
              className="w-full rounded-lg border border-slate-200 p-3 text-xs text-slate-800 leading-relaxed"
            />
            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard?.writeText(noticeText);
                  setCopiedNotice(true);
                  window.setTimeout(() => setCopiedNotice(false), 2000);
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                <Copy className="w-3.5 h-3.5" />
                <span>{copiedNotice ? 'Copied to Clipboard' : 'Copy Notice'}</span>
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-blue-900 text-white text-xs font-semibold hover:bg-blue-800"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>Print Circular</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
