import { useId, type RefObject } from 'react';
import { createPortal } from 'react-dom';
import TagSelector from '../../components/TagSelector';
import HexPickerBtn from '../../components/HexPickerBtn';
import { Button, IconButton, Input, Textarea, EVENT_COLORS } from '../../components/ui';
import { PRESS } from './constants';
import { FOCUS_RING } from '../../components/ui/focus';
import type { Tag } from '../../types/domain';
import type { QuickAddState } from './useQuickAdd';

interface QuickAddButtonProps {
  buttonRef: RefObject<HTMLButtonElement>;
  sidebarOpen: boolean;
  expanded: boolean;
  onOpen: () => void;
}

export function QuickAddButton({ buttonRef, sidebarOpen, expanded, onOpen }: QuickAddButtonProps) {
  return (
    <div className="px-3 py-2 border-b border-line-subtle shrink-0">
      <button
        type="button"
        ref={buttonRef}
        onClick={onOpen}
        title={!sidebarOpen ? 'Add task' : undefined}
        aria-label={!sidebarOpen ? 'Add task' : undefined}
        aria-haspopup="dialog"
        aria-expanded={expanded}
        className={`w-full flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold border border-accent-200 dark:border-accent-500/25 text-accent-fg bg-accent-500/5 hover:bg-accent-500/10 hover:border-accent-400 dark:hover:border-accent-400 transition-[background-color,border-color,transform] duration-150 ease-out active:scale-[0.97] ${FOCUS_RING} ${!sidebarOpen ? 'justify-center' : ''}`}
      >
        <svg className="w-3.5 h-3.5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5} aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
        </svg>
        {sidebarOpen && <span>Add task</span>}
      </button>
    </div>
  );
}

interface QuickAddPopoverProps {
  quickAdd: QuickAddState;
  anchorRef: RefObject<HTMLButtonElement>;
  sidebarOpen: boolean;
  today: string;
  tags: Tag[];
  onCreateTag: (name: string) => unknown;
}

export function QuickAddPopover({ quickAdd, anchorRef, sidebarOpen, today, tags, onCreateTag }: QuickAddPopoverProps) {
  const {
    closeQuickAdd, handleQuickAdd,
    quickTitle, setQuickTitle, quickDesc, setQuickDesc, quickEndDate, setQuickEndDate,
    quickColor, setQuickColor, quickTags, setQuickTags, quickLoading,
  } = quickAdd;
  const titleId = useId();
  const endDateId = useId();

  return createPortal(
    <div className="fixed inset-0 z-popover" onClick={closeQuickAdd}>
      <div
        role="dialog"
        aria-labelledby={titleId}
        className="absolute bg-surface rounded-2xl shadow-2xl border border-line w-72 overflow-hidden max-h-[calc(100vh-16px)] overflow-y-auto"
        style={{
          left: sidebarOpen ? 244 : 68,
          // Clamp so the form never starts above the viewport on short screens.
          top: Math.max(8, Math.min(
            anchorRef.current ? anchorRef.current.getBoundingClientRect().top : 300,
            window.innerHeight - 380
          )),
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="h-1 w-full bg-gradient-to-r from-accent-400 to-accent-600" aria-hidden="true" />
        <div className="p-4">
          <div className="flex items-center justify-between mb-3">
            <h4 id={titleId} className="text-sm font-semibold text-fg">New Task</h4>
            <IconButton size="sm" label="Close" onClick={closeQuickAdd}>
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </IconButton>
          </div>
          <form onSubmit={handleQuickAdd} className="space-y-3">
            <Input
              label="Task title" hideLabel
              autoFocus type="text" value={quickTitle}
              onChange={(e) => setQuickTitle(e.target.value)}
              placeholder="Task title…"
            />
            <Textarea
              label="Description (optional)" hideLabel
              value={quickDesc} onChange={(e) => setQuickDesc(e.target.value)}
              placeholder="Description (optional)…" rows={2}
            />
            <TagSelector selected={quickTags} onChange={setQuickTags} tags={tags} onCreateTag={onCreateTag} />
            <div>
              <label htmlFor={endDateId} className="block text-xs text-fg-subtle mb-1 font-medium">End date (optional)</label>
              {/* Label stays native: its colour (fg-icon) differs from Input's label. */}
              <Input
                id={endDateId} size="sm"
                type="date" value={quickEndDate} min={today}
                onChange={(e) => setQuickEndDate(e.target.value)}
              />
            </div>
            <div className="flex gap-1.5 items-center" role="group" aria-label="Task color">
              {EVENT_COLORS.map((c) => (
                <button key={c} type="button" onClick={() => setQuickColor(c)}
                  aria-label={`Color ${c}`}
                  aria-pressed={quickColor === c}
                  className={`w-5 h-5 rounded-full transition-transform hover:scale-110 shrink-0 ${FOCUS_RING}`}
                  style={{ backgroundColor: c, outline: quickColor === c ? `2px solid ${c}` : 'none', outlineOffset: 2 }}
                />
              ))}
              <HexPickerBtn color={quickColor} onChange={setQuickColor} size="sm" presets={EVENT_COLORS} />
            </div>
            <div className="flex gap-2 pt-1">
              <Button type="submit" className="flex-1" disabled={quickLoading || !quickTitle.trim()}>
                {quickLoading ? '…' : '+ Add'}
              </Button>
              <button type="button" onClick={closeQuickAdd}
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
