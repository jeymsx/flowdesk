import { useId } from 'react';
import TagSelector from '../../components/TagSelector';
import HexPickerBtn from '../../components/HexPickerBtn';
import { EVENT_COLORS, FOCUS_RING, FOCUS_RING_OFFSET, PRESS, SWATCH_MOTION } from './calendarUtils';
import type { CalendarFullscreenEditorState } from './useCalendarFullscreenEditor';
import type { CalendarEvent, Tag } from '../../types/domain';

export interface CalendarFullscreenEventEditFormProps {
  evt: CalendarEvent;
  editor: CalendarFullscreenEditorState;
  tags: Tag[];
  onCreateTag: (name: string) => unknown;
}

/** Inline edit form for one event in the fullscreen calendar's side panel. */
export default function CalendarFullscreenEventEditForm({ evt, editor, tags, onCreateTag }: CalendarFullscreenEventEditFormProps) {
  const editStartId = useId();
  const editEndId = useId();
  const {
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
    cancelEdit,
    saveEdit,
  } = editor;

  return (
    <div className="space-y-2">
      <input
        autoFocus
        type="text"
        value={editTitle}
        onChange={(e) => setEditTitle(e.target.value)}
        aria-label="Event title"
        className="w-full px-2.5 py-1.5 bg-surface-muted border border-line-strong rounded-lg text-sm text-fg focus:outline-none focus:ring-2 focus:ring-accent-500"
      />
      <textarea
        value={editDesc}
        onChange={(e) => setEditDesc(e.target.value)}
        placeholder="Description…"
        aria-label="Description"
        rows={2}
        className="w-full px-2.5 py-1.5 bg-surface-muted border border-line-strong rounded-lg text-xs text-fg placeholder-fg-placeholder focus:outline-none focus:ring-2 focus:ring-accent-500 resize-none"
      />
      <TagSelector
        selected={editTags}
        onChange={setEditTags}
        tags={tags}
        onCreateTag={onCreateTag}
      />
      <div className="grid grid-cols-2 gap-2">
        <div>
          <label htmlFor={editStartId} className="block text-xs text-fg-subtle mb-0.5 font-medium">Start date</label>
          <input
            id={editStartId}
            type="date"
            value={editStartDate}
            onChange={(e) => {
              setEditStartDate(e.target.value);
              if (editEndDate && editEndDate < e.target.value) setEditEndDate('');
            }}
            className="w-full px-2.5 py-1.5 bg-surface-muted border border-line-strong rounded-lg text-xs text-fg focus:outline-none focus:ring-2 focus:ring-accent-500 dark:[color-scheme:dark]"
          />
        </div>
        <div>
          <label htmlFor={editEndId} className="block text-xs text-fg-subtle mb-0.5 font-medium">End date</label>
          <input
            id={editEndId}
            type="date"
            value={editEndDate}
            min={editStartDate || evt.start_date}
            onChange={(e) => setEditEndDate(e.target.value)}
            className="w-full px-2.5 py-1.5 bg-surface-muted border border-line-strong rounded-lg text-xs text-fg focus:outline-none focus:ring-2 focus:ring-accent-500 dark:[color-scheme:dark]"
          />
        </div>
      </div>
      <div className="flex gap-1.5 items-center">
        {EVENT_COLORS.map((c) => (
          <button
            key={c}
            type="button"
            onClick={() => setEditColor(c)}
            aria-label={`Color ${c}`}
            aria-pressed={editColor === c}
            className={`w-5 h-5 rounded-full shrink-0 ${SWATCH_MOTION} ${FOCUS_RING_OFFSET}`}
            style={{ backgroundColor: c, outline: editColor === c ? `2px solid ${c}` : 'none', outlineOffset: 2 }}
          />
        ))}
        <HexPickerBtn color={editColor} onChange={setEditColor} size="sm" presets={EVENT_COLORS} />
      </div>
      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => saveEdit(evt)}
          disabled={editSaving || !editTitle.trim()}
          className={`flex-1 py-1.5 bg-accent-500 hover:bg-accent-600 disabled:opacity-50 text-on-accent text-xs font-bold rounded-lg ${PRESS} ${FOCUS_RING_OFFSET}`}
        >
          {editSaving ? 'Saving…' : 'Save'}
        </button>
        <button
          type="button"
          onClick={cancelEdit}
          className={`px-3 py-1.5 bg-surface-subtle text-fg-body text-xs font-medium rounded-lg hover:bg-surface-strong ${PRESS} ${FOCUS_RING}`}
        >
          Cancel
        </button>
      </div>
    </div>
  );
}
