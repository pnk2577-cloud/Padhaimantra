export type UserRole = 'student' | 'teacher';

export type ClassLevel = 'VI' | 'VII' | 'VIII' | 'IX' | 'X' | 'XI' | 'XII';

export type AcademicTrack =
  | 'CBSE Core'
  | 'Science'
  | 'Arts'
  | 'Commerce'
  | 'NEET'
  | 'JEE'
  | 'Others';

export type LanguageCode =
  | 'en'
  | 'hi'
  | 'bn'
  | 'ta'
  | 'te'
  | 'mr'
  | 'gu'
  | 'kn'
  | 'ml'
  | 'pa'
  | 'or'
  | 'as'
  | 'ur'
  | 'sa'
  | 'ne'
  | 'mai'
  | 'ks'
  | 'kok'
  | 'mni'
  | 'sat'
  | 'doi'
  | 'brx'
  | 'sd';

export interface UserAccount {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  schoolName: string;
  classLevel?: ClassLevel;
  track?: AcademicTrack;
  department?: string;
  preferredLanguage: LanguageCode;
  createdAt: string;
}

export interface StudyMaterialItem {
  id: string;
  title: string;
  classLevel: ClassLevel;
  track: AcademicTrack;
  subject: string;
  chapterNo: string;
  nepStage: 'Middle Stage (VI–VIII)' | 'Secondary Stage (IX–XII)';
  summary: string;
  keyFormulasOrPoints: string[];
  ncertRef: string;
  readMinutes: number;
}

export interface QuestionBankItem {
  id: string;
  classLevel: ClassLevel;
  track: AcademicTrack;
  subject: string;
  chapter: string;
  questionType: 'Competency MCQ' | 'Assertion-Reason' | 'Case Study' | 'Short Answer' | 'Numerical';
  difficulty: 'Foundation' | 'Standard' | 'Advanced';
  marks: number;
  question: string;
  options?: string[];
  answer: string;
  explanation: string;
}

export interface SamplePaperItem {
  id: string;
  title: string;
  classLevel: ClassLevel;
  track: AcademicTrack;
  subject: string;
  session: string;
  maxMarks: number;
  durationMinutes: number;
  sections: {
    name: string;
    questionCount: number;
    marksPerQuestion: number;
    description: string;
  }[];
  sampleQuestions: {
    qNo: string;
    section: string;
    prompt: string;
    markingScheme: string;
    marks: number;
  }[];
}

export interface QuizQuestion {
  id: string;
  classLevel: ClassLevel;
  track: AcademicTrack;
  subject: string;
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface QuizAttempt {
  id: string;
  userId: string;
  title: string;
  classLevel: ClassLevel;
  track: AcademicTrack;
  score: number;
  total: number;
  accuracyPercent: number;
  durationSeconds: number;
  completedAt: string;
}

export interface AcademicUpdateItem {
  id: string;
  circularNo: string;
  title: string;
  category: 'Examination' | 'NEP 2020' | 'CBSE Circular' | 'Sample Paper' | 'Teacher Training' | 'NEET / JEE';
  audience: 'All' | 'Student' | 'Teacher';
  publishedDate: string;
  summary: string;
  actionLabel: string;
  targetUrl: string;
  isNew: boolean;
}

export interface TeacherTrainingModule {
  id: string;
  code: string;
  title: string;
  provider: 'CBSE CoE' | 'DIKSHA NISHTHA' | 'NCERT NCF-SE' | 'PARAKH';
  cpdHours: number;
  nepFocus: string;
  mode: 'Online Self-Paced' | 'Live Webinar' | 'Blended Workshop';
  statusAvailable: string;
}

export interface OfficialLinkItem {
  id: string;
  name: string;
  category: 'CBSE Official' | 'NCERT & Content' | 'Teacher Training' | 'Assessment & NEP';
  url: string;
  description: string;
}

export interface TeacherWorkspaceTask {
  id: string;
  title: string;
  classLevel: ClassLevel;
  subject: string;
  dueDate: string;
  status: 'todo' | 'in_progress' | 'done';
}

export interface LessonPlanRecord {
  id: string;
  title: string;
  classLevel: ClassLevel;
  subject: string;
  nepCompetency: string;
  pedagogyMethod: string;
  objectives: string;
  activity: string;
  createdAt: string;
}

export interface StudentMarkEntry {
  id: string;
  studentName: string;
  rollNo: string;
  classLevel: ClassLevel;
  subject: string;
  theoryMarks: number;
  internalMarks: number;
}
