import { useState, useEffect, useRef, useCallback, type Dispatch, type FormEvent, type RefObject, type SetStateAction } from 'react';
import { normalizeUrl, isValidUrl, getDomain } from './bookmarkUtils';
import type { User } from '@supabase/supabase-js';
import type { BookmarkFields } from '../../types/domain';

interface UseAddBookmarkParams {
  user: User | null;
  addBookmark: (userId: string, fields: BookmarkFields) => Promise<void>;
}

export interface AddBookmarkState {
  showAdd: boolean;
  setShowAdd: Dispatch<SetStateAction<boolean>>;
  addUrl: string;
  setAddUrl: Dispatch<SetStateAction<string>>;
  addTitle: string;
  setAddTitle: Dispatch<SetStateAction<string>>;
  addAnnotation: string;
  setAddAnnotation: Dispatch<SetStateAction<string>>;
  addFolder: string;
  setAddFolder: Dispatch<SetStateAction<string>>;
  addSaving: boolean;
  addError: string;
  setAddError: Dispatch<SetStateAction<string>>;
  addBtnRef: RefObject<HTMLButtonElement>;
  addPanelRef: RefObject<HTMLDivElement>;
  addUrlRef: RefObject<HTMLInputElement>;
  addPopPos: { left: number; top: number };
  closeAdd: () => void;
  handleAdd: (e: FormEvent<HTMLFormElement>) => Promise<void>;
}

/**
 * The "New Bookmark" popover: form fields, its position under the + button
 * (tracked on scroll/resize while open) and submit. Fields survive toggling the
 * popover with the + button; only closeAdd clears them.
 */
export function useAddBookmark({ user, addBookmark }: UseAddBookmarkParams): AddBookmarkState {
  const [showAdd, setShowAdd] = useState(false);
  const [addUrl, setAddUrl] = useState('');
  const [addTitle, setAddTitle] = useState('');
  const [addAnnotation, setAddAnnotation] = useState('');
  const [addFolder, setAddFolder] = useState('');
  const [addSaving, setAddSaving] = useState(false);
  const [addError, setAddError] = useState('');
  const addBtnRef = useRef<HTMLButtonElement>(null);
  const addPanelRef = useRef<HTMLDivElement>(null);
  const addUrlRef = useRef<HTMLInputElement>(null);

  // Popover position — track anchor on scroll/resize
  const [addPopPos, setAddPopPos] = useState({ left: 100, top: 100 });
  const calcAddPos = useCallback(() => {
    const r = addBtnRef.current?.getBoundingClientRect();
    if (!r) return;
    setAddPopPos({ left: Math.max(8, Math.min(r.right - 320, window.innerWidth - 328)), top: Math.max(8, Math.min(r.bottom + 8, window.innerHeight - 460)) });
  }, []);
  useEffect(() => {
    if (!showAdd) return;
    calcAddPos();
    window.addEventListener('scroll', calcAddPos, true);
    window.addEventListener('resize', calcAddPos);
    return () => { window.removeEventListener('scroll', calcAddPos, true); window.removeEventListener('resize', calcAddPos); };
  }, [showAdd, calcAddPos]);

  const closeAdd = () => {
    setShowAdd(false);
    setAddUrl(''); setAddTitle(''); setAddAnnotation(''); setAddFolder(''); setAddError('');
  };

  const handleAdd = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!addUrl.trim()) return;
    if (!isValidUrl(addUrl.trim())) {
      setAddError('Enter a valid URL');
      return;
    }
    setAddSaving(true);
    setAddError('');
    try {
      // The widget only renders signed in; a null user throws into the catch, as before.
      await addBookmark(user!.id, {
        url: normalizeUrl(addUrl.trim()),
        title: addTitle.trim() || getDomain(normalizeUrl(addUrl.trim())),
        annotation: addAnnotation.trim(),
        folder: addFolder.trim() || null,
      });
      closeAdd();
    } catch {
      setAddError('Failed to save. Please try again.');
    } finally {
      setAddSaving(false);
    }
  };

  return {
    showAdd, setShowAdd,
    addUrl, setAddUrl,
    addTitle, setAddTitle,
    addAnnotation, setAddAnnotation,
    addFolder, setAddFolder,
    addSaving,
    addError, setAddError,
    addBtnRef, addPanelRef, addUrlRef,
    addPopPos,
    closeAdd,
    handleAdd,
  };
}
