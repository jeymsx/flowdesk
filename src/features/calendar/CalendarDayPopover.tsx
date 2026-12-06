import { useState, useEffect, useRef, useCallback, useId, type FormEvent } from 'react';
import { createPortal } from 'react-dom';
import { useAuthStore } from '../../store/authStore';
import { useTagsStore } from '../../store/tagsStore';
import ConfirmModal from '../../components/ConfirmModal';
import TagSelector from '../../components/TagSelector';
import HexPickerBtn from '../../components/HexPickerBtn';
import { Button, IconButton, Input, Textarea, DEFAULT_ITEM_COLOR } from '../../components/ui';
import { LAYERS } from '../../components/ui/layers';
import { useDialog } from '../../hooks/useDialog';
import {
  EVENT_COLORS,
  FOCUS_RING,
  FOCUS_RING_OFFSET,
  PRESS,
  SWATCH_MOTION,
  toDateStr,
  truncateTitle,
  type AddEventHandler,
  type DeleteEventHandler,
} from './calendarUtils';
import { pushError } from './calendarWidgetUtils';
import type { CalendarEvent } from '../../types/domain';

// ── Day popover (anchored below the clicked cell, no overlay) ─────────────────

const POPOVER_W = 292;

function computeDayPopoverPos(anchorEl: HTMLElement) {
  const rect = anchorEl.getBoundingClientRect();
  const MARGIN = 12;
  const spaceBelow = window.innerHeight - rect.bottom - MARGIN;
  const spaceAbove = rect.top - MARGIN;
  const showAbove = spaceBelow < 320 && spaceAbove > spaceBelow;
  const top = showAbove ? MARGIN : rect.bottom + 4;
  const maxHeight = showAbove ? spaceAbove - 4 : spaceBelow;
  const left = Math.max(MARGIN, Math.min(rect.left, window.innerWidth - POPOVER_W - MARGIN));
  return { top, left, maxHeight };
}

export interface CalendarDayPopoverProps {
  date: Date;
  anchorEl: HTMLElement;
  dayEvents: CalendarEvent[];
  onClose: () => void;
  onAdd: AddEventHandler;
  onDelete: DeleteEventHandler;
}

export default function CalendarDayPopover({ date, anchorEl, dayEvents, onClose, onAdd, onDelete }: CalendarDayPopoverProps) {
  const popoverRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [endDate, setEndDate] = useState('');
  const [color, setColor] = useState(EVENT_COLORS[0]);
  const [addTags, setAddTags] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);
  const [confirmEvt, setConfirmEvt] = useState<CalendarEvent | null>(null);
  const userId = useAuthStore((s) => s.user?.id);
  const tags = useTagsStore((s) => s.tags);
  const addTag = useTagsStore((s) => s.addTag);
  const titleId = useId();
  const endDateId = useId();

  // Latest onClose / confirm state for the outside-click listener, so it is
  // registered once.
  const onCloseRef = useRef(onClose);
  const confirmOpenRef = useRef(false);
  useEffect(() => {
    onCloseRef.current = onClose;
    confirmOpenRef.current = !!confirmEvt;
  });

  // Position: prefer below the cell, flip above if not enough space; tracks on scroll/resize
  const [pos, setPos] = useState(() => computeDayPopoverPos(anchorEl));
  const updatePos = useCallback(() => setPos(computeDayPopoverPos(anchorEl)), [anchorEl]);
  useEffect(() => {
    window.addEventListener('scroll', updatePos, true);
    window.addEventListener('resize', updatePos);
    return () => {
      window.removeEventListener('scroll', updatePos, true);
      window.removeEventListener('resize', updatePos);
    };
  }, [updatePos]);

  // Focus the title on open, Escape closes (the delete confirm sits above it on
  // the dialog stack), focus returns to the day cell on close.
  useDialog(popoverRef, { onClose, initialFocusRef: inputRef, trap: false });

  useEffect(() => {
    // Dismiss on outside click (deferred so the opening click doesn't immediately close).
    // Clicks in the portaled confirm modal count as inside.
    const onOutside = (e: MouseEvent) => {
      if (confirmOpenRef.current) return;
      // Cast: a mousedown target is always a Node.
      if (popoverRef.current && !popoverRef.current.contains(e.target as Node)) onCloseRef.current();
    };
    const t = setTimeout(() => document.addEventListener('mousedown', onOutside), 0);
    return () => {
      clearTimeout(t);
      document.removeEventListener('mousedown', onOutside);
    };
  }, []);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!title.trim()) return;
    setSaving(true);
    try {
      await onAdd(title.trim(), toDateStr(date), endDate || null, color, description.trim(), addTags);
      setTitle('');
      setDescription('');
      setEndDate('');
      setColor(EVENT_COLORS[0]);
      setAddTags([]);
    } catch {
      pushError("Couldn't save event. Try again.");
    } finally {
      setSaving(false);
    }
  };

  return createPortal(
    <>
      {confirmEvt && (
        <ConfirmModal
          title="Delete event?"
          message={`"${truncateTitle(confirmEvt.title)}" will be permanently deleted.`}
          confirmLabel="Delete"
          onConfirm={() => { onDelete(confirmEvt.id); setConfirmEvt(null); }}
          onCancel={() => setConfirmEvt(null)}
        />
      )}
      <div
        ref={popoverRef}
        role="dialog"
        aria-labelledby={titleId}
        tabIndex={-1}
        style={{ position: 'fixed', top: pos.top, left: pos.left, width: POPOVER_W, maxHeight: pos.maxHeight, zIndex: LAYERS.popover }}
        className="bg-surface rounded-2xl shadow-2xl border border-line overflow-hidden flex flex-col focus:outline-none"
      >
        {/* Accent bar */}
        <div className="h-1 w-full bg-gradient-to-r from-accent-400 to-accent-600 shrink-0" />

        <div className="p-4 overflow-y-auto flex-1">
          {/* Header */}
          <div className="flex items-center justify-between mb-3">
            <div>
              <p id={titleId} className="text-sm font-semibold text-fg">
                {date.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
              </p>
              {dayEvents.length > 0 && (
                <p className="text-xs text-fg-subtle mt-0.5">
                  {dayEvents.length} task{dayEvents.length !== 1 ? 's' : ''}
                </p>
              )}
            </div>
            <IconButton size="sm" label="Close" title={false} onClick={onClose}>
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </IconButton>
          </div>

          {/* Existing events for this day */}
          {dayEvents.length > 0 && (
            <div className="mb-3 space-y-1 max-h-28 overflow-y-auto">
              {dayEvents.map((evt) => (
                <div key={evt.id} className="flex items-center gap-2 group">
                  <div className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: evt.color || DEFAULT_ITEM_COLOR }} aria-hidden="true" />
                  <p className={`flex-1 text-xs truncate ${evt.completed ? 'line-through text-fg-subtle' : 'text-fg-secondary'}`}>
                    {evt.title}
                  </p>
                  <button
                    type="button"
                    onClick={(e) => { e.stopPropagation(); setConfirmEvt(evt); }}
                    aria-label={`Delete event "${truncateTitle(evt.title)}"`}
                    className={`opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 focus-visible:opacity-100 [@media(hover:none)]:opacity-100 p-0.5 rounded text-fg-icon hover:text-danger transition-[opacity,color] duration-150 ease-out ${FOCUS_RING}`}
                  >
                    <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>
              ))}
            </div>
          )}

          {dayEvents.length > 0 && <div className="border-t border-line-subtle mb-3" />}

          {/* Add form */}
          <form onSubmit={handleSubmit} className="space-y-3">
            <Input
              ref={inputRef}
              label="Event title"
              hideLabel
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Add a new event…"
            />
            <Textarea
              label="Description"
              hideLabel
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Description (optional)…"
              rows={2}
            />
            <TagSelector
              selected={addTags}
              onChange={setAddTags}
              tags={tags}
              onCreateTag={(name: string) => addTag(userId as string, name).catch(() => pushError("Couldn't create tag."))}
            />
            <div>
              <label htmlFor={endDateId} className="block text-xs text-fg-subtle mb-1 font-medium">End date (optional)</label>
              <input
                id={endDateId}
                type="date"
                value={endDate}
                min={toDateStr(date)}
                onChange={(e) => setEndDate(e.target.value)}
                className="w-full px-3 py-1.5 bg-surface-muted border border-line-strong rounded-xl text-sm text-fg focus:outline-none focus:ring-2 focus:ring-accent-500 dark:[color-scheme:dark]"
              />
            </div>
            <div className="flex gap-1.5 items-center">
              {EVENT_COLORS.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setColor(c)}
                  aria-label={`Color ${c}`}
                  aria-pressed={color === c}
                  className={`w-5 h-5 rounded-full shrink-0 ${SWATCH_MOTION} ${FOCUS_RING_OFFSET}`}
                  style={{ backgroundColor: c, outline: color === c ? `2px solid ${c}` : 'none', outlineOffset: 2 }}
                />
              ))}
              <HexPickerBtn color={color} onChange={setColor} size="sm" presets={EVENT_COLORS} />
            </div>
            <div className="flex gap-2 pt-1">
              <Button
                type="submit"
                disabled={saving || !title.trim()}
                className="flex-1"
              >
                {saving ? '…' : '+ Add'}
              </Button>
              <button
                type="button"
                onClick={onClose}
                className={`px-4 py-2.5 bg-surface-subtle text-fg-control text-sm font-medium rounded-xl hover:bg-surface-strong ${PRESS} ${FOCUS_RING}`}
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      </div>
    </>,
    document.body
  );
}
