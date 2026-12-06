import { useId } from 'react';
import { createPortal } from 'react-dom';
import TagSelector from '../../components/TagSelector';
import HexPickerBtn from '../../components/HexPickerBtn';
import { Button, IconButton, Input, Textarea } from '../../components/ui';
import { EVENT_COLORS, FOCUS_RING, FOCUS_RING_OFFSET, PRESS, SWATCH_MOTION } from '../calendar/calendarUtils';
import type { TaskEditorState } from './useTaskEditor';
import type { CalendarEvent, Tag } from '../../types/domain';

export interface TaskEditPopoverProps {
  editor: TaskEditorState;
  editEvt: CalendarEvent;
  tags: Tag[];
  onCreateTag: (name: string) => unknown;
}

/** Edit task popover (portal, anchored to the row's edit button). */
export default function TaskEditPopover({ editor, editEvt, tags, onCreateTag }: TaskEditPopoverProps) {
  const editHeadingId = useId();
  const editStartId = useId();
  const editEndId = useId();
  const {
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
    setConfirmId,
    editPanelRef,
    editTitleRef,
    saveEdit,
  } = editor;

  return createPortal(
    <div className="fixed inset-0 z-popover" onClick={() => setEditingId(null)}>
      <div
        ref={editPanelRef}
        role="dialog"
        aria-labelledby={editHeadingId}
        tabIndex={-1}
        className="absolute bg-surface rounded-2xl shadow-2xl border border-line w-80 max-h-[calc(100vh-16px)] overflow-y-auto overflow-x-hidden"
        style={{
          left: editPopPos.left,
          top: editPopPos.top,
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="h-1 w-full bg-gradient-to-r from-accent-400 to-accent-600" />
        <div className="p-5">
          {/* Header */}
          <div className="flex items-center justify-between mb-4">
            <h4 id={editHeadingId} className="text-sm font-bold text-fg">Edit Task</h4>
            <div className="flex items-center gap-1">
              <IconButton
                variant="danger"
                label="Delete task"
                onClick={() => { setEditingId(null); setConfirmId(editingId); }}
              >
                <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
              </IconButton>
              <IconButton label="Close" title={false} onClick={() => setEditingId(null)}>
                <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </IconButton>
            </div>
          </div>

          <div className="space-y-3">
            {/* Title */}
            <Input
              ref={editTitleRef}
              label="Task title"
              hideLabel
              size="lg"
              type="text"
              value={editTitle}
              onChange={(e) => setEditTitle(e.target.value)}
              placeholder="Task title"
              className="focus:border-transparent"
            />

            {/* Description */}
            <Textarea
              label="Description"
              hideLabel
              size="lg"
              value={editDesc}
              onChange={(e) => setEditDesc(e.target.value)}
              placeholder="Add a description…"
              rows={2}
              className="focus:border-transparent"
            />

            {/* Tags */}
            <TagSelector
              selected={editTags}
              onChange={setEditTags}
              tags={tags}
              onCreateTag={onCreateTag}
            />

            {/* Dates */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor={editStartId} className="block text-xs font-medium text-fg-muted mb-1.5">Start date</label>
                <input
                  id={editStartId}
                  type="date"
                  value={editStartDate}
                  onChange={(e) => {
                    setEditStartDate(e.target.value);
                    if (editEndDate && editEndDate < e.target.value) setEditEndDate('');
                  }}
                  className="w-full px-3 py-2 bg-surface-muted border border-line-strong rounded-xl text-xs text-fg focus:outline-none focus:ring-2 focus:ring-accent-500 focus:border-transparent dark:[color-scheme:dark] transition-shadow"
                />
              </div>
              <div>
                <label htmlFor={editEndId} className="block text-xs font-medium text-fg-muted mb-1.5">End date</label>
                <input
                  id={editEndId}
                  type="date"
                  value={editEndDate}
                  min={editStartDate || editEvt.start_date}
                  onChange={(e) => setEditEndDate(e.target.value)}
                  className="w-full px-3 py-2 bg-surface-muted border border-line-strong rounded-xl text-xs text-fg focus:outline-none focus:ring-2 focus:ring-accent-500 focus:border-transparent dark:[color-scheme:dark] transition-shadow"
                />
              </div>
            </div>

            {/* Color swatches */}
            <div className="flex items-center gap-2 flex-wrap">
              {EVENT_COLORS.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setEditColor(c)}
                  aria-label={`Color ${c}`}
                  aria-pressed={editColor === c}
                  className={`w-6 h-6 rounded-full shrink-0 ${SWATCH_MOTION} ${FOCUS_RING_OFFSET}`}
                  style={{ backgroundColor: c, outline: editColor === c ? `2px solid ${c}` : 'none', outlineOffset: 2 }}
                />
              ))}
              <HexPickerBtn color={editColor} onChange={setEditColor} presets={EVENT_COLORS} />
            </div>

            {/* Actions */}
            <div className="flex gap-2 pt-1">
              <Button
                onClick={() => saveEdit(editEvt)}
                disabled={editSaving || !editTitle.trim()}
                className="flex-1"
              >
                {editSaving ? 'Saving…' : 'Save'}
              </Button>
              <button
                type="button"
                onClick={() => setEditingId(null)}
                className={`px-4 py-2.5 bg-surface-subtle text-fg-control text-sm font-medium rounded-xl hover:bg-surface-strong ${PRESS} ${FOCUS_RING}`}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}
