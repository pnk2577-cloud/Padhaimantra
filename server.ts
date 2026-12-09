import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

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

const BASE_UPDATES: AcademicUpdateItem[] = [
  {
    id: 'upd-2026-01',
    circularNo: 'CBSE/ACAD/2026/114',
    title: 'Class X & XII Board Examination 2027 Competency Question Weightage (50%)',
    category: 'CBSE Circular',
    audience: 'All',
    publishedDate: '2026-12-08',
    summary: '50% of questions in Classes IX–XII assessments will comprise competency-focused MCQs, case-based, and source-integrated items aligned with NEP 2020.',
    actionLabel: 'Open Competency Bank',
    targetUrl: 'https://cbseacademic.nic.in',
    isNew: true,
  },
  {
    id: 'upd-2026-02',
    circularNo: 'CBSE/CE/DATESHEET/2027',
    title: 'Tentative Date Sheet & Practical Exam Schedule for Class X and XII (2026–27 Session)',
    category: 'Examination',
    audience: 'Student',
    publishedDate: '2026-12-06',
    summary: 'Theory examinations commence from 15 February 2027; internal assessments and practical evaluations run from 1 January to 14 February 2027.',
    actionLabel: 'View Exam Calendar',
    targetUrl: 'https://www.cbse.gov.in',
    isNew: true,
  },
  {
    id: 'upd-2026-03',
    circularNo: 'NEP/NCF-SE/2026/08',
    title: 'Holistic Progress Card (HPC) & 360-Degree Assessment Framework for Middle & Secondary Stages',
    category: 'NEP 2020',
    audience: 'Teacher',
    publishedDate: '2026-12-04',
    summary: 'Updated PARAKH guidelines for teacher, peer, and self-assessment rubrics across Classes VI–XII under the 5+3+3+4 curricular structure.',
    actionLabel: 'Launch HPC Utility',
    targetUrl: 'https://ncert.nic.in',
    isNew: true,
  },
  {
    id: 'upd-2026-04',
    circularNo: 'CBSE/SQP/2026-27/02',
    title: 'Official CBSE Sample Question Papers & Marking Schemes Released (Science, Commerce, Arts)',
    category: 'Sample Paper',
    audience: 'Student',
    publishedDate: '2026-12-01',
    summary: 'Downloadable Class X & XII Sample Question Papers with step-wise marking schemes in English, Hindi, and regional medium templates.',
    actionLabel: 'Browse Sample Papers',
    targetUrl: 'https://cbseacademic.nic.in/SQP_CLASSXII_2024-25.html',
    isNew: false,
  },
  {
    id: 'upd-2026-05',
    circularNo: 'CBSE/TRG/CPD-50/2026',
    title: 'Mandatory 50 Hours Continuous Professional Development (CPD) Portal Window Open',
    category: 'Teacher Training',
    audience: 'Teacher',
    publishedDate: '2026-11-28',
    summary: 'Teachers must complete 25 hours via CBSE CoE / DIKSHA NISHTHA modules and 25 hours via school-based peer learning & experiential workshops.',
    actionLabel: 'Track CPD Hours',
    targetUrl: 'https://cbseit.in/cbse/2022/ET/frmListing',
    isNew: false,
  },
  {
    id: 'upd-2026-06',
    circularNo: 'NTA/JEE-NEET/2027/01',
    title: 'NTA Rationalized NCERT Syllabus Alignment for JEE Main & NEET UG 2027',
    category: 'NEET / JEE',
    audience: 'Student',
    publishedDate: '2026-11-25',
    summary: 'Updated Physics, Chemistry, Mathematics, and Biology chapter weightage aligned strictly with current Class XI–XII NCERT textbooks.',
    actionLabel: 'Start Mock Quiz',
    targetUrl: 'https://nta.ac.in',
    isNew: false,
  },
];

const EXTRA_LIVE_BULLETINS: AcademicUpdateItem[] = [
  {
    id: 'upd-2026-live-07',
    circularNo: 'CBSE/LANG/2026/22',
    title: 'Multilingual Medium Support: NCERT & CBSE Assessment Exemplars in 22 Scheduled Languages',
    category: 'NEP 2020',
    audience: 'All',
    publishedDate: '2026-12-09',
    summary: 'Expanded regional language glossaries and bilingual science/math study resources aligned with NEP 2020 Mother Tongue & Multilingualism policy.',
    actionLabel: 'Switch Regional Language',
    targetUrl: 'https://diksha.gov.in',
    isNew: true,
  },
  {
    id: 'upd-2026-live-08',
    circularNo: 'CBSE/SKILL/2026/19',
    title: 'Skill Education & Coding Integration Circular for Classes VI–XII (AI, Data Science, Financial Literacy)',
    category: 'CBSE Circular',
    audience: 'All',
    publishedDate: '2026-12-09',
    summary: 'Updated 12-hour bagless days and skill module guidelines for Middle Stage (VI–VIII) and elective Skill Subjects for Classes IX–XII.',
    actionLabel: 'Explore Curriculum',
    targetUrl: 'https://cbseacademic.nic.in/skill-education.html',
    isNew: true,
  },
];

let manifestRevision = 2026120901;
let activeUpdates: AcademicUpdateItem[] = [...BASE_UPDATES];
let lastSyncedAt = new Date().toISOString();

async function startServer() {
  const app = express();
  app.use(express.json());

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', service: 'padhaimantra', revision: manifestRevision });
  });

  app.get('/api/updates', (req, res) => {
    const clientRev = Number(req.query.sinceRevision || 0);
    res.json({
      revision: manifestRevision,
      hasUpdate: clientRev > 0 && clientRev < manifestRevision,
      lastSyncedAt,
      source: 'CBSE Academic & NEP 2020 Feed Engine',
      updates: activeUpdates,
    });
  });

  app.post('/api/updates/sync', (_req, res) => {
    const existingIds = new Set(activeUpdates.map((u) => u.id));
    const nextBulletin = EXTRA_LIVE_BULLETINS.find((b) => !existingIds.has(b.id));
    let newlyAdded = 0;

    if (nextBulletin) {
      activeUpdates = [nextBulletin, ...activeUpdates];
      manifestRevision += 1;
      newlyAdded = 1;
    }

    lastSyncedAt = new Date().toISOString();
    res.json({
      revision: manifestRevision,
      newlyAdded,
      lastSyncedAt,
      updates: activeUpdates,
    });
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  const port = Number(process.env.PORT) || 3000;
  app.listen(port, '0.0.0.0', () => {
    console.log(`Padhaimantra server running on http://0.0.0.0:${port}`);
  });
}

startServer();
