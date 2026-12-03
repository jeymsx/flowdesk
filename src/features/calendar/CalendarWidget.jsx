import { useState, useEffect, useRef, useCallback, useId } from 'react';
import { createPortal } from 'react-dom';
import { useAuthStore } from '../../store/authStore';
import { useEventsStore } from '../../store/eventsStore';
import { useTagsStore } from '../../store/tagsStore';
import { useUIStore } from '../../store/uiStore';
import ConfirmModal from '../../components/ConfirmModal';
import TagSelector from '../../components/TagSelector';
import HexPickerBtn, { isLightColor } from '../../components/HexPickerBtn';
import { IconButton, Spinner, DEFAULT_ITEM_COLOR, ON_COLOR } from '../../components/ui';
import {
  DAY_LABELS,
  EVENT_COLORS,
  FOCUS_RING,
  FOCUS_RING_OFFSET,
  PRESS,
  SWATCH_MOTION,
  toDateStr,
  parseLocal,
  isToday,
  getMonthGrid,
  getEventsForDay,
  truncateTitle,
  dayCellLabel,
} from './calendarUtils';

const pushError = (message) => useUIStore.getState().pushError(message);

// ── Day popover (anchored below the clicked cell, no overlay) ─────────────────

const POPOVER_W = 292;

function computeDayPopoverPos(anchorEl) {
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

function DayPopover({ date, anchorEl, dayEvents, onClose, onAdd, onDelete }) {
  const popoverRef = useRef(null);
  const inputRef = useRef(null);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [endDate, setEndDate] = useState('');
  const [color, setColor] = useState(EVENT_COLORS[0]);
  const [addTags, setAddTags] = useState([]);
  const [saving, setSaving] = useState(false);
  const [confirmEvt, setConfirmEvt] = useState(null);
  const userId = useAuthStore((s) => s.user?.id);
  const tags = useTagsStore((s) => s.tags);
  const addTag = useTagsStore((s) => s.addTag);
  const titleId = useId();
  const endDateId = useId();

  // Latest onClose / confirm state for the window + document listeners, so the
  // listeners are registered once and never steal focus on re-render.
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

  // Focus the title on open; give focus back to the day cell on close.
  useEffect(() => {
    const opener = document.activeElement;
    const node = popoverRef.current;
    inputRef.current?.focus();
    return () => {
      // Only if focus was in the popover (don't steal it from an outside click).
      const active = document.activeElement;
      const focusWasInside = !active || active === document.body || node?.contains(active);
      if (focusWasInside && opener instanceof HTMLElement && opener.isConnected) opener.focus();
    };
  }, []);

  useEffect(() => {
    // The delete confirm handles its own Escape; don't close the popover too.
    const onKey = (e) => { if (e.key === 'Escape' && !confirmOpenRef.current) onCloseRef.current(); };
    window.addEventListener('keydown', onKey);
    // Dismiss on outside click (deferred so the opening click doesn't immediately close).
    // Clicks in the portaled confirm modal count as inside.
    const onOutside = (e) => {
      if (confirmOpenRef.current) return;
      if (popoverRef.current && !popoverRef.current.contains(e.target)) onCloseRef.current();
    };
    const t = setTimeout(() => document.addEventListener('mousedown', onOutside), 0);
    return () => {
      window.removeEventListener('keydown', onKey);
      clearTimeout(t);
      document.removeEventListener('mousedown', onOutside);
    };
  }, []);

  const handleSubmit = async (e) => {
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
        style={{ position: 'fixed', top: pos.top, left: pos.left, width: POPOVER_W, maxHeight: pos.maxHeight, zIndex: 9990 }}
        className="bg-surface rounded-2xl shadow-2xl border border-line overflow-hidden flex flex-col"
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
                <p className="text-[10px] text-fg-subtle mt-0.5">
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
                  <p className={`flex-1 text-xs truncate ${evt.completed ? 'line-through text-fg-dim' : 'text-fg-secondary'}`}>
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
            <input
              ref={inputRef}
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Add a new event…"
              aria-label="Event title"
              className="w-full px-3 py-2 bg-surface-muted border border-line-strong rounded-xl text-sm text-fg placeholder-fg-placeholder focus:outline-none focus:ring-2 focus:ring-accent-500"
            />
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Description (optional)…"
              aria-label="Description"
              rows={2}
              className="w-full px-3 py-2 bg-surface-muted border border-line-strong rounded-xl text-sm text-fg placeholder-fg-placeholder focus:outline-none focus:ring-2 focus:ring-accent-500 resize-none"
            />
            <TagSelector
              selected={addTags}
              onChange={setAddTags}
              tags={tags}
              onCreateTag={(name) => addTag(userId, name).catch(() => pushError("Couldn't create tag."))}
            />
            <div>
              <label htmlFor={endDateId} className="block text-[10px] text-fg-icon mb-1 font-medium">End date (optional)</label>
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
              <button
                type="submit"
                disabled={saving || !title.trim()}
                className={`flex-1 py-2.5 bg-accent-500 hover:bg-accent-600 disabled:opacity-40 text-white text-sm font-semibold rounded-xl ${PRESS} ${FOCUS_RING_OFFSET}`}
              >
                {saving ? '…' : '+ Add'}
              </button>
              <button
                type="button"
                onClick={onClose}
                className={`px-4 py-2.5 bg-surface-subtle text-gray-600 dark:text-gray-300 text-sm font-medium rounded-xl hover:bg-surface-strong ${PRESS} ${FOCUS_RING}`}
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


// ── Compact widget grid (dots per cell) ───────────────────────────────────────

function CalendarGrid({ weeks, events, onDayClick }) {
  return (
    <div className="flex-1 flex flex-col min-h-0 px-2 pb-2 gap-px">
      {weeks.map((week, wi) => (
        <div key={wi} className="flex-1 grid grid-cols-7 min-h-0">
          {week.map(({ date, current }, i) => {
            const tod = isToday(date);
            const dayEvts = current ? getEventsForDay(date, events) : [];

            return (
              <button
                type="button"
                key={i}
                disabled={!current}
                tabIndex={current ? undefined : -1}
                aria-label={dayCellLabel(date, dayEvts.length)}
                aria-current={tod ? 'date' : undefined}
                onClick={(e) => { e.stopPropagation(); if (current) onDayClick(date, e.currentTarget); }}
                className={`flex flex-col items-center justify-center cursor-pointer rounded-lg transition-colors gap-0.5 ${FOCUS_RING} ${
                  current ? 'hover:bg-gray-50 dark:hover:bg-gray-800/60' : 'opacity-20 pointer-events-none'
                }`}
              >
                <span className={`text-sm font-medium flex items-center justify-center rounded-full w-8 h-8 ${
                  tod
                    ? 'bg-accent-500 text-white font-bold'
                    : current
                      ? 'text-fg-soft'
                      : 'text-fg-dim'
                }`}>
                  {date.getDate()}
                </span>

                {/* Colored dots for events */}
                {dayEvts.length > 0 && (
                  <span className="flex gap-[3px] justify-center" aria-hidden="true">
                    {dayEvts.slice(0, 3).map((evt) => (
                      <span
                        key={evt.id}
                        className="w-1.5 h-1.5 rounded-full shrink-0"
                        style={{ backgroundColor: evt.color || DEFAULT_ITEM_COLOR }}
                      />
                    ))}
                    {dayEvts.length > 3 && (
                      <span className="w-1.5 h-1.5 rounded-full bg-line-heavy" />
                    )}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      ))}
    </div>
  );
}

// ── Fullscreen overlay (portal) ───────────────────────────────────────────────

function FullscreenCalendar({ year, month, weeks, events, allEvents, loading, monthLabel, onPrev, onNext, onClose, onGoToToday, onAddEvent, onDeleteEvent, onUpdateEvent }) {
  const today = new Date();
  const [selectedDate, setSelectedDate] = useState(today);
  const [addTitle, setAddTitle] = useState('');
  const [addDesc, setAddDesc] = useState('');
  const [addEndDate, setAddEndDate] = useState('');
  const [addColor, setAddColor] = useState(EVENT_COLORS[0]);
  const [addTags, setAddTags] = useState([]);
  const [adding, setAdding] = useState(false);
  const titleInputRef = useRef(null);
  const panelRef = useRef(null);
  const userId = useAuthStore((s) => s.user?.id);
  const tags = useTagsStore((s) => s.tags);
  const addTag = useTagsStore((s) => s.addTag);
  const headingId = useId();
  const addEndDateId = useId();
  const editStartId = useId();
  const editEndId = useId();

  // Edit state
  const [editingId, setEditingId] = useState(null);
  const [editTitle, setEditTitle] = useState('');
  const [editDesc, setEditDesc] = useState('');
  const [editStartDate, setEditStartDate] = useState('');
  const [editEndDate, setEditEndDate] = useState('');
  const [editColor, setEditColor] = useState(EVENT_COLORS[0]);
  const [editTags, setEditTags] = useState([]);
  const [editSaving, setEditSaving] = useState(false);

  // Delete confirm state
  const [confirmEvt, setConfirmEvt] = useState(null);

  const startEdit = (evt) => {
    setEditingId(evt.id);
    setEditTitle(evt.title);
    setEditDesc(evt.description || '');
    setEditStartDate(evt.start_date || '');
    setEditEndDate(evt.end_date || '');
    setEditColor(evt.color || EVENT_COLORS[0]);
    setEditTags(evt.tags || []);
  };

  const cancelEdit = () => setEditingId(null);

  const saveEdit = async (evt) => {
    if (!editTitle.trim()) return;
    setEditSaving(true);
    try {
      await onUpdateEvent(evt.id, {
        title: editTitle.trim(),
        description: editDesc.trim() || null,
        start_date: editStartDate || evt.start_date,
        end_date: editEndDate && editEndDate >= (editStartDate || evt.start_date) ? editEndDate : null,
        color: editColor,
        tags: editTags,
      });
      setEditingId(null);
    } catch {
      pushError("Couldn't save event. Try again.");
    } finally {
      setEditSaving(false);
    }
  };

  // Escape closes the overlay, unless the delete confirm is open (it handles
  // its own Escape).
  const confirmOpenRef = useRef(false);
  useEffect(() => { confirmOpenRef.current = !!confirmEvt; });
  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape' && !confirmOpenRef.current) onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  // Move focus into the dialog on open and give it back to the opener on close.
  useEffect(() => {
    const opener = document.activeElement;
    const node = panelRef.current;
    node?.focus();
    return () => {
      const active = document.activeElement;
      const focusWasInside = !active || active === document.body || node?.contains(active);
      if (focusWasInside && opener instanceof HTMLElement && opener.isConnected) opener.focus();
    };
  }, []);

  // Keep Tab inside the dialog.
  const trapTab = (e) => {
    if (e.key !== 'Tab' || !panelRef.current) return;
    const nodes = panelRef.current.querySelectorAll(
      'button:not([disabled]), input:not([disabled]), textarea:not([disabled]), select:not([disabled]), [href], [tabindex]:not([tabindex="-1"])'
    );
    if (!nodes.length) return;
    const first = nodes[0];
    const last = nodes[nodes.length - 1];
    if (e.shiftKey && (document.activeElement === first || document.activeElement === panelRef.current)) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  };

  const selectedDateStr = toDateStr(selectedDate);

  // Use every event (not just the visible month) so the side panel stays
  // correct after navigating away from the selected date's month.
  const dateEvents = getEventsForDay(selectedDate, allEvents);

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!addTitle.trim()) return;
    setAdding(true);
    try {
      await onAddEvent(addTitle.trim(), selectedDateStr, addEndDate || null, addColor, addDesc.trim(), addTags);
      setAddTitle('');
      setAddDesc('');
      setAddEndDate('');
      setAddTags([]);
    } catch {
      pushError("Couldn't save event. Try again.");
    } finally {
      setAdding(false);
    }
  };

  return createPortal(
    <>
      {confirmEvt && (
        <ConfirmModal
          title="Delete event?"
          message={`"${truncateTitle(confirmEvt.title)}" will be permanently deleted.`}
          confirmLabel="Delete"
          onConfirm={() => { onDeleteEvent(confirmEvt.id); setConfirmEvt(null); }}
          onCancel={() => setConfirmEvt(null)}
        />
      )}
    <div className="fixed inset-0 z-[9980] bg-app flex items-center justify-center p-4" onClick={onClose}>
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={headingId}
        tabIndex={-1}
        onKeyDown={trapTab}
        className="w-full max-w-6xl h-full max-h-[92vh] flex bg-surface rounded-2xl border border-line shadow-2xl overflow-hidden focus:outline-none"
        onClick={e => e.stopPropagation()}
      >

        {/* ── Left: Calendar grid ── */}
        <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
          {/* Header */}
          <div className="flex items-center justify-between px-6 py-4 shrink-0">
            <div className="flex items-center gap-3">
              <svg className="w-5 h-5 text-accent-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
              <h2 id={headingId} className="text-xl font-bold text-fg">{monthLabel}</h2>
            </div>
            <div className="flex items-center gap-2">
              {!(year === new Date().getFullYear() && month === new Date().getMonth()) && (
                <button type="button" onClick={onGoToToday} className={`px-2.5 py-1 text-xs font-semibold rounded-full bg-accent-500/10 text-accent-fg hover:bg-accent-500/20 ${PRESS} ${FOCUS_RING}`}>
                  Today
                </button>
              )}
              <button type="button" onClick={onPrev} aria-label="Previous month" className={`p-1.5 rounded-lg hover:bg-surface-subtle text-gray-500 ${PRESS} ${FOCUS_RING}`}>
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5} aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" /></svg>
              </button>
              <button type="button" onClick={onNext} aria-label="Next month" className={`p-1.5 rounded-lg hover:bg-surface-subtle text-gray-500 ${PRESS} ${FOCUS_RING}`}>
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5} aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" /></svg>
              </button>
              <IconButton label="Close" title="Close (Esc)" onClick={onClose} className="ml-1">
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" /></svg>
              </IconButton>
            </div>
          </div>

          {/* Day labels */}
          <div className="grid grid-cols-7 px-4 pb-2 shrink-0" aria-hidden="true">
            {DAY_LABELS.map((d) => (
              <div key={d} className="text-center text-xs font-bold text-fg-subtle uppercase tracking-widest">
                {d}
              </div>
            ))}
          </div>

          {/* Grid cells */}
          {loading ? (
            <div className="flex-1 flex items-center justify-center">
              <Spinner size="lg" />
            </div>
          ) : (
            <div
              className="flex-1 min-h-0 px-4 pb-4"
              style={{ display: 'grid', gridTemplateRows: `repeat(${weeks.length}, 1fr)`, gap: 8 }}
            >
              {weeks.map((week, wi) => (
                <div key={wi} className="grid grid-cols-7 gap-2 min-h-0">
                  {week.map(({ date, current }, i) => {
                    const tod = isToday(date);
                    const sel = toDateStr(date) === selectedDateStr;
                    const dayEvts = getEventsForDay(date, events);

                    return (
                      <button
                        type="button"
                        key={i}
                        disabled={!current}
                        tabIndex={current ? undefined : -1}
                        aria-label={dayCellLabel(date, dayEvts.length)}
                        aria-current={tod ? 'date' : undefined}
                        aria-pressed={current ? sel : undefined}
                        onClick={() => { if (current) { setSelectedDate(date); titleInputRef.current?.focus(); } }}
                        className={`rounded-xl border p-2 flex flex-col text-left cursor-pointer transition-colors overflow-hidden ${FOCUS_RING} ${
                          !current
                            ? 'opacity-20 pointer-events-none border-line-subtle'
                            : sel
                              ? 'border-accent-500/40 bg-accent-500/5 dark:bg-accent-500/10'
                              : tod
                                ? 'border-accent-500/20 bg-accent-500/[0.03]'
                                : 'border-line-subtle hover:bg-surface-hover-soft'
                        }`}
                      >
                        {/* Day number */}
                        <div className={`text-sm font-semibold w-7 h-7 flex items-center justify-center rounded-full shrink-0 ${
                          tod ? 'bg-accent-500 text-white' : 'text-fg-secondary'
                        }`}>
                          {date.getDate()}
                        </div>

                        {/* Event chips */}
                        <div className="mt-1 flex flex-col gap-0.5 overflow-hidden">
                          {dayEvts.slice(0, 3).map((evt) => (
                            <span
                              key={evt.id}
                              className="w-full text-left text-[10px] font-semibold px-1.5 py-0.5 rounded-md truncate leading-tight"
                              style={{ backgroundColor: evt.color || DEFAULT_ITEM_COLOR, color: isLightColor(evt.color || DEFAULT_ITEM_COLOR) ? ON_COLOR.dark : ON_COLOR.light }}
                              title={evt.title}
                            >
                              {evt.title}
                            </span>
                          ))}
                          {dayEvts.length > 3 && (
                            <span className="text-[10px] text-fg-icon pl-1">+{dayEvts.length - 3} more</span>
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* ── Right: Events panel ── */}
        <div className="w-72 shrink-0 border-l border-line-subtle flex flex-col overflow-hidden">
          {/* Panel header */}
          <div className="px-5 py-4 shrink-0 border-b border-line-subtle">
            <p className="text-[10px] text-fg-subtle uppercase tracking-widest font-semibold mb-1">Adding events for</p>
            <p className="text-base font-bold text-fg leading-tight">
              {selectedDate.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
            </p>
            <p className="text-xs text-fg-subtle mt-0.5">Click a date to change</p>
          </div>

          {/* Add form */}
          <form onSubmit={handleAdd} className="px-5 py-4 shrink-0 border-b border-line-subtle space-y-3">
            <input
              ref={titleInputRef}
              type="text"
              value={addTitle}
              onChange={(e) => setAddTitle(e.target.value)}
              placeholder="Add a new event…"
              aria-label="Event title"
              className="w-full px-3 py-2 bg-surface-muted border border-line-strong rounded-xl text-sm text-fg placeholder-fg-placeholder focus:outline-none focus:ring-2 focus:ring-accent-500"
            />
            <textarea
              value={addDesc}
              onChange={(e) => setAddDesc(e.target.value)}
              placeholder="Description (optional)…"
              aria-label="Description"
              rows={2}
              className="w-full px-3 py-2 bg-surface-muted border border-line-strong rounded-xl text-sm text-fg placeholder-fg-placeholder focus:outline-none focus:ring-2 focus:ring-accent-500 resize-none"
            />
            <TagSelector
              selected={addTags}
              onChange={setAddTags}
              tags={tags}
              onCreateTag={(name) => addTag(userId, name).catch(() => pushError("Couldn't create tag."))}
            />
            <div>
              <label htmlFor={addEndDateId} className="block text-[10px] text-fg-icon mb-1 font-medium">End date (optional)</label>
              <input
                id={addEndDateId}
                type="date"
                value={addEndDate}
                min={selectedDateStr}
                onChange={(e) => setAddEndDate(e.target.value)}
                className="w-full px-3 py-1.5 bg-surface-muted border border-line-strong rounded-xl text-sm text-fg focus:outline-none focus:ring-2 focus:ring-accent-500 dark:[color-scheme:dark]"
              />
            </div>
            <div className="flex gap-1.5 items-center">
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
              <button
                type="submit"
                disabled={adding || !addTitle.trim()}
                className={`flex-1 py-2.5 bg-accent-500 hover:bg-accent-600 disabled:opacity-40 text-white text-sm font-semibold rounded-xl ${PRESS} ${FOCUS_RING_OFFSET}`}
              >
                {adding ? '…' : '+ Add'}
              </button>
            </div>
          </form>

          {/* Events for selected date */}
          <div className="flex-1 overflow-y-auto px-5 py-3 space-y-2">
            {dateEvents.length === 0 ? (
              <p className="text-sm text-fg-subtle text-center mt-6">No events on this day</p>
            ) : (
              dateEvents.map((evt) => (
                <div key={evt.id} className="py-2 border-b border-line-subtle last:border-0">
                  {editingId === evt.id ? (
                    /* ── Inline edit form ── */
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
                        onCreateTag={(name) => addTag(userId, name).catch(() => pushError("Couldn't create tag."))}
                      />
                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label htmlFor={editStartId} className="block text-[10px] text-fg-icon mb-0.5 font-medium">Start date</label>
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
                          <label htmlFor={editEndId} className="block text-[10px] text-fg-icon mb-0.5 font-medium">End date</label>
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
                          className={`flex-1 py-1.5 bg-accent-500 hover:bg-accent-600 disabled:opacity-40 text-white text-xs font-bold rounded-lg ${PRESS} ${FOCUS_RING_OFFSET}`}
                        >
                          {editSaving ? 'Saving…' : 'Save'}
                        </button>
                        <button
                          type="button"
                          onClick={cancelEdit}
                          className={`px-3 py-1.5 bg-surface-subtle text-gray-600 dark:text-gray-400 text-xs font-medium rounded-lg hover:bg-surface-strong ${PRESS} ${FOCUS_RING}`}
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  ) : (
                    /* ── Event display ── */
                    <div className="flex items-start gap-2.5">
                      <div className="w-2.5 h-2.5 rounded-full mt-1 shrink-0" style={{ backgroundColor: evt.color }} aria-hidden="true" />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-fg leading-tight break-words [overflow-wrap:anywhere]">{evt.title}</p>
                        {evt.description && (
                          <p className="text-xs text-fg-muted mt-0.5 break-words [overflow-wrap:anywhere]">{evt.description}</p>
                        )}
                        <p className="text-[10px] text-fg-icon mt-0.5">
                          {parseLocal(evt.start_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                          {evt.end_date && evt.end_date !== evt.start_date && (
                            <> – {parseLocal(evt.end_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</>
                          )}
                        </p>
                      </div>
                      <div className="flex gap-0.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => startEdit(evt)}
                          className={`p-0.5 rounded hover:bg-surface-subtle text-fg-icon hover:text-fg-icon-hover ${PRESS} ${FOCUS_RING}`}
                          title="Edit"
                          aria-label="Edit event"
                        >
                          <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                          </svg>
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmEvt(evt)}
                          className={`p-0.5 rounded hover:bg-danger-soft text-fg-icon hover:text-danger ${PRESS} ${FOCUS_RING}`}
                          title="Delete"
                          aria-label="Delete event"
                        >
                          <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                          </svg>
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
    </>,
    document.body
  );
}

// ── Main component ────────────────────────────────────────────────────────────

export default function CalendarWidget() {
  const userId = useAuthStore((s) => s.user?.id);
  const allEvents = useEventsStore((s) => s.events);
  const loading = useEventsStore((s) => s.loading);
  const load = useEventsStore((s) => s.load);
  const addEvent = useEventsStore((s) => s.addEvent);
  const storeUpdate = useEventsStore((s) => s.updateEvent);
  const storeDelete = useEventsStore((s) => s.deleteEvent);
  const loadTags = useTagsStore((s) => s.load);
  const setMobileTab = useUIStore((s) => s.setMobileTab);
  const today = new Date();
  const [year, setYear] = useState(today.getFullYear());
  const [month, setMonth] = useState(today.getMonth());
  // addingTo: { date, rect } | null
  const [addingTo, setAddingTo] = useState(null);
  const [isFullscreen, setIsFullscreen] = useState(false);

  useEffect(() => { load(userId); }, [userId, load]);
  useEffect(() => { if (userId) loadTags(userId); }, [userId, loadTags]);

  // Filter store events to the current month view
  const monthStart = toDateStr(new Date(year, month, 1));
  const monthEnd = toDateStr(new Date(year, month + 1, 0));
  const events = allEvents.filter((e) => {
    const end = e.end_date || e.start_date;
    return e.start_date <= monthEnd && end >= monthStart;
  });

  const weeks = getMonthGrid(year, month);
  const monthLabel = new Date(year, month).toLocaleDateString('en-US', { month: 'long', year: 'numeric' });

  const handleAddEvent = (title, startDate, endDate, color, description, tags = []) =>
    addEvent(userId, title, startDate, endDate, color, description, tags);

  const handleUpdateEvent = (id, updates) => storeUpdate(id, updates);

  const handleDelete = async (id) => {
    try { await storeDelete(id); } catch { pushError("Couldn't delete event."); }
  };

  const handleDayClick = (date, el) => setAddingTo({ date, el });
  // Stable so DayPopover's listeners don't re-register on every store change.
  const closePopover = useCallback(() => setAddingTo(null), []);
  const closeFullscreen = useCallback(() => setIsFullscreen(false), []);

  const now = new Date();
  const isCurrentMonth = year === now.getFullYear() && month === now.getMonth();
  const goToToday = () => { setYear(now.getFullYear()); setMonth(now.getMonth()); };
  const prevMonth = () => { if (month === 0) { setYear(y => y - 1); setMonth(11); } else setMonth(m => m - 1); };
  const nextMonth = () => { if (month === 11) { setYear(y => y + 1); setMonth(0); } else setMonth(m => m + 1); };

  return (
    <>
      {addingTo && (
        <DayPopover
          date={addingTo.date}
          anchorEl={addingTo.el}
          dayEvents={getEventsForDay(addingTo.date, allEvents)}
          onClose={closePopover}
          onAdd={handleAddEvent}
          onDelete={handleDelete}
        />
      )}

      {isFullscreen && (
        <FullscreenCalendar
          year={year}
          month={month}
          weeks={weeks}
          events={events}
          allEvents={allEvents}
          loading={loading}
          monthLabel={monthLabel}
          onPrev={prevMonth}
          onNext={nextMonth}
          onGoToToday={goToToday}
          onClose={closeFullscreen}
          onAddEvent={handleAddEvent}
          onDeleteEvent={handleDelete}
          onUpdateEvent={handleUpdateEvent}
        />
      )}

      <div className="h-full flex flex-col overflow-hidden relative select-none">
        {/* Header */}
        <div className="flex items-center justify-between px-3 py-2 shrink-0">
          <h3 className="font-semibold text-fg flex items-center gap-1.5 text-sm">
            <svg className="w-4 h-4 text-accent-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
            Calendar
          </h3>
          <div className="flex items-center gap-0.5">
            <span className="text-xs font-medium text-gray-600 dark:text-gray-400 mr-1">{monthLabel}</span>
            {!isCurrentMonth && (
              <button
                type="button"
                onClick={goToToday}
                className={`px-1.5 py-0.5 text-[10px] font-medium rounded bg-accent-500/15 text-accent-fg hover:bg-accent-500/25 mr-0.5 ${PRESS} ${FOCUS_RING}`}
              >
                Today
              </button>
            )}
            <button type="button" onClick={prevMonth} aria-label="Previous month" className={`p-1 rounded hover:bg-surface-subtle text-gray-500 ${PRESS} ${FOCUS_RING}`}>
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5} aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" /></svg>
            </button>
            <button type="button" onClick={nextMonth} aria-label="Next month" className={`p-1 rounded hover:bg-surface-subtle text-gray-500 ${PRESS} ${FOCUS_RING}`}>
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5} aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" /></svg>
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                if (window.innerWidth <= 768) {
                  setMobileTab('calendar');
                } else {
                  setIsFullscreen(true);
                }
              }}
              className={`p-1 ml-0.5 rounded hover:bg-surface-subtle text-fg-icon hover:text-fg-icon-hover ${PRESS} ${FOCUS_RING}`}
              title="Expand calendar"
              aria-label="Expand calendar"
            >
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" d="M4 8V4m0 0h4M4 4l5 5m11-5h-4m4 0v4m0-4l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5l-5-5m5 5v-4m0 4h-4" />
              </svg>
            </button>
          </div>
        </div>

        {/* Day labels */}
        <div className="grid grid-cols-7 px-2 shrink-0 border-b border-line-subtle py-1.5" aria-hidden="true">
          {DAY_LABELS.map((d) => (
            <div key={d} className="text-center text-[10px] font-bold text-fg-dim uppercase tracking-wide">
              {d}
            </div>
          ))}
        </div>

        {/* Grid body */}
        {loading ? (
          <div className="flex-1 flex items-center justify-center">
            <Spinner />
          </div>
        ) : (
          <CalendarGrid
            weeks={weeks}
            events={events}
            onDayClick={handleDayClick}
          />
        )}
      </div>
    </>
  );
}
