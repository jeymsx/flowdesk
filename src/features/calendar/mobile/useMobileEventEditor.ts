import { useState, type Dispatch, type SetStateAction } from 'react';
import { EVENT_COLORS, type UpdateEventHandler } from '../calendarUtils';
import { pushError } from '../../../store/uiStore';
import type { CalendarEvent } from '../../../types/domain';

export interface MobileEventEditorState {
  editingId: string | null;
  setEditingId: Dispatch<SetStateAction<string | null>>;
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
  handleSaveEdit: (evt: CalendarEvent) => Promise<void>;
  startEdit: (evt: CalendarEvent) => void;
}

/** Inline edit state for the events listed in the mobile day sheet. */
export function useMobileEventEditor(onUpdate: UpdateEventHandler): MobileEventEditorState {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editDesc, setEditDesc] = useState('');
  const [editStartDate, setEditStartDate] = useState('');
  const [editEndDate, setEditEndDate] = useState('');
  const [editColor, setEditColor] = useState(EVENT_COLORS[0]);
  const [editTags, setEditTags] = useState<string[]>([]);
  const [editSaving, setEditSaving] = useState(false);

  const handleSaveEdit = async (evt: CalendarEvent) => {
    if (!editTitle.trim()) return;
    setEditSaving(true);
    try {
      await onUpdate(evt.id, {
        title: editTitle.trim(),
        description: editDesc.trim() || null,
        start_date: editStartDate || evt.start_date,
        end_date: editEndDate && editEndDate >= (editStartDate || evt.start_date) ? editEndDate : null,
        color: editColor,
        tags: editTags,
      });
      setEditingId(null);
    } catch {
      pushError("Couldn't save event.");
    } finally {
      setEditSaving(false);
    }
  };

  const startEdit = (evt: CalendarEvent) => {
    setEditingId(evt.id);
    setEditTitle(evt.title);
    setEditDesc(evt.description || '');
    setEditStartDate(evt.start_date || '');
    setEditEndDate(evt.end_date || '');
    setEditColor(evt.color || EVENT_COLORS[0]);
    setEditTags(evt.tags || []);
  };

  return {
    editingId,
    setEditingId,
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
    handleSaveEdit,
    startEdit,
  };
}
