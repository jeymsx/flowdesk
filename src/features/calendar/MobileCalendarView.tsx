import { useState, useEffect, useId, type FormEvent } from 'react';
import { useAuthStore } from '../../store/authStore';
import { useEventsStore } from '../../store/eventsStore';
import { useTagsStore } from '../../store/tagsStore';
import { useUIStore } from '../../store/uiStore';
import ConfirmModal from '../../components/ConfirmModal';
import BottomSheet from '../../layout/BottomSheet';
import TagSelector from '../../components/TagSelector';
import HexPickerBtn, { isLightColor } from '../../components/HexPickerBtn';
import { Button, IconButton, Input, Spinner, DEFAULT_ITEM_COLOR, ON_COLOR } from '../../components/ui';
import {
  DAY_LABELS,
  EVENT_COLORS,
  FOCUS_RING,
  FOCUS_RING_OFFSET,
  PRESS,
  toDateStr,
  isToday,
  getMonthGrid,
  getEventsForDay,
  truncateTitle,
  dayCellLabel,
  type AddEventHandler,
  type UpdateEventHandler,
  type DeleteEventHandler,
} from './calendarUtils';
import type { CalendarEvent, CalendarEventUpdate } from '../../types/domain';

const pushError = (message: string) => useUIStore.getState().pushError(message);
// Touch-first swatches: press feedback only (no sticky hover scale).
const SWATCH_PRESS = 'transition-transform duration-150 ease-out active:scale-[0.97] motion-reduce:transform-none';

// ── Day Detail Sheet ──────────────────────────────────────────────────────────

interface DayDetailSheetProps {
  open: boolean;
  onClose: () => void;
  selectedDate: Date | null;
  events: CalendarEvent[];
  onAdd: AddEventHandler;
  onDelete: DeleteEventHandler;
  onUpdate: UpdateEventHandler;
}

function DayDetailSheet({ open, onClose, selectedDate, events, onAdd, onDelete, onUpdate }: DayDetailSheetProps) {
  const [title, setTitle] = useState('');
  const [desc, setDesc] = useState('');
  const [endDate, setEndDate] = useState('');
  const [color, setColor] = useState(EVENT_COLORS[0]);
  const [addTags, setAddTags] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editDesc, setEditDesc] = useState('');
  const [editStartDate, setEditStartDate] = useState('');
  const [editEndDate, setEditEndDate] = useState('');
  const [editColor, setEditColor] = useState(EVENT_COLORS[0]);
  const [editTags, setEditTags] = useState<string[]>([]);
  const [editSaving, setEditSaving] = useState(false);
  const [confirmEvt, setConfirmEvt] = useState<CalendarEvent | null>(null);
  const userId = useAuthStore((s) => s.user?.id);
  const tags = useTagsStore((s) => s.tags);
  const addTag = useTagsStore((s) => s.addTag);
  const endDateId = useId();
  const editStartId = useId();
  const editEndId = useId();

  const dateStr = selectedDate ? toDateStr(selectedDate) : '';
  const dayEvents = selectedDate ? getEventsForDay(selectedDate, events) : [];

  const handleAdd = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!title.trim()) return;
    setSaving(true);
    try {
      await onAdd(title.trim(), dateStr, endDate || null, color, desc.trim(), addTags);
      setTitle('');
      setDesc('');
      setEndDate('');
      setColor(EVENT_COLORS[0]);
      setAddTags([]);
    } catch {
      pushError("Couldn't save event.");
    } finally {
      setSaving(false);
    }
  };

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

  const dateLabel = selectedDate
    ? selectedDate.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })
    : '';

  return (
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
      <BottomSheet open={open} onClose={onClose} label="Day events" maxHeight="80vh">
        <div className="px-5 pt-2 pb-4">
          {/* Date header */}
          <div className="mb-4">
            <p className="text-xs text-fg-subtle uppercase tracking-widest font-semibold">Selected</p>
            <p className="text-lg font-bold text-fg leading-tight">{dateLabel}</p>
          </div>

          {/* Add form */}
          <form onSubmit={handleAdd} className="space-y-3 mb-5 pb-5 border-b border-line-subtle">
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Add a new event…"
              aria-label="Event title"
              className="w-full px-4 py-3 bg-surface-muted border border-line-strong rounded-2xl text-sm text-fg placeholder-fg-placeholder focus:outline-none focus:ring-2 focus:ring-accent-500"
            />
            <textarea
              value={desc}
              onChange={(e) => setDesc(e.target.value)}
              placeholder="Description (optional)…"
              aria-label="Description"
              rows={2}
              className="w-full px-4 py-2 bg-surface-muted border border-line-strong rounded-2xl text-sm text-fg placeholder-fg-placeholder focus:outline-none focus:ring-2 focus:ring-accent-500 resize-none"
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
                min={dateStr}
                onChange={(e) => setEndDate(e.target.value)}
                className="w-full px-4 py-2.5 bg-surface-muted border border-line-strong rounded-2xl text-sm text-fg focus:outline-none focus:ring-2 focus:ring-accent-500 dark:[color-scheme:dark]"
              />
            </div>
            <div className="flex gap-2 items-center">
              {EVENT_COLORS.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setColor(c)}
                  aria-label={`Color ${c}`}
                  aria-pressed={color === c}
                  className={`w-6 h-6 rounded-full ${SWATCH_PRESS} ${FOCUS_RING_OFFSET}`}
                  style={{ backgroundColor: c, outline: color === c ? `2.5px solid ${c}` : 'none', outlineOffset: 2 }}
                />
              ))}
              <HexPickerBtn color={color} onChange={setColor} presets={EVENT_COLORS} />
            </div>
            <div className="flex gap-2 pt-1">
              <Button
                type="submit"
                disabled={saving || !title.trim()}
                className="flex-1 active:bg-accent-600"
              >
                {saving ? '…' : '+ Add'}
              </Button>
              <button
                type="button"
                onClick={() => { setTitle(''); setDesc(''); setEndDate(''); setColor(EVENT_COLORS[0]); setAddTags([]); }}
                className={`px-4 py-2.5 bg-surface-subtle text-fg-control text-sm font-medium rounded-xl hover:bg-surface-strong ${PRESS} ${FOCUS_RING}`}
              >
                Cancel
              </button>
            </div>
          </form>

          {/* Events list */}
          {dayEvents.length === 0 ? (
            <p className="text-sm text-fg-subtle text-center py-4">No events on this day</p>
          ) : (
            <div className="space-y-3">
              {dayEvents.map((evt) => (
                <div key={evt.id} className="py-2 border-b border-line-subtle last:border-0">
                  {editingId === evt.id ? (
                    <div className="space-y-2">
                      <Input
                        autoFocus
                        label="Event title"
                        hideLabel
                        type="text"
                        value={editTitle}
                        onChange={(e) => setEditTitle(e.target.value)}
                      />
                      <textarea
                        value={editDesc}
                        onChange={(e) => setEditDesc(e.target.value)}
                        placeholder="Description…"
                        aria-label="Description"
                        rows={2}
                        className="w-full px-3 py-1.5 bg-surface-muted border border-line-strong rounded-xl text-xs text-fg placeholder-fg-placeholder focus:outline-none focus:ring-2 focus:ring-accent-500 resize-none"
                      />
                      <TagSelector
                        selected={editTags}
                        onChange={setEditTags}
                        tags={tags}
                        onCreateTag={(name: string) => addTag(userId as string, name).catch(() => pushError("Couldn't create tag."))}
                      />
                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label htmlFor={editStartId} className="block text-xs text-fg-subtle mb-0.5 font-medium uppercase tracking-wide">Start date</label>
                          <input
                            id={editStartId}
                            type="date"
                            value={editStartDate}
                            onChange={(e) => {
                              setEditStartDate(e.target.value);
                              if (editEndDate && editEndDate < e.target.value) setEditEndDate('');
                            }}
                            className="w-full px-3 py-2 bg-surface-muted border border-line-strong rounded-xl text-xs text-fg focus:outline-none focus:ring-2 focus:ring-accent-500 dark:[color-scheme:dark]"
                          />
                        </div>
                        <div>
                          <label htmlFor={editEndId} className="block text-xs text-fg-subtle mb-0.5 font-medium uppercase tracking-wide">End date</label>
                          <input
                            id={editEndId}
                            type="date"
                            value={editEndDate}
                            min={editStartDate || evt.start_date}
                            onChange={(e) => setEditEndDate(e.target.value)}
                            className="w-full px-3 py-2 bg-surface-muted border border-line-strong rounded-xl text-xs text-fg focus:outline-none focus:ring-2 focus:ring-accent-500 dark:[color-scheme:dark]"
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
                            className={`w-5 h-5 rounded-full ${SWATCH_PRESS} ${FOCUS_RING_OFFSET}`}
                            style={{ backgroundColor: c, outline: editColor === c ? `2px solid ${c}` : 'none', outlineOffset: 2 }}
                          />
                        ))}
                        <HexPickerBtn color={editColor} onChange={setEditColor} size="sm" presets={EVENT_COLORS} />
                      </div>
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => handleSaveEdit(evt)}
                          disabled={editSaving || !editTitle.trim()}
                          className={`flex-1 py-2 bg-accent-500 hover:bg-accent-600 disabled:opacity-50 text-on-accent text-sm font-bold rounded-xl ${PRESS} ${FOCUS_RING_OFFSET}`}
                        >
                          {editSaving ? 'Saving…' : 'Save'}
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingId(null)}
                          className={`px-4 py-2 rounded-xl border border-line-strong text-fg-body text-sm font-medium ${PRESS} ${FOCUS_RING}`}
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-start gap-3">
                      <div className="w-2.5 h-2.5 rounded-full mt-1.5 shrink-0" style={{ backgroundColor: evt.color || DEFAULT_ITEM_COLOR }} aria-hidden="true" />
                      <div className="flex-1 min-w-0">
                        <p className={`text-sm font-medium break-words [overflow-wrap:anywhere] ${evt.completed ? 'line-through text-fg-subtle' : 'text-fg'}`}>
                          {evt.title}
                        </p>
                        {evt.description && (
                          <p className="text-xs text-fg-subtle mt-0.5 break-words [overflow-wrap:anywhere]">{evt.description}</p>
                        )}
                        {evt.end_date && evt.end_date !== evt.start_date && (
                          <p className="text-xs text-fg-subtle mt-0.5">Until {evt.end_date}</p>
                        )}
                      </div>
                      <div className="flex gap-1 shrink-0">
                        <IconButton
                          label="Edit event"
                          title={false}
                          onClick={() => startEdit(evt)}
                        >
                          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                          </svg>
                        </IconButton>
                        <IconButton
                          variant="danger"
                          label="Delete event"
                          title={false}
                          onClick={() => setConfirmEvt(evt)}
                        >
                          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                          </svg>
                        </IconButton>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </BottomSheet>
    </>
  );
}

// ── Main Mobile Calendar ──────────────────────────────────────────────────────

export default function MobileCalendarView() {
  const userId = useAuthStore((s) => s.user?.id);
  const allEvents = useEventsStore((s) => s.events);
  const loading = useEventsStore((s) => s.loading);
  const load = useEventsStore((s) => s.load);
  const addEvent = useEventsStore((s) => s.addEvent);
  const updateEvent = useEventsStore((s) => s.updateEvent);
  const deleteEvent = useEventsStore((s) => s.deleteEvent);
  const loadTags = useTagsStore((s) => s.load);

  const today = new Date();
  const [year, setYear] = useState(today.getFullYear());
  const [month, setMonth] = useState(today.getMonth());
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);

  useEffect(() => { load(userId); }, [userId, load]);
  useEffect(() => { if (userId) loadTags(userId); }, [userId, loadTags]);

  const monthStart = toDateStr(new Date(year, month, 1));
  const monthEnd = toDateStr(new Date(year, month + 1, 0));
  const events = allEvents.filter((e) => {
    const end = e.end_date || e.start_date;
    return e.start_date <= monthEnd && end >= monthStart;
  });

  const weeks = getMonthGrid(year, month);
  const monthLabel = new Date(year, month).toLocaleDateString('en-US', { month: 'long', year: 'numeric' });

  const isCurrentMonth = year === today.getFullYear() && month === today.getMonth();
  const prevMonth = () => { if (month === 0) { setYear(y => y - 1); setMonth(11); } else setMonth(m => m - 1); };
  const nextMonth = () => { if (month === 11) { setYear(y => y + 1); setMonth(0); } else setMonth(m => m + 1); };
  const goToday = () => { setYear(today.getFullYear()); setMonth(today.getMonth()); };

  // Cast: the old code passed userId through as-is; adding is only reachable signed in.
  const handleAdd: AddEventHandler = (title, startDate, endDate, color, description, tags = []) =>
    addEvent(userId as string, title, startDate, endDate, color, description, tags);

  const handleUpdate = (id: string, updates: CalendarEventUpdate) => updateEvent(id, updates);

  const handleDelete = async (id: string) => {
    try { await deleteEvent(id); } catch { pushError("Couldn't delete event."); }
  };

  return (
    <div className="h-full flex flex-col bg-surface overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 shrink-0 border-b border-line-subtle">
        <div className="flex items-center gap-2">
          <svg className="w-5 h-5 text-accent-fg" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
          </svg>
          <span className="text-lg font-bold text-fg">{monthLabel}</span>
        </div>
        <div className="flex items-center gap-1">
          {!isCurrentMonth && (
            <button
              type="button"
              onClick={goToday}
              className={`px-2 py-1 text-xs font-medium rounded-lg bg-accent-500/15 text-accent-fg hover:bg-accent-500/25 mr-1 ${PRESS} ${FOCUS_RING}`}
            >
              Today
            </button>
          )}
          <button type="button" onClick={prevMonth} aria-label="Previous month" className={`p-2 rounded-xl hover:bg-surface-subtle text-fg-neutral ${PRESS} ${FOCUS_RING}`}>
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5} aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          <button type="button" onClick={nextMonth} aria-label="Next month" className={`p-2 rounded-xl hover:bg-surface-subtle text-fg-neutral ${PRESS} ${FOCUS_RING}`}>
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5} aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
            </svg>
          </button>
        </div>
      </div>

      {/* Day labels */}
      <div className="grid grid-cols-7 px-2 py-2 shrink-0 border-b border-line-subtle" aria-hidden="true">
        {DAY_LABELS.map((d) => (
          <div key={d} className="text-center text-xs font-bold text-fg-subtle uppercase tracking-wide">
            {d}
          </div>
        ))}
      </div>

      {/* Grid */}
      {loading ? (
        <div className="flex-1 flex items-center justify-center">
          <Spinner size="lg" />
        </div>
      ) : (
        <div
          className="flex-1 min-h-0 px-2 py-2"
          style={{ display: 'grid', gridTemplateRows: `repeat(${weeks.length}, 1fr)`, gap: 4 }}
        >
          {weeks.map((week, wi) => (
            <div key={wi} className="grid grid-cols-7 gap-1 min-h-0">
              {week.map(({ date, current }, i) => {
                const tod = isToday(date);
                const sel = selectedDate && toDateStr(date) === toDateStr(selectedDate);
                const dayEvts = current ? getEventsForDay(date, events) : [];

                return (
                  <button
                    type="button"
                    key={i}
                    disabled={!current}
                    tabIndex={current ? undefined : -1}
                    aria-label={dayCellLabel(date, dayEvts.length)}
                    aria-current={tod ? 'date' : undefined}
                    onClick={() => { if (current) setSelectedDate(date); }}
                    className={`flex flex-col p-0.5 rounded-xl transition-colors overflow-hidden min-h-0 ${FOCUS_RING} ${
                      !current
                        ? 'opacity-40 pointer-events-none'
                        : sel
                          ? 'bg-accent-500/10'
                          : 'active:bg-surface-subtle'
                    }`}
                  >
                    {/* Day number */}
                    <span className={`text-sm font-semibold w-7 h-7 flex items-center justify-center rounded-full shrink-0 mx-auto ${
                      tod
                        ? 'bg-accent-500 text-on-accent font-bold'
                        : sel
                          ? 'text-accent-fg font-bold'
                          : 'text-fg-soft'
                    }`}>
                      {date.getDate()}
                    </span>
                    {/* Event chips */}
                    {dayEvts.length > 0 && (
                      <div className="mt-0.5 flex flex-col gap-px w-full overflow-hidden" aria-hidden="true">
                        {dayEvts.slice(0, 2).map((evt) => (
                          <div
                            key={evt.id}
                            className="text-xs font-bold px-1 py-px rounded-sm truncate leading-tight w-full"
                            style={{ backgroundColor: evt.color || DEFAULT_ITEM_COLOR, color: isLightColor(evt.color || DEFAULT_ITEM_COLOR) ? ON_COLOR.dark : ON_COLOR.light }}
                          >
                            {evt.title}
                          </div>
                        ))}
                        {dayEvts.length > 2 && (
                          <span className="text-xs text-fg-subtle pl-0.5 leading-tight">
                            +{dayEvts.length - 2}
                          </span>
                        )}
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          ))}
        </div>
      )}

      {/* Day detail bottom sheet */}
      <DayDetailSheet
        key={selectedDate ? toDateStr(selectedDate) : 'none'}
        open={!!selectedDate}
        onClose={() => setSelectedDate(null)}
        selectedDate={selectedDate}
        events={allEvents}
        onAdd={handleAdd}
        onDelete={handleDelete}
        onUpdate={handleUpdate}
      />
    </div>
  );
}
