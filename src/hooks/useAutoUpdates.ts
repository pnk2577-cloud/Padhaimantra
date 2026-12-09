import { useCallback, useEffect, useState } from 'react';
import { AcademicUpdateItem } from '../types/padhaimantra';

const STORAGE_KEY_UPDATES = 'padhaimantra_cached_updates_v1';
const STORAGE_KEY_AUTO = 'padhaimantra_auto_update_enabled';

const FALLBACK_UPDATES: AcademicUpdateItem[] = [
  {
    id: 'upd-2026-01',
    circularNo: 'CBSE/ACAD/2026/114',
    title: 'Class X & XII Board Examination 2027 Competency Question Weightage (50%)',
    category: 'CBSE Circular',
    audience: 'All',
    publishedDate: '2026-12-08',
    summary:
      '50% of questions in Classes IX–XII assessments will comprise competency-focused MCQs, case-based, and source-integrated items aligned with NEP 2020.',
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
    summary:
      'Theory examinations commence from 15 February 2027; internal assessments and practical evaluations run from 1 January to 14 February 2027.',
    actionLabel: 'View Exam Calendar',
    targetUrl: 'https://www.cbse.gov.in',
    isNew: true,
  },
];

export function useAutoUpdates() {
  const [updates, setUpdates] = useState<AcademicUpdateItem[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_UPDATES);
      if (saved) return JSON.parse(saved);
    } catch {
      // ignore storage parse error
    }
    return FALLBACK_UPDATES;
  });

  const [autoUpdateEnabled, setAutoUpdateEnabled] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_AUTO);
      return saved === null ? true : saved === 'true';
    } catch {
      return true;
    }
  });

  const [revision, setRevision] = useState<number>(0);
  const [lastSyncedAt, setLastSyncedAt] = useState<string>(() => new Date().toISOString());
  const [isSyncing, setIsSyncing] = useState<boolean>(false);
  const [newlySyncedCount, setNewlySyncedCount] = useState<number>(0);

  const fetchUpdates = useCallback(async () => {
    try {
      const res = await fetch(`/api/updates?sinceRevision=${revision}`);
      if (!res.ok) return;
      const data = await res.json();
      if (Array.isArray(data.updates)) {
        setUpdates(data.updates);
        setRevision(data.revision || 1);
        setLastSyncedAt(data.lastSyncedAt || new Date().toISOString());
        localStorage.setItem(STORAGE_KEY_UPDATES, JSON.stringify(data.updates));
      }
    } catch {
      // Keep cached updates when offline
    }
  }, [revision]);

  const syncNow = useCallback(async () => {
    setIsSyncing(true);
    try {
      const res = await fetch('/api/updates/sync', { method: 'POST' });
      if (!res.ok) return;
      const data = await res.json();
      if (Array.isArray(data.updates)) {
        setUpdates(data.updates);
        setRevision(data.revision || revision + 1);
        setLastSyncedAt(data.lastSyncedAt || new Date().toISOString());
        setNewlySyncedCount(data.newlyAdded || 0);
        localStorage.setItem(STORAGE_KEY_UPDATES, JSON.stringify(data.updates));
      }
    } catch {
      // Keep cached updates when offline
    } finally {
      setIsSyncing(false);
    }
  }, [revision]);

  useEffect(() => {
    fetchUpdates();
  }, [fetchUpdates]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY_AUTO, String(autoUpdateEnabled));
    if (!autoUpdateEnabled) return;

    const timer = window.setInterval(() => {
      fetchUpdates();
    }, 45000);

    return () => window.clearInterval(timer);
  }, [autoUpdateEnabled, fetchUpdates]);

  return {
    updates,
    revision,
    lastSyncedAt,
    isSyncing,
    autoUpdateEnabled,
    setAutoUpdateEnabled,
    newlySyncedCount,
    clearNewBadge: () => setNewlySyncedCount(0),
    syncNow,
  };
}
