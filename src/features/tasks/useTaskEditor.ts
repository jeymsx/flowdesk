import { useState, useEffect, useRef, useCallback, type Dispatch, type RefObject, type SetStateAction } from 'react';
import { EVENT_COLORS, type DeleteEventHandler, type UpdateEventHandler } from '../calendar/calendarUtils';
import { pushError } from '../../store/uiStore';
import type { CalendarEvent } from '../../types/domain';

export interface UseTaskEditorParams {
  updateEvent: UpdateEventHandler;
  deleteEvent: DeleteEventHandler;
}

export interface TaskEditorState {
  editingId: string | null;
  setEditingId: Dispatch<SetStateAction<string | null>>;
  editPopPos: { left: number; top: number };
  editTitle: string;
  setEditTitle: Dispatch<SetStateAction<string>>;
  editDesc: string;
  setEditDesc: Dispatch<SetStateAction<string>>;
  editStartDate: string;
  setEditStartDate: Dispatch<SetStateAction<string>>;
  editEndDate: string;
  setEditEndDate: Dispatch<SetStateAction<string>>;
  editColor: string;
  setEditColor: Dispatch<SetStateAction<string>>;
  editTags: string[];
  setEditTags: Dispatch<SetStateAction<string[]>>;
  editSaving: boolean;
  confirmId: string | null;
  setConfirmId: Dispatch<SetStateAction<string | null>>;
  deletingId: string | null;
  editPanelRef: RefObject<HTMLDivElement>;
  editTitleRef: RefObject<HTMLInputElement>;
  startEdit: (evt: CalendarEvent, btnEl?: HTMLElement | null) => void;
  saveEdit: (evt: CalendarEvent) => Promise<void>;
  confirmDelete: () => Promise<void>;
}

/** Edit popover state (anchored to the row's edit button) and the delete confirmation flow. */
export function useTaskEditor({ updateEvent, deleteEvent }: UseTaskEditorParams): TaskEditorState {
  // Edit state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editBtnEl, setEditBtnEl] = useState<HTMLElement | null>(null);
  const [editPopPos, setEditPopPos] = useState({ left: 100, top: 100 });
  const [editTitle, setEditTitle] = useState('');
  const [editDesc, setEditDesc] = useState('');
  const [editStartDate, setEditStartDate] = useState('');
  const [editEndDate, setEditEndDate] = useState('');
  const [editColor, setEditColor] = useState(EVENT_COLORS[0]);
  const [editTags, setEditTags] = useState<string[]>([]);
  const [editSaving, setEditSaving] = useState(false);
  const [confirmId, setConfirmId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const editPanelRef = useRef<HTMLDivElement>(null);
  const editTitleRef = useRef<HTMLInputElement>(null);

  // Track anchor position on scroll/resize
  const calcEditPos = useCallback(() => {
    if (!editBtnEl) return;
    const r = editBtnEl.getBoundingClientRect();
    setEditPopPos({ left: Math.max(8, Math.min(r.right - 320, window.innerWidth - 332)), top: Math.max(8, Math.min(r.bottom + 8, window.innerHeight - 500)) });
  }, [editBtnEl]);
  useEffect(() => {
    if (!editingId || !editBtnEl) return;
    calcEditPos();
    window.addEventListener('scroll', calcEditPos, true);
    window.addEventListener('resize', calcEditPos);
    return () => { window.removeEventListener('scroll', calcEditPos, true); window.removeEventListener('resize', calcEditPos); };
  }, [editingId, editBtnEl, calcEditPos]);

  // ── Edit ──────────────────────────────────────────────────────────────────
  const startEdit = (evt: CalendarEvent, btnEl?: HTMLElement | null) => {
    setEditingId(evt.id);
    setEditBtnEl(btnEl || null);
    setEditTitle(evt.title);
    setEditDesc(evt.description || '');
    setEditStartDate(evt.start_date || '');
    setEditEndDate(evt.end_date || '');
    setEditColor(evt.color || EVENT_COLORS[0]);
    setEditTags(evt.tags || []);
  };

  const saveEdit = async (evt: CalendarEvent) => {
    if (!editTitle.trim()) return;
    setEditSaving(true);
    try {
      await updateEvent(evt.id, {
        title: editTitle.trim(),
        description: editDesc.trim() || null,
        start_date: editStartDate || evt.start_date,
        end_date: editEndDate && editEndDate >= (editStartDate || evt.start_date) ? editEndDate : null,
        color: editColor,
        tags: editTags,
      });
      setEditingId(null);
    } catch {
      pushError("Couldn't save task.");
    } finally {
      setEditSaving(false);
    }
  };

  // ── Delete ────────────────────────────────────────────────────────────────
  const confirmDelete = async () => {
    const id = confirmId;
    setConfirmId(null);
    setDeletingId(id);
    try {
      // Only reachable from the ConfirmModal, which renders only while confirmId is set.
      await deleteEvent(id!);
      if (editingId === id) setEditingId(null);
    } catch {
      pushError("Couldn't delete task.");
    } finally {
      setDeletingId(null);
    }
  };

  return {
    editingId,
    setEditingId,
    editPopPos,
    editTitle,
    setEditTitle,
    editDesc,
    setEditDesc,
    editStartDate,
    setEditStartDate,
    editEndDate,
    setEditEndDate,
    editColor,
    setEditColor,
    editTags,
    setEditTags,
    editSaving,
    confirmId,
    setConfirmId,
    deletingId,
    editPanelRef,
    editTitleRef,
    startEdit,
    saveEdit,
    confirmDelete,
  };
}
