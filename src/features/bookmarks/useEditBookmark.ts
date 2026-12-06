import { useState, useEffect, useRef, useCallback, type Dispatch, type FormEvent, type RefObject, type SetStateAction } from 'react';
import { normalizeUrl, isValidUrl, getDomain, type EditForm } from './bookmarkUtils';
import type { Bookmark, BookmarkUpdate } from '../../types/domain';

interface UseEditBookmarkParams {
  updateBookmark: (id: string, updates: BookmarkUpdate) => Promise<void>;
  /** Starting an edit closes the add popover. */
  setShowAdd: Dispatch<SetStateAction<boolean>>;
}

export interface EditBookmarkState {
  editId: string | null;
  setEditId: Dispatch<SetStateAction<string | null>>;
  editForm: EditForm;
  editSaving: boolean;
  editError: string;
  setEditError: Dispatch<SetStateAction<string>>;
  editPanelRef: RefObject<HTMLDivElement>;
  editUrlRef: RefObject<HTMLInputElement>;
  editPopPos: { left: number; top: number };
  startEdit: (b: Bookmark, anchorEl: HTMLElement) => void;
  handleEditChange: (field: keyof EditForm, value: string) => void;
  handleSaveEdit: (e: FormEvent<HTMLFormElement>) => Promise<void>;
}

/**
 * The "Edit Bookmark" popover: which bookmark is being edited, the form, its
 * position under the clicked edit button (tracked on scroll/resize) and submit.
 */
export function useEditBookmark({ updateBookmark, setShowAdd }: UseEditBookmarkParams): EditBookmarkState {
  const [editId, setEditId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<EditForm>({ url: '', title: '', annotation: '', folder: '' });
  const [editSaving, setEditSaving] = useState(false);
  const [editError, setEditError] = useState('');
  const [editAnchorEl, setEditAnchorEl] = useState<HTMLElement | null>(null);
  const editPanelRef = useRef<HTMLDivElement>(null);
  const editUrlRef = useRef<HTMLInputElement>(null);

  // Popover position — track anchor on scroll/resize
  const [editPopPos, setEditPopPos] = useState({ left: 100, top: 100 });
  const calcEditPos = useCallback(() => {
    if (!editAnchorEl) return;
    const r = editAnchorEl.getBoundingClientRect();
    setEditPopPos({ left: Math.max(8, Math.min(r.right - 320, window.innerWidth - 328)), top: Math.max(8, Math.min(r.bottom + 8, window.innerHeight - 420)) });
  }, [editAnchorEl]);
  useEffect(() => {
    if (!editId || !editAnchorEl) return;
    calcEditPos();
    window.addEventListener('scroll', calcEditPos, true);
    window.addEventListener('resize', calcEditPos);
    return () => { window.removeEventListener('scroll', calcEditPos, true); window.removeEventListener('resize', calcEditPos); };
  }, [editId, editAnchorEl, calcEditPos]);

  const startEdit = (b: Bookmark, anchorEl: HTMLElement) => {
    setEditId(b.id);
    setEditForm({ url: b.url || '', title: b.title || '', annotation: b.annotation || '', folder: b.folder || '' });
    setEditAnchorEl(anchorEl || null);
    setShowAdd(false);
  };

  const handleEditChange = (field: keyof EditForm, value: string) => {
    setEditForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleSaveEdit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!isValidUrl(editForm.url.trim())) {
      setEditError('Enter a valid URL');
      return;
    }
    setEditSaving(true);
    setEditError('');
    try {
      // Submitted from the edit popover, which renders only while editId is set.
      await updateBookmark(editId as string, {
        url: normalizeUrl(editForm.url.trim()),
        title: editForm.title.trim() || getDomain(normalizeUrl(editForm.url.trim())),
        annotation: editForm.annotation.trim(),
        folder: editForm.folder.trim() || null,
      });
      setEditId(null);
    } catch {
      setEditError('Failed to save. Please try again.');
    } finally {
      setEditSaving(false);
    }
  };

  return {
    editId, setEditId,
    editForm,
    editSaving,
    editError, setEditError,
    editPanelRef, editUrlRef,
    editPopPos,
    startEdit,
    handleEditChange,
    handleSaveEdit,
  };
}
