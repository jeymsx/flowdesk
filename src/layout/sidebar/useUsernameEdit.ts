import { useState, useRef, useEffect, type FormEvent } from 'react';
import { checkUsernameAvailable, validateUsername } from '../../services/profiles';
import { USERNAME_ERRORS } from './constants';

export type UsernameStatus = 'idle' | 'checking' | 'available' | 'taken' | 'invalid' | 'same' | 'error';

interface UseUsernameEditParams {
  userId: string | undefined;
  currentUsername: string | null | undefined;
  displayName: string;
  updateUsername: (userId: string, username: string) => Promise<unknown>;
}

export interface UsernameEditState {
  editingUsername: boolean;
  newUsername: string;
  setNewUsername: (value: string) => void;
  savingUsername: boolean;
  usernameStatus: UsernameStatus;
  usernameError: string;
  handleUsernameSubmit: (e?: FormEvent<HTMLFormElement>) => Promise<void>;
  openUsernameEdit: () => void;
  cancelUsernameEdit: () => void;
}

// Username editing in the profile modal: draft value, debounced availability
// check and save.
export function useUsernameEdit({ userId, currentUsername, displayName, updateUsername }: UseUsernameEditParams): UsernameEditState {
  const [editingUsername, setEditingUsername] = useState(false);
  const [newUsername, setNewUsername] = useState('');
  const [savingUsername, setSavingUsername] = useState(false);
  const [usernameStatus, setUsernameStatus] = useState<UsernameStatus>('idle');
  const [usernameError, setUsernameError] = useState('');
  const usernameCheckRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  // Debounced username availability check
  useEffect(() => {
    if (!editingUsername) return;
    const name = newUsername.trim();
    if (!name) { setUsernameStatus('idle'); return; }
    if (name === (currentUsername || displayName)) { setUsernameStatus('same'); setUsernameError(''); return; }
    // Shared rules (services/profiles): 3-20 chars, letters, numbers, underscores
    const invalid = validateUsername(name);
    if (invalid) {
      setUsernameStatus('invalid');
      setUsernameError(USERNAME_ERRORS[invalid]);
      return;
    }
    setUsernameStatus('checking');
    clearTimeout(usernameCheckRef.current);
    let cancelled = false;
    usernameCheckRef.current = setTimeout(async () => { // 800ms — rate-limit the availability check
      try {
        // Cast keeps the JS call as-is: user is set while the profile modal is open.
        const available = await checkUsernameAvailable(name, userId as string);
        if (cancelled) return;
        setUsernameStatus(available ? 'available' : 'taken');
        setUsernameError(available ? '' : 'Username already taken');
      } catch {
        if (cancelled) return;
        setUsernameStatus('error');
        setUsernameError('Could not check availability');
      }
    }, 800);
    return () => { cancelled = true; clearTimeout(usernameCheckRef.current); };
  }, [newUsername, editingUsername, currentUsername, displayName, userId]);

  const handleUsernameSubmit = async (e?: FormEvent<HTMLFormElement>) => {
    e?.preventDefault();
    const name = newUsername.trim();
    if (!name || !userId || usernameStatus !== 'available') return;
    setSavingUsername(true);
    try {
      await updateUsername(userId, name);
      setEditingUsername(false);
      setUsernameStatus('idle');
    } catch (caught) {
      // Thrown value is untyped; Supabase/Postgres errors carry code and message.
      const err = caught as { code?: string; message?: string } | null | undefined;
      // Postgres unique violation — username was taken despite the availability check
      // (most likely caused by RLS hiding other users' rows during the check)
      if (err?.code === '23505' || err?.message?.includes('unique')) {
        setUsernameStatus('taken');
        setUsernameError('Username already taken');
      } else {
        setUsernameStatus('error');
        setUsernameError('Failed to save. Try again.');
      }
    } finally {
      setSavingUsername(false);
    }
  };

  const openUsernameEdit = () => {
    setNewUsername(currentUsername || displayName || '');
    setUsernameStatus('idle');
    setUsernameError('');
    setEditingUsername(true);
  };

  const cancelUsernameEdit = () => {
    setEditingUsername(false);
    setUsernameStatus('idle');
    setUsernameError('');
    setNewUsername('');
  };

  return {
    editingUsername,
    newUsername,
    setNewUsername,
    savingUsername,
    usernameStatus,
    usernameError,
    handleUsernameSubmit,
    openUsernameEdit,
    cancelUsernameEdit,
  };
}
