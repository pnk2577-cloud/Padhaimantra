import React, { useState } from 'react';
import { GraduationCap, BookOpenCheck, X, ArrowRight } from 'lucide-react';
import { AcademicTrack, ClassLevel, LanguageCode, UserAccount, UserRole } from '../types/padhaimantra';
import { ACADEMIC_TRACKS, CLASS_LEVELS } from '../data/curriculumData';

interface AuthModalProps {
  isOpen: boolean;
  initialRole?: UserRole;
  activeLanguage: LanguageCode;
  onClose: () => void;
  onAuthenticated: (user: UserAccount) => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  initialRole = 'student',
  activeLanguage,
  onClose,
  onAuthenticated,
}) => {
  const [role, setRole] = useState<UserRole>(initialRole);
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [schoolName, setSchoolName] = useState('Kendriya Vidyalaya');
  const [classLevel, setClassLevel] = useState<ClassLevel>('XII');
  const [track, setTrack] = useState<AcademicTrack>('Science');
  const [department, setDepartment] = useState('PGT Physics & NEP Coordinator');
  const [errorMsg, setErrorMsg] = useState('');

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    const trimmedEmail = email.trim().toLowerCase();
    if (!trimmedEmail || !password.trim()) {
      setErrorMsg('Please enter both your email address and password.');
      return;
    }

    const storedUsersRaw = localStorage.getItem('padhaimantra_accounts_v1');
    const storedUsers: (UserAccount & { password?: string })[] = storedUsersRaw
      ? JSON.parse(storedUsersRaw)
      : [];

    if (mode === 'login') {
      const existing = storedUsers.find(
        (u) => u.email.toLowerCase() === trimmedEmail && u.role === role
      );
      if (existing) {
        if (existing.password && existing.password !== password) {
          setErrorMsg('Incorrect password for this account.');
          return;
        }
        const { password: _pwd, ...cleanUser } = existing;
        onAuthenticated(cleanUser);
        onClose();
        return;
      }
      // If not found in local registry yet, create a streamlined session account for frictionless access
      const newUser: UserAccount = {
        id: `usr-${Date.now()}`,
        name: name.trim() || trimmedEmail.split('@')[0].replace(/[._]/g, ' '),
        email: trimmedEmail,
        role,
        schoolName: schoolName.trim() || 'CBSE Affiliated School',
        classLevel: role === 'student' ? classLevel : undefined,
        track: role === 'student' ? track : undefined,
        department: role === 'teacher' ? department : undefined,
        preferredLanguage: activeLanguage,
        createdAt: new Date().toISOString(),
      };
      localStorage.setItem(
        'padhaimantra_accounts_v1',
        JSON.stringify([...storedUsers, { ...newUser, password }])
      );
      onAuthenticated(newUser);
      onClose();
    } else {
      if (!name.trim()) {
        setErrorMsg('Please enter your full name.');
        return;
      }
      const duplicate = storedUsers.find(
        (u) => u.email.toLowerCase() === trimmedEmail && u.role === role
      );
      if (duplicate) {
        setErrorMsg('An account with this email and role already exists. Please sign in.');
        return;
      }
      const newUser: UserAccount = {
        id: `usr-${Date.now()}`,
        name: name.trim(),
        email: trimmedEmail,
        role,
        schoolName: schoolName.trim() || 'CBSE Affiliated School',
        classLevel: role === 'student' ? classLevel : undefined,
        track: role === 'student' ? track : undefined,
        department: role === 'teacher' ? department : undefined,
        preferredLanguage: activeLanguage,
        createdAt: new Date().toISOString(),
      };
      localStorage.setItem(
        'padhaimantra_accounts_v1',
        JSON.stringify([...storedUsers, { ...newUser, password }])
      );
      onAuthenticated(newUser);
      onClose();
    }
  };

  const loginQuickDemo = (demoRole: UserRole, demoClass?: ClassLevel, demoTrack?: AcademicTrack) => {
    const demoUser: UserAccount =
      demoRole === 'student'
        ? {
            id: `demo-student-${demoClass || 'XII'}`,
            name: demoClass === 'X' ? 'Aarav Sharma' : 'Ananya Verma',
            email: demoClass === 'X' ? 'aarav.x@padhaimantra.in' : 'ananya.xii@padhaimantra.in',
            role: 'student',
            schoolName: 'Delhi Public School (CBSE)',
            classLevel: demoClass || 'XII',
            track: demoTrack || 'Science',
            preferredLanguage: activeLanguage,
            createdAt: new Date().toISOString(),
          }
        : {
            id: 'demo-teacher-01',
            name: 'Dr. Meera Kulkarni',
            email: 'meera.kulkarni@padhaimantra.in',
            role: 'teacher',
            schoolName: 'Kendriya Vidyalaya No. 1',
            department: 'Senior Secondary Science & NEP Coordinator',
            preferredLanguage: activeLanguage,
            createdAt: new Date().toISOString(),
          };
    onAuthenticated(demoUser);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
    >
      <div className="w-full max-w-lg rounded-xl bg-white border border-slate-200 shadow-xl overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200">
          <div>
            <h2 id="auth-modal-title" className="text-lg font-bold text-slate-900">
              Padhaimantra Portal Access
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Sign in as a Student (VI–XII) or Teacher to save progress and workspace records
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors"
            aria-label="Close login modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          {/* Role Switcher */}
          <div className="grid grid-cols-2 gap-2 p-1 bg-slate-100 rounded-lg">
            <button
              type="button"
              onClick={() => setRole('student')}
              className={`flex items-center justify-center gap-2 py-2 px-3 text-sm font-semibold rounded-md transition-colors whitespace-nowrap ${
                role === 'student'
                  ? 'bg-white text-blue-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <GraduationCap className="w-4 h-4" />
              Student Login
            </button>
            <button
              type="button"
              onClick={() => setRole('teacher')}
              className={`flex items-center justify-center gap-2 py-2 px-3 text-sm font-semibold rounded-md transition-colors whitespace-nowrap ${
                role === 'teacher'
                  ? 'bg-white text-blue-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <BookOpenCheck className="w-4 h-4" />
              Teacher Login
            </button>
          </div>

          {/* Mode Toggle */}
          <div className="flex items-center justify-between border-b border-slate-200 pb-3">
            <div className="flex items-center gap-4 text-sm font-medium">
              <button
                type="button"
                onClick={() => setMode('login')}
                className={`pb-1 border-b-2 transition-colors ${
                  mode === 'login'
                    ? 'border-blue-900 text-blue-900'
                    : 'border-transparent text-slate-500 hover:text-slate-800'
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => setMode('register')}
                className={`pb-1 border-b-2 transition-colors ${
                  mode === 'register'
                    ? 'border-blue-900 text-blue-900'
                    : 'border-transparent text-slate-500 hover:text-slate-800'
                }`}
              >
                Create Account
              </button>
            </div>
            <span className="text-xs text-slate-500">Local Device Profile</span>
          </div>

          <form onSubmit={handleSubmit} className="space-y-3.5">
            {mode === 'register' && (
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Full Name</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder={role === 'student' ? 'e.g. Rohan Deshmukh' : 'e.g. Sunita Nair'}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-900"
                />
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Email ID</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@school.edu.in"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-900"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Password</label>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter password"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-900"
                />
              </div>
            </div>

            {role === 'student' ? (
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Class (VI–XII)</label>
                  <select
                    value={classLevel}
                    onChange={(e) => setClassLevel(e.target.value as ClassLevel)}
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-900"
                  >
                    {CLASS_LEVELS.map((cls) => (
                      <option key={cls} value={cls}>
                        Class {cls}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Stream / Target</label>
                  <select
                    value={track}
                    onChange={(e) => setTrack(e.target.value as AcademicTrack)}
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-900"
                  >
                    {ACADEMIC_TRACKS.map((tr) => (
                      <option key={tr} value={tr}>
                        {tr}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">School Name</label>
                  <input
                    type="text"
                    value={schoolName}
                    onChange={(e) => setSchoolName(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-900"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Department / Designation</label>
                  <input
                    type="text"
                    value={department}
                    onChange={(e) => setDepartment(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-900"
                  />
                </div>
              </div>
            )}

            {errorMsg && (
              <p className="text-xs font-medium text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
                {errorMsg}
              </p>
            )}

            <button
              type="submit"
              className="w-full flex items-center justify-center gap-2 rounded-lg bg-blue-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-800 transition-colors"
            >
              <span>{mode === 'login' ? `Continue as ${role === 'student' ? 'Student' : 'Teacher'}` : 'Register & Enter Portal'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          {/* Instant Demo Access */}
          <div className="pt-3 border-t border-slate-200">
            <p className="text-xs font-medium text-slate-500 mb-2">Quick Instant Access:</p>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => loginQuickDemo('student', 'XII', 'Science')}
                className="px-3 py-1.5 rounded-lg border border-slate-200 bg-slate-50 text-xs font-medium text-slate-700 hover:bg-slate-100 hover:text-slate-900 transition-colors"
              >
                Student · Class XII Science
              </button>
              <button
                type="button"
                onClick={() => loginQuickDemo('student', 'X', 'CBSE Core')}
                className="px-3 py-1.5 rounded-lg border border-slate-200 bg-slate-50 text-xs font-medium text-slate-700 hover:bg-slate-100 hover:text-slate-900 transition-colors"
              >
                Student · Class X CBSE
              </button>
              <button
                type="button"
                onClick={() => loginQuickDemo('teacher')}
                className="px-3 py-1.5 rounded-lg border border-slate-200 bg-slate-50 text-xs font-medium text-slate-700 hover:bg-slate-100 hover:text-slate-900 transition-colors"
              >
                Teacher · Educator Account
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
