import { useState, useEffect, useCallback } from 'react';
import type { User } from '@supabase/supabase-js';
import { useUIStore } from '../../store/uiStore';
import { checkIsAdmin, getAdminUserStats, getAdminFeedbackStats, type AdminUserStats, type AdminFeedbackStats } from '../../services/admin';
import { deleteFeedback } from '../../services/feedback';

export interface AdminData {
  /** null while the admin check is in flight. */
  isAdmin: boolean | null;
  userStats: AdminUserStats | null;
  feedbackStats: AdminFeedbackStats | null;
  loading: boolean;
  loadError: boolean;
  deletingId: string | null;
  load: () => Promise<void>;
  handleDelete: (id: string) => Promise<void>;
}

/** Checks admin access, then loads user and feedback stats; deletes feedback entries. */
export function useAdminData(user: User | null): AdminData {
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null);
  const [userStats, setUserStats] = useState<AdminUserStats | null>(null);
  const [feedbackStats, setFeedbackStats] = useState<AdminFeedbackStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  useEffect(() => {
    if (!user) { setIsAdmin(false); return; }
    checkIsAdmin().then(setIsAdmin).catch(() => setIsAdmin(false));
  }, [user]);

  const load = useCallback(async () => {
    setLoading(true);
    setLoadError(false);
    try {
      const [uResult, fResult] = await Promise.all([
        getAdminUserStats(),
        getAdminFeedbackStats(),
      ]);
      setUserStats(uResult);
      setFeedbackStats(fResult);
    } catch {
      setLoadError(true);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (isAdmin) load();
  }, [isAdmin, load]);

  const handleDelete = async (id: string) => {
    setDeletingId(id);
    try {
      await deleteFeedback(id);
      setFeedbackStats((current) => {
        // Delete buttons only render once feedbackStats is loaded, and it is
        // never set back to null.
        const prev = current!;
        return {
          ...prev,
          entries: prev.entries.filter((e) => e.id !== id),
          bugCount: prev.entries.filter((e) => e.id !== id && e.type === 'bug').length,
          suggestionCount: prev.entries.filter((e) => e.id !== id && e.type === 'suggestion').length,
        };
      });
    } catch {
      useUIStore.getState().pushError('Could not delete feedback');
    } finally {
      setDeletingId(null);
    }
  };

  return { isAdmin, userStats, feedbackStats, loading, loadError, deletingId, load, handleDelete };
}
