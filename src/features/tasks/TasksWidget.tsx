import { useState, useEffect, useRef, useMemo, useCallback, useId, type DragEvent, type FormEvent } from 'react';
import { createPortal } from 'react-dom';
import { useAuthStore } from '../../store/authStore';
import { useEventsStore } from '../../store/eventsStore';
import { useWidgetStore } from '../../store/widgetStore';
import { useTagsStore } from '../../store/tagsStore';
import { useUIStore } from '../../store/uiStore';
import ConfirmModal from '../../components/ConfirmModal';
import TagSelector from '../../components/TagSelector';
import ColorPickerButton from '../../components/ColorPickerButton';
import HexPickerBtn from '../../components/HexPickerBtn';
import { Button, IconButton, Input, Textarea, Spinner, ErrorState, DEFAULT_ITEM_COLOR, EmptyState } from '../../components/ui';
import { useDialog } from '../../hooks/useDialog';
import {
  EVENT_COLORS,
  FOCUS_RING,
  FOCUS_RING_OFFSET,
  PRESS,
  SWATCH_MOTION,
  toDateStr,
  truncateTitle,
} from '../calendar/calendarUtils';
import type { CalendarEvent, Tag } from '../../types/domain';

const pushError = (message: string) => useUIStore.getState().pushError(message);

type TaskFilter = 'today' | 'upcoming' | 'past' | 'all';

const FILTERS: { key: TaskFilter; label: string }[] = [
  { key: 'today', label: 'Today' },
  { key: 'upcoming', label: 'Upcoming' },
  { key: 'past', label: 'Past' },
  { key: 'all', label: 'All' },
];

const PAGE_SIZE = 10;
const PAGINATED_FILTERS = new Set<TaskFilter>(['past', 'all']);

function formatDateRange(evt: CalendarEvent): string {
  const opts: Intl.DateTimeFormatOptions = { month: 'short', day: 'numeric' };
  const start = new Date(evt.start_date + 'T00:00:00');
  const label = start.toLocaleDateString('en-US', opts);
  if (evt.end_date && evt.end_date !== evt.start_date) {
    const end = new Date(evt.end_date + 'T00:00:00');
    return `${label} – ${end.toLocaleDateString('en-US', opts)}`;
  }
  return label;
}

function isOverdue(evt: CalendarEvent): boolean {
  const today = toDateStr(new Date());
  return !evt.completed && (evt.end_date || evt.start_date) < today;
}

function applyFilter(events: CalendarEvent[], filter: TaskFilter, dateOverride: string): CalendarEvent[] {
  if (dateOverride) {
    return events.filter((e) => {
      const end = e.end_date || e.start_date;
      return e.start_date <= dateOverride && end >= dateOverride;
    });
  }
  const today = toDateStr(new Date());
  switch (filter) {
    case 'today':
      return events.filter((e) => {
        const end = e.end_date || e.start_date;
        return e.start_date <= today && end >= today;
      });
    case 'upcoming':
      return events.filter((e) => e.start_date > today);
    case 'past':
      return events.filter((e) => (e.end_date || e.start_date) < today);
    default:
      return events;
  }
}

export default function TasksWidget() {
  const userId = useAuthStore((s) => s.user?.id);
  const { events, loading, loadError, load, addEvent, toggleComplete, updateEvent, deleteEvent } = useEventsStore();
  const { tags, addTag, updateTagColor, renameTag, removeTag, load: loadTags } = useTagsStore();
  const tagsMap = useMemo(() => new Map(tags.map((t) => [t.name, t])), [tags]);
  const editHeadingId = useId();
  const addHeadingId = useId();
  const editStartId = useId();
  const editEndId = useId();
  const addStartId = useId();
  const addEndId = useId();
  const taskOrder = useWidgetStore((s) => s.taskOrder);
  const setTaskOrder = useWidgetStore((s) => s.setTaskOrder);

  const [filter, setFilter] = useState<TaskFilter>('today');
  const [dateOverride, setDateOverride] = useState('');
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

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

  // Add task popover state
  const [showAdd, setShowAdd] = useState(false);
  const [addTitle, setAddTitle] = useState('');
  const [addDesc, setAddDesc] = useState('');
  const [addStartDate, setAddStartDate] = useState('');
  const [addEndDate, setAddEndDate] = useState('');
  const [addColor, setAddColor] = useState(EVENT_COLORS[0]);
  const [addTags, setAddTags] = useState<string[]>([]);
  const [addLoading, setAddLoading] = useState(false);
  const addBtnRef = useRef<HTMLButtonElement>(null);
  const addPanelRef = useRef<HTMLDivElement>(null);
  const addTitleRef = useRef<HTMLInputElement>(null);
  const editPanelRef = useRef<HTMLDivElement>(null);
  const editTitleRef = useRef<HTMLInputElement>(null);

  // Tag panel state
  const [showTagPanel, setShowTagPanel] = useState(false);
  const [showNewTag, setShowNewTag] = useState(false);
  const [newTagInput, setNewTagInput] = useState('');
  const [editingTag, setEditingTag] = useState<{ id: string; name: string } | null>(null);

  const closeAdd = () => {
    setShowAdd(false);
    setAddTitle('');
    setAddDesc('');
    setAddStartDate('');
    setAddEndDate('');
    setAddColor(EVENT_COLORS[0]);
    setAddTags([]);
  };

  const handleAdd = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!addTitle.trim() || !userId) return;
    const today = toDateStr(new Date());
    const start = addStartDate || today;
    setAddLoading(true);
    try {
      await addEvent(userId, addTitle.trim(), start, addEndDate || start, addColor, addDesc.trim(), addTags);
      closeAdd();
    } catch {
      pushError("Couldn't add task.");
    } finally {
      setAddLoading(false);
    }
  };

  // ── Tag actions (failures are surfaced, never left as unhandled rejections) ──
  // Cast: the old code passed userId through as-is; the tag UI is only reachable signed in.
  const createTag = (name: string) => addTag(userId as string, name).catch(() => pushError("Couldn't create tag."));

  const handleTagColor = async (id: string, color: string) => {
    try {
      await updateTagColor(id, color);
    } catch {
      pushError("Couldn't update tag color.");
    }
  };

  const handleRemoveTag = async (id: string) => {
    try {
      await removeTag(id);
    } catch {
      pushError("Couldn't delete tag.");
    }
  };

  // Enter and the blur that follows unmounting the input must rename only once.
  const renamingRef = useRef(false);
  const commitRename = async (tag: Tag, name: string) => {
    if (renamingRef.current) return;
    renamingRef.current = true;
    setEditingTag(null);
    try {
      const ok = await renameTag(tag.id, tag.name, name);
      if (ok === false) pushError('A tag with that name already exists');
    } catch {
      pushError("Couldn't rename tag.");
    } finally {
      renamingRef.current = false;
    }
  };

  // Drag state
  const [dragId, setDragId] = useState<string | null>(null);
  const [dragOverId, setDragOverId] = useState<string | null>(null);
  const dragCounter = useRef(0);

  // Merge new event IDs into taskOrder.
  // Read taskOrder from the store directly so the effect never captures a stale
  // snapshot — taskOrder may have changed since the last render of this component.
  useEffect(() => {
    if (!events.length) return;
    const { taskOrder: current } = useWidgetStore.getState();
    const ids = events.map((e) => e.id);
    const existing = current.filter((id) => ids.includes(id));
    const newIds = ids.filter((id) => !current.includes(id));
    if (newIds.length > 0) {
      setTaskOrder([...existing, ...newIds]);
    }
  }, [events, setTaskOrder]);

  useEffect(() => { load(userId); }, [userId, load]);
  useEffect(() => { if (userId) loadTags(userId); }, [userId, loadTags]);

  // Reset pagination when filter or date override changes
  useEffect(() => { setVisibleCount(PAGE_SIZE); }, [filter, dateOverride]);

  // Track anchor positions on scroll/resize
  const [addPopPos, setAddPopPos] = useState({ left: 100, top: 100 });
  const calcAddPos = useCallback(() => {
    const r = addBtnRef.current?.getBoundingClientRect();
    if (!r) return;
    setAddPopPos({ left: Math.max(8, Math.min(r.right - 288, window.innerWidth - 296)), top: Math.max(8, Math.min(r.bottom + 8, window.innerHeight - 420)) });
  }, []);
  useEffect(() => {
    if (!showAdd) return;
    calcAddPos();
    window.addEventListener('scroll', calcAddPos, true);
    window.addEventListener('resize', calcAddPos);
    return () => { window.removeEventListener('scroll', calcAddPos, true); window.removeEventListener('resize', calcAddPos); };
  }, [showAdd, calcAddPos]);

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

  // ── Drag handlers ─────────────────────────────────────────────────────────
  const handleDragStart = (e: DragEvent<HTMLDivElement>, id: string) => {
    setDragId(id);
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setDragImage(e.currentTarget, 0, 0);
  };

  const handleDragEnter = (e: DragEvent<HTMLDivElement>, id: string) => {
    e.preventDefault();
    dragCounter.current += 1;
    if (id !== dragId) setDragOverId(id);
  };

  const handleDragLeave = () => {
    dragCounter.current -= 1;
    if (dragCounter.current === 0) setDragOverId(null);
  };

  const handleDragOver = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>, overId: string) => {
    e.preventDefault();
    dragCounter.current = 0;
    if (!dragId || dragId === overId) {
      setDragId(null);
      setDragOverId(null);
      return;
    }
    const next = [...taskOrder];
    const fromIdx = next.indexOf(dragId);
    const toIdx = next.indexOf(overId);
    if (fromIdx !== -1 && toIdx !== -1) {
      next.splice(fromIdx, 1);
      next.splice(toIdx, 0, dragId);
      setTaskOrder(next);
    }
    setDragId(null);
    setDragOverId(null);
  };

  const handleDragEnd = () => {
    dragCounter.current = 0;
    setDragId(null);
    setDragOverId(null);
  };

  // ── Filter / sort ─────────────────────────────────────────────────────────
  const filtered = applyFilter(events, filter, dateOverride);

  const incompleteFiltered = filtered.filter((e) => !e.completed);
  const completedFiltered = filtered.filter((e) => e.completed);

  const incompleteOrdered = [...incompleteFiltered].sort((a, b) => {
    const ai = taskOrder.indexOf(a.id);
    const bi = taskOrder.indexOf(b.id);
    if (ai === -1 && bi === -1) return 0;
    if (ai === -1) return 1;
    if (bi === -1) return -1;
    return ai - bi;
  });

  const sorted = [...incompleteOrdered, ...completedFiltered];
  const doneCount = completedFiltered.length;

  const isPaginated = PAGINATED_FILTERS.has(filter) && !dateOverride;
  const displayedTasks = isPaginated ? sorted.slice(0, visibleCount) : sorted;
  const hasMore = isPaginated && visibleCount < sorted.length;

  const activeLabel = dateOverride
    ? new Date(dateOverride + 'T00:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
    : null;

  const confirmEvt = events.find((e) => e.id === confirmId);
  const editEvt = events.find((e) => e.id === editingId);

  // Anchored popovers: focus in on open, Escape closes, focus returns to the opener.
  useDialog(editPanelRef, { open: !!(editingId && editEvt), onClose: () => setEditingId(null), initialFocusRef: editTitleRef, trap: false });
  useDialog(addPanelRef, { open: showAdd, onClose: closeAdd, initialFocusRef: addTitleRef, trap: false });

  return (
    <div className="h-full flex flex-col overflow-hidden">
      {confirmId && (
        <ConfirmModal
          title="Delete task?"
          message={`"${truncateTitle(confirmEvt?.title) || 'This task'}" will be permanently deleted from your calendar.`}
          confirmLabel="Delete"
          onConfirm={confirmDelete}
          onCancel={() => setConfirmId(null)}
        />
      )}

      {/* Edit task popover (portal, anchored to edit button) */}
      {editingId && editEvt && createPortal(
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
                  onCreateTag={createTag}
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
      )}

      {/* Header */}
      <div className="flex items-center justify-between px-3 pt-3 pb-2 shrink-0">
        <h3 className="font-semibold text-fg flex items-center gap-2 text-sm">
          <svg className="w-4 h-4 text-accent-fg" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
          </svg>
          Tasks
        </h3>
        <div className="flex items-center gap-2">
          {filtered.length > 0 && (
            <span className="text-xs font-semibold text-fg-subtle">
              {doneCount}/{filtered.length} done
            </span>
          )}
          <IconButton
            ref={addBtnRef}
            size="sm"
            label="Add task"
            aria-expanded={showAdd}
            onClick={() => setShowAdd(true)}
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
            </svg>
          </IconButton>
        </div>
      </div>

      {/* Add task popover */}
      {showAdd && createPortal(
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
                  onCreateTag={createTag}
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
      )}

      {/* Filter row */}
      <div className="flex items-center gap-1.5 px-3 pb-2 shrink-0">
        {!dateOverride && FILTERS.map(({ key, label }) => (
          <button
            type="button"
            key={key}
            onClick={() => setFilter(key)}
            aria-pressed={filter === key}
            className={`px-2.5 py-1 rounded-full text-xs font-semibold whitespace-nowrap ${PRESS} ${FOCUS_RING} ${
              filter === key
                ? 'bg-accent-500 text-on-accent'
                : 'bg-surface-subtle text-fg-muted hover:bg-surface-strong'
            }`}
          >
            {label}
          </button>
        ))}
        {dateOverride && (
          <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-accent-500 text-on-accent">
            {activeLabel}
          </span>
        )}

        <div className="flex-1" />

        {/* Date picker */}
        <div className="relative">
          <label
            className={`flex items-center justify-center w-7 h-7 rounded-lg cursor-pointer transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-accent-500 ${
              dateOverride
                ? 'bg-accent-500/15 text-accent-fg'
                : 'hover:bg-surface-subtle text-fg-icon hover:text-fg-icon-hover'
            }`}
            title="Filter by specific date"
          >
            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
            <input
              type="date"
              aria-label="Filter by date"
              value={dateOverride}
              onChange={(e) => setDateOverride(e.target.value)}
              className="absolute inset-0 opacity-0 cursor-pointer w-full"
            />
          </label>
        </div>
        {dateOverride && (
          <button
            type="button"
            onClick={() => setDateOverride('')}
            className={`flex items-center justify-center w-6 h-6 rounded-lg hover:bg-surface-subtle text-fg-icon hover:text-fg-icon-hover ${PRESS} ${FOCUS_RING}`}
            title="Clear date filter"
            aria-label="Clear date filter"
          >
            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        )}
      </div>

      {/* Progress bar */}
      {filtered.length > 0 && (
        <div className="px-3 pb-2 shrink-0">
          <div
            className="h-1 w-full bg-surface-subtle rounded-full overflow-hidden"
            role="progressbar"
            aria-label="Tasks done"
            aria-valuemin={0}
            aria-valuemax={filtered.length}
            aria-valuenow={doneCount}
          >
            <div
              className="h-full w-full bg-accent-500 rounded-full origin-left transition-transform duration-300 ease-out motion-reduce:transition-none"
              style={{ transform: `scaleX(${doneCount / filtered.length})` }}
            />
          </div>
        </div>
      )}

      {/* Task list */}
      <div className="flex-1 overflow-y-auto px-2 pb-2 min-h-0 space-y-1">
        {loading ? (
          <div className="flex items-center justify-center h-16">
            <Spinner />
          </div>
        ) : loadError && events.length === 0 ? (
          <ErrorState message="Couldn't load tasks" onRetry={() => load(userId)} />
        ) : sorted.length === 0 ? (
          <EmptyState
            icon={
              <svg fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
              </svg>
            }
            title={dateOverride
              ? `No tasks on ${activeLabel}`
              : filter === 'all'
                ? 'No tasks yet — add events in the calendar'
                : `No ${filter} tasks`}
          />
        ) : (
          displayedTasks.map((evt) => {
            const isDraggable = !evt.completed;
            const isBeingDragged = dragId === evt.id;
            const isDropTarget = dragOverId === evt.id && dragId !== evt.id;

            return (
              <div
                key={evt.id}
                draggable={isDraggable}
                onDragStart={isDraggable ? (e) => handleDragStart(e, evt.id) : undefined}
                onDragEnter={isDraggable ? (e) => handleDragEnter(e, evt.id) : undefined}
                onDragLeave={isDraggable ? handleDragLeave : undefined}
                onDragOver={isDraggable ? handleDragOver : undefined}
                onDrop={isDraggable ? (e) => handleDrop(e, evt.id) : undefined}
                onDragEnd={isDraggable ? handleDragEnd : undefined}
                className={`px-2.5 py-2 rounded-xl border transition-[background-color,border-color,box-shadow,opacity,transform] duration-150 ease-out ${
                  isBeingDragged
                    ? 'opacity-40 scale-[0.98]'
                    : isDropTarget
                      ? 'border-accent-400 bg-accent-500/5 dark:bg-accent-500/10 shadow-sm'
                      : evt.completed
                        ? 'border-line-subtle dark:border-line-subtle/50 bg-surface-muted/50 dark:bg-surface-muted/20'
                        : isOverdue(evt)
                          ? 'border-overdue-line dark:border-overdue-line/30 bg-overdue-bg/50 dark:bg-overdue-bg/5'
                          : 'border-line-subtle hover:border-line-strong'
                }`}
              >
                <div className="flex items-start gap-2">
                  {/* Drag handle — only for incomplete tasks */}
                  {!evt.completed ? (
                    <div className="mt-1 shrink-0 cursor-grab active:cursor-grabbing text-fg-faint hover:text-fg-subtle transition-colors" aria-hidden="true">
                      <svg className="w-3 h-3" viewBox="0 0 12 12" fill="currentColor">
                        <circle cx="4" cy="2.5" r="1" />
                        <circle cx="8" cy="2.5" r="1" />
                        <circle cx="4" cy="6" r="1" />
                        <circle cx="8" cy="6" r="1" />
                        <circle cx="4" cy="9.5" r="1" />
                        <circle cx="8" cy="9.5" r="1" />
                      </svg>
                    </div>
                  ) : (
                    <div className="w-3 shrink-0" />
                  )}

                  {/* Checkbox */}
                  <button
                    type="button"
                    role="checkbox"
                    aria-checked={!!evt.completed}
                    aria-label={`Mark "${truncateTitle(evt.title)}" ${evt.completed ? 'incomplete' : 'complete'}`}
                    onClick={() => toggleComplete(evt.id, evt.completed)}
                    className={`mt-0.5 w-4 h-4 rounded-full border-2 shrink-0 flex items-center justify-center transition-colors ${FOCUS_RING_OFFSET} ${
                      evt.completed
                        ? 'border-accent-500 bg-accent-500'
                        : 'border-line-heavy hover:border-accent-400'
                    }`}
                  >
                    {evt.completed && (
                      <svg className="w-2.5 h-2.5 text-on-accent" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3} aria-hidden="true">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                      </svg>
                    )}
                  </button>

                  {/* Color dot */}
                  <div
                    className="w-2 h-2 rounded-full shrink-0 mt-1.5"
                    style={{ backgroundColor: evt.color || DEFAULT_ITEM_COLOR, opacity: evt.completed ? 0.4 : 1 }}
                    aria-hidden="true"
                  />

                  {/* Content */}
                  <div className="flex-1 min-w-0">
                    <p className={`text-sm font-medium leading-tight break-words [overflow-wrap:anywhere] ${
                      evt.completed
                        ? 'line-through text-fg-subtle'
                        : 'text-fg'
                    }`}>
                      {evt.title}
                    </p>
                    {evt.description && !evt.completed && (
                      <p className="text-xs text-fg-subtle mt-0.5 truncate">{evt.description}</p>
                    )}
                    <div className="flex items-center gap-1.5 mt-0.5">
                      <p className={`text-xs ${evt.completed ? 'text-fg-subtle' : 'text-fg-subtle'}`}>
                        {formatDateRange(evt)}
                      </p>
                      {isOverdue(evt) && (
                        <span className="text-xs font-semibold uppercase tracking-wide text-danger-fg bg-overdue-badge dark:bg-overdue-badge/15 px-1.5 py-0.5 rounded-full leading-none">
                          Overdue
                        </span>
                      )}
                    </div>
                    {evt.tags && evt.tags.length > 0 && (
                      <div className="flex flex-wrap gap-1 mt-1">
                        {evt.tags.map((tagName) => {
                          const c = tagsMap.get(tagName)?.color || DEFAULT_ITEM_COLOR;
                          return (
                            <span
                              key={tagName}
                              title={tagName}
                              className={`max-w-[8rem] truncate text-xs font-semibold px-1.5 py-0.5 rounded-full leading-none ${
                                evt.completed ? 'bg-surface-subtle text-fg-subtle' : ''
                              }`}
                              style={evt.completed ? undefined : { backgroundColor: c + '22', color: c }}
                            >
                              {tagName}
                            </span>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  {/* Actions */}
                  <div className="flex gap-0.5 shrink-0">
                    <IconButton
                      size="sm"
                      label="Edit task"
                      title="Edit"
                      onClick={(e) => startEdit(evt, e.currentTarget)}
                    >
                      <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                      </svg>
                    </IconButton>
                    <IconButton
                      size="sm"
                      variant="danger"
                      label="Delete task"
                      title="Delete"
                      onClick={() => setConfirmId(evt.id)}
                      disabled={deletingId === evt.id}
                    >
                      <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                    </IconButton>
                  </div>
                </div>
              </div>
            );
          })
        )}

        {hasMore && (
          <button
            type="button"
            onClick={() => setVisibleCount((c) => c + PAGE_SIZE)}
            className={`w-full mt-1 py-2 text-xs font-semibold text-fg-muted hover:text-accent-fg hover:bg-surface-hover-soft rounded-xl ${PRESS} ${FOCUS_RING}`}
          >
            Load more · {sorted.length - visibleCount} remaining
          </button>
        )}
      </div>

      {/* Tag Management Panel */}
      <div className="shrink-0 border-t border-line-subtle">
        <button
          type="button"
          onClick={() => setShowTagPanel(!showTagPanel)}
          aria-expanded={showTagPanel}
          className={`w-full flex items-center justify-between px-3 py-1.5 hover:bg-surface-muted transition-colors ${FOCUS_RING} focus-visible:ring-inset`}
        >
          <div className="flex items-center gap-1.5">
            <svg className="w-3 h-3 text-fg-icon" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
            </svg>
            <span className="text-xs font-semibold text-fg-subtle">Tags</span>
            {tags.length > 0 && (
              <span className="text-xs text-fg-subtle">({tags.length})</span>
            )}
          </div>
          <svg
            className={`w-3 h-3 text-fg-icon transition-transform duration-200 ease-out motion-reduce:transition-none ${showTagPanel ? 'rotate-180' : ''}`}
            fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}
            aria-hidden="true"
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
          </svg>
        </button>

        {showTagPanel && (
          <div className="px-3 pb-3">
            <div className="flex flex-wrap gap-1.5">
            {tags.map((tag) => {
              const c = tag.color || DEFAULT_ITEM_COLOR;
              return (
                <div
                  key={tag.id}
                  className="flex items-center gap-1.5 px-2 py-1 rounded-full border border-line-strong bg-surface-raised dark:bg-surface-raised/80 group"
                >
                  <ColorPickerButton
                    color={c}
                    onChange={(newColor: string) => handleTagColor(tag.id, newColor)}
                    size="tiny"
                  />
                  {editingTag?.id === tag.id ? (
                    <input
                      autoFocus
                      type="text"
                      value={editingTag.name}
                      aria-label={`Rename tag ${tag.name}`}
                      onChange={(e) => setEditingTag({ ...editingTag, name: e.target.value })}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          commitRename(tag, editingTag.name);
                        } else if (e.key === 'Escape') {
                          renamingRef.current = true; // skip the rename on the blur that follows
                          setEditingTag(null);
                          setTimeout(() => { renamingRef.current = false; }, 0);
                        }
                      }}
                      onBlur={() => commitRename(tag, editingTag.name)}
                      className="text-xs font-medium bg-transparent border-b border-accent-400 text-fg-label focus:outline-none w-16 leading-none"
                    />
                  ) : (
                    <button
                      type="button"
                      className={`text-xs font-medium text-left text-fg-label max-w-[80px] truncate leading-none cursor-text hover:text-accent-fg dark:hover:text-fg-label rounded transition-colors ${FOCUS_RING}`}
                      onClick={() => setEditingTag({ id: tag.id, name: tag.name })}
                      title="Click to rename"
                      aria-label={`Rename tag ${tag.name}`}
                    >
                      {tag.name}
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => handleRemoveTag(tag.id)}
                    className={`opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 focus-visible:opacity-100 [@media(hover:none)]:opacity-100 ml-0.5 text-fg-icon hover:text-danger rounded-full transition-[opacity,color] duration-150 ease-out shrink-0 ${FOCUS_RING}`}
                    title="Remove tag"
                    aria-label={`Remove tag ${tag.name}`}
                  >
                    <svg className="w-2.5 h-2.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5} aria-hidden="true">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>
              );
            })}

            {/* New tag */}
            {showNewTag ? (
              <input
                autoFocus
                type="text"
                value={newTagInput}
                onChange={(e) => setNewTagInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ',') {
                    e.preventDefault();
                    const name = newTagInput.trim().replace(/,$/, '');
                    if (name) { createTag(name); setNewTagInput(''); setShowNewTag(false); }
                  } else if (e.key === 'Escape') {
                    setNewTagInput(''); setShowNewTag(false);
                  }
                }}
                onBlur={() => { setNewTagInput(''); setShowNewTag(false); }}
                placeholder="Tag name…"
                aria-label="New tag name"
                className="px-2.5 py-0.5 rounded-full text-xs bg-surface-subtle border border-line-strong text-fg-secondary placeholder-fg-placeholder focus:outline-none focus:ring-1 focus:ring-accent-500 w-28"
              />
            ) : (
              <button
                type="button"
                onClick={() => setShowNewTag(true)}
                className={`flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold text-fg-subtle hover:text-accent-fg border border-dashed border-line-heavy hover:border-accent-400 ${PRESS} ${FOCUS_RING}`}
              >
                <svg className="w-2.5 h-2.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
                </svg>
                New
              </button>
            )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
