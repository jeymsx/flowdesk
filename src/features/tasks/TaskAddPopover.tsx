import { useId } from 'react';
import { createPortal } from 'react-dom';
import TagSelector from '../../components/TagSelector';
import HexPickerBtn from '../../components/HexPickerBtn';
import { Button, IconButton, Input, Textarea } from '../../components/ui';
import { EVENT_COLORS, FOCUS_RING, FOCUS_RING_OFFSET, PRESS, SWATCH_MOTION, toDateStr } from '../calendar/calendarUtils';
import type { AddTaskState } from './useAddTask';
import type { Tag } from '../../types/domain';

export interface TaskAddPopoverProps {
  add: AddTaskState;
  tags: Tag[];
  onCreateTag: (name: string) => unknown;
}

/** "New Task" popover (portal, anchored to the header's add button). */
export default function TaskAddPopover({ add, tags, onCreateTag }: TaskAddPopoverProps) {
  const addHeadingId = useId();
  const addStartId = useId();
  const addEndId = useId();
  const {
    addTitle,
    setAddTitle,
    addDesc,
    setAddDesc,
    addStartDate,
    setAddStartDate,
    addEndDate,
    setAddEndDate,
    addColor,
    setAddColor,
    addTags,
    setAddTags,
    addLoading,
    addPanelRef,
    addTitleRef,
    addPopPos,
    closeAdd,
    handleAdd,
  } = add;

  return createPortal(
    <div className="fixed inset-0 z-popover" onClick={closeAdd}>
      <div
        ref={addPanelRef}
        role="dialog"
        aria-labelledby={addHeadingId}
        tabIndex={-1}
        className="absolute bg-surface rounded-2xl shadow-2xl border border-line w-72 max-h-[calc(100vh-16px)] overflow-y-auto overflow-x-hidden"
        style={{ left: addPopPos.left, top: addPopPos.top }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="h-1 w-full bg-gradient-to-r from-accent-400 to-accent-600" />
        <div className="p-4">
          <div className="flex items-center justify-between mb-3">
            <h4 id={addHeadingId} className="text-sm font-semibold text-fg">New Task</h4>
            <IconButton size="sm" label="Close" title={false} onClick={closeAdd}>
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </IconButton>
          </div>
          <form onSubmit={handleAdd} className="space-y-3">
            <Input
              ref={addTitleRef}
              label="Task title"
              hideLabel
              type="text"
              value={addTitle}
              onChange={(e) => setAddTitle(e.target.value)}
              placeholder="Task title…"
            />
            <Textarea
              label="Description"
              hideLabel
              value={addDesc}
              onChange={(e) => setAddDesc(e.target.value)}
              placeholder="Description (optional)…"
              rows={2}
            />
            <TagSelector
              selected={addTags}
              onChange={setAddTags}
              tags={tags}
              onCreateTag={onCreateTag}
            />
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label htmlFor={addStartId} className="block text-xs text-fg-subtle mb-1 font-medium">Start date (optional)</label>
                <input
                  id={addStartId}
                  type="date"
                  value={addStartDate}
                  onChange={(e) => {
                    setAddStartDate(e.target.value);
                    if (addEndDate && e.target.value > addEndDate) setAddEndDate(e.target.value);
                  }}
                  className="w-full px-3 py-1.5 bg-surface-muted border border-line-strong rounded-xl text-sm text-fg focus:outline-none focus:ring-2 focus:ring-accent-500 dark:[color-scheme:dark]"
                />
              </div>
              <div>
                <label htmlFor={addEndId} className="block text-xs text-fg-subtle mb-1 font-medium">End date (optional)</label>
                <input
                  id={addEndId}
                  type="date"
                  value={addEndDate}
                  min={addStartDate || toDateStr(new Date())}
                  onChange={(e) => setAddEndDate(e.target.value)}
                  className="w-full px-3 py-1.5 bg-surface-muted border border-line-strong rounded-xl text-sm text-fg focus:outline-none focus:ring-2 focus:ring-accent-500 dark:[color-scheme:dark]"
                />
              </div>
            </div>
            <div className="flex items-center gap-1.5">
              {EVENT_COLORS.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setAddColor(c)}
                  aria-label={`Color ${c}`}
                  aria-pressed={addColor === c}
                  className={`w-5 h-5 rounded-full shrink-0 ${SWATCH_MOTION} ${FOCUS_RING_OFFSET}`}
                  style={{ backgroundColor: c, outline: addColor === c ? `2px solid ${c}` : 'none', outlineOffset: 2 }}
                />
              ))}
              <HexPickerBtn color={addColor} onChange={setAddColor} size="sm" presets={EVENT_COLORS} />
            </div>
            <div className="flex gap-2 pt-1">
              <Button
                type="submit"
                disabled={addLoading || !addTitle.trim()}
                className="flex-1"
              >
                {addLoading ? '…' : '+ Add'}
              </Button>
              <button
                type="button"
                onClick={closeAdd}
                className={`px-4 py-2.5 bg-surface-subtle text-fg-control text-sm font-medium rounded-xl hover:bg-surface-strong ${PRESS} ${FOCUS_RING}`}
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>,
    document.body
  );
}
