import { useState, useEffect, useRef, type FormEvent } from 'react';
import { useAuthStore } from '../../store/authStore';
import { useMilestonesStore } from '../../store/milestonesStore';
import { useWidgetStore } from '../../store/widgetStore';
import { useUIStore } from '../../store/uiStore';
import ConfirmModal from '../../components/ConfirmModal';
import { Button, EmptyState, ErrorState, IconButton, Input } from '../../components/ui';
import AnchoredPopover from '../music/AnchoredPopover';
import { FOCUS_RING } from '../../components/ui/focus';
import type { Milestone, MilestoneUpdate } from '../../types/domain';

const MAX_DATE = '9999-12-31';

function toDateStr(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

// Today's local date string; updates itself at local midnight so countdowns
// and the upcoming/passed split roll over while the widget stays open.
function useDayKey(): string {
  const [day, setDay] = useState(() => toDateStr(new Date()));
  useEffect(() => {
    const now = new Date();
    const nextMidnight = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
    const id = setTimeout(() => setDay(toDateStr(new Date())), nextMidnight.getTime() - now.getTime() + 1000);
    return () => clearTimeout(id);
  }, [day]);
  return day;
}

function getDaysLeft(dateStr: string): number {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const target = new Date(dateStr + 'T00:00:00');
  return Math.ceil((target.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
}

function getProgress(createdAt: string, dateStr: string): number {
  const now = new Date();
  const created = new Date(createdAt);
  const target = new Date(dateStr + 'T00:00:00');
  const total = target.getTime() - created.getTime();
  if (total <= 0) return 100;
  return Math.min(100, Math.max(0, ((now.getTime() - created.getTime()) / total) * 100));
}

function formatDate(str: string): string {
  return new Date(str + (str.includes('T') ? '' : 'T00:00:00')).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

interface FlagIconProps {
  className?: string;
  strokeWidth?: number;
}

const FlagIcon = ({ className, strokeWidth = 2 }: FlagIconProps) => (
  <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={strokeWidth} aria-hidden="true" focusable="false">
    <path strokeLinecap="round" strokeLinejoin="round" d="M3 21v-4m0 0V5a2 2 0 012-2h6.5l1 1H21l-3 6 3 6h-8.5l-1-1H5a2 2 0 00-2 2" />
  </svg>
);

function MilestonesSkeleton() {
  return (
    <div className="px-2 pb-2 space-y-2">
      {[0, 1].map((i) => (
        <div key={i} className="px-4 py-4 rounded-2xl border border-line-subtle animate-pulse">
          <div className="h-3 bg-surface-strong rounded w-1/3 mb-3" />
          <div className="h-10 bg-surface-strong rounded w-2/3 mb-3" />
          <div className="h-3 bg-surface-subtle rounded w-1/4 mb-3" />
          <div className="h-1.5 bg-surface-subtle rounded-full" />
        </div>
      ))}
    </div>
  );
}

interface MilestoneCardProps {
  m: Milestone;
  isNearest: boolean;
  onEdit: (m: Milestone) => void;
  onDelete: (id: string) => void;
}

function MilestoneCard({ m, isNearest, onEdit, onDelete }: MilestoneCardProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const kebabRef = useRef<HTMLButtonElement>(null);
  const daysLeft = getDaysLeft(m.date);
  const progress = getProgress(m.created_at, m.date);
  const isPast = daysLeft < 0;

  useEffect(() => {
    if (!menuOpen) return;
    const onPointer = (e: MouseEvent) => { if (menuRef.current && !menuRef.current.contains(e.target as Node)) setMenuOpen(false); };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { setMenuOpen(false); kebabRef.current?.focus(); }
    };
    document.addEventListener('mousedown', onPointer);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onPointer);
      document.removeEventListener('keydown', onKey);
    };
  }, [menuOpen]);

  const dayDisplay = isPast ? 'Passed' : daysLeft === 0 ? 'Today' : String(daysLeft);
  const dayColor = isPast ? 'text-fg-subtle' : daysLeft === 0 ? 'text-accent-fg' : daysLeft <= 7 ? 'text-deadline-soon' : 'text-fg';
  // Far-future dates give 5+ digit counts; shrink those so they fit narrow cards.
  const daySize = dayDisplay.length > 4 ? 'text-3xl' : 'text-5xl';

  return (
    <div className={`px-4 pt-3 pb-3 rounded-2xl border transition-[border-color,background-color,opacity] ${
      isPast
        ? 'border-line-subtle opacity-60'
        : isNearest
          ? 'border-accent-400/30 bg-accent-500/[0.03] dark:bg-accent-500/5'
          : 'border-line-subtle'
    }`}>
      {/* Top row: title + menu */}
      <div className="flex items-center justify-between mb-2">
        <span className="text-xs font-bold text-fg-label truncate">
          {m.title}
        </span>
        <div ref={menuRef} className="relative shrink-0">
          <IconButton
            ref={kebabRef}
            size="sm"
            label="Milestone options"
            aria-haspopup="menu"
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((v) => !v)}
          >
            <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 24 24">
              <circle cx="12" cy="5" r="1.5" /><circle cx="12" cy="12" r="1.5" /><circle cx="12" cy="19" r="1.5" />
            </svg>
          </IconButton>
          {menuOpen && (
            <div role="menu" aria-label="Milestone options" className="absolute right-0 top-7 bg-surface rounded-xl shadow-lg border border-line py-1 z-sticky w-32 overflow-hidden">
              <button
                type="button"
                role="menuitem"
                onClick={() => { setMenuOpen(false); onEdit(m); }}
                className="w-full flex items-center gap-2 px-3 py-2 text-sm text-fg-secondary hover:bg-surface-muted transition-colors focus-visible:outline-none focus-visible:bg-surface-muted"
              >
                <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                </svg>
                Edit
              </button>
              <button
                type="button"
                role="menuitem"
                onClick={() => { setMenuOpen(false); onDelete(m.id); }}
                className="w-full flex items-center gap-2 px-3 py-2 text-sm text-danger hover:bg-danger-soft transition-colors focus-visible:outline-none focus-visible:bg-danger-soft"
              >
                <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
                Delete
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Big countdown number */}
      <div className="flex items-end gap-2 mb-1.5">
        <span className={`${daySize} font-black leading-none tabular-nums ${dayColor}`}>
          {dayDisplay}
        </span>
        {!isPast && daysLeft !== 0 && (
          <span className="text-sm font-bold uppercase tracking-widest text-fg-subtle mb-1">
            days
          </span>
        )}
      </div>

      {/* Date */}
      <p className="text-xs text-fg-subtle mb-3">{formatDate(m.date)}</p>

      {/* Description */}
      {m.description && (
        <p className="text-xs text-fg-subtle truncate mb-2">{m.description}</p>
      )}

      {/* Progress bar */}
      <div className="h-1 w-full bg-surface-subtle rounded-full overflow-hidden" aria-hidden="true">
        <div
          className={`h-full rounded-full transition-[width] duration-300 ease-out ${
            isPast ? 'bg-line-heavy' : isNearest ? 'bg-accent-500' : 'bg-line-heavy'
          }`}
          style={{ width: `${progress}%` }}
        />
      </div>
    </div>
  );
}

// surface-raised = white / gray-800 (surface is white / gray-900).
const EDIT_FIELD =
  'w-full px-3 py-2 bg-surface-raised border border-line-strong rounded-lg text-sm text-fg focus:outline-none focus:ring-2 focus:ring-accent-500';

interface EditCardProps {
  m: Milestone;
  onSave: (id: string, updates: MilestoneUpdate) => void;
  onCancel: () => void;
  saving: boolean;
  error: string;
}

function EditCard({ m, onSave, onCancel, saving, error }: EditCardProps) {
  const [title, setTitle] = useState(m.title);
  const [date, setDate] = useState(m.date);
  const [description, setDescription] = useState(m.description || '');

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!title.trim() || !date) return;
    onSave(m.id, { title: title.trim(), date, description: description.trim() });
  };

  return (
    <form
      onSubmit={handleSubmit}
      onKeyDown={(e) => e.key === 'Escape' && onCancel()}
      className="px-4 py-3 rounded-2xl border border-accent-400/40 bg-accent-500/5 dark:bg-accent-500/5 space-y-2"
    >
      <input
        autoFocus
        type="text"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="Milestone title…"
        aria-label="Milestone title"
        maxLength={100}
        className={`${EDIT_FIELD} placeholder-fg-placeholder`}
      />
      <input
        type="date"
        value={date}
        max={MAX_DATE}
        onChange={(e) => setDate(e.target.value)}
        aria-label="Target date"
        className={`${EDIT_FIELD} dark:[color-scheme:dark]`}
      />
      <input
        type="text"
        value={description}
        onChange={(e) => setDescription(e.target.value)}
        placeholder="Description (optional)…"
        aria-label="Description"
        maxLength={200}
        className={`${EDIT_FIELD} placeholder-fg-placeholder`}
      />
      {error && <p role="alert" className="text-xs text-danger text-center">{error}</p>}
      <div className="flex gap-2 justify-end">
        <button
          type="button"
          onClick={onCancel}
          className={`px-3 py-1.5 text-xs font-medium text-fg-muted hover:bg-surface-strong rounded-lg transition-[background-color,transform] duration-150 ease-out active:scale-[0.97] ${FOCUS_RING}`}
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={saving || !title.trim() || !date}
          aria-busy={saving || undefined}
          className={`px-3 py-1.5 text-xs font-bold bg-accent-500 hover:bg-accent-600 disabled:opacity-50 text-on-accent rounded-lg transition-[background-color,transform] duration-150 ease-out enabled:active:scale-[0.97] ${FOCUS_RING}`}
        >
          {saving ? '…' : 'Save'}
        </button>
      </div>
    </form>
  );
}

export default function MilestonesWidget() {
  const userId = useAuthStore((s) => s.user?.id);
  const milestones = useMilestonesStore((s) => s.milestones);
  const loading = useMilestonesStore((s) => s.loading);
  const loadError = useMilestonesStore((s) => s.error);
  const load = useMilestonesStore((s) => s.load);
  const addMilestone = useMilestonesStore((s) => s.addMilestone);
  const editMilestone = useMilestonesStore((s) => s.editMilestone);
  const removeMilestone = useMilestonesStore((s) => s.removeMilestone);

  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState('');
  const [date, setDate] = useState('');
  const [description, setDescription] = useState('');
  const [saving, setSaving] = useState(false);
  const [addError, setAddError] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const addBtnRef = useRef<HTMLButtonElement>(null);
  const addTitleRef = useRef<HTMLInputElement>(null);
  const [editSaving, setEditSaving] = useState(false);
  const [editError, setEditError] = useState('');
  const [confirmId, setConfirmId] = useState<string | null>(null);

  const setWidgetHeight = useWidgetStore((s) => s.setWidgetHeight);

  useEffect(() => { load(userId); }, [userId, load]);

  // Re-renders at midnight so getDaysLeft() and the upcoming/passed split refresh.
  const today = useDayKey();

  const closeForm = () => {
    setShowForm(false);
    setTitle(''); setDate(''); setDescription('');
  };

  const handleAdd = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!title.trim() || !date || !userId) return;
    setSaving(true);
    setAddError('');
    try {
      await addMilestone(userId, title.trim(), date, description.trim());
      setTitle(''); setDate(''); setDescription('');
      setShowForm(false);
      // Grow the widget to fit the new card, but never shrink a widget the
      // user made taller by hand.
      const newCount = milestones.length + 1;
      const target = Math.max(4, Math.min(4 + newCount * 3, 20));
      const currentH = useWidgetStore.getState().layouts.lg?.find((i) => i.i === 'milestones-1')?.h ?? 0;
      if (target > currentH) setWidgetHeight('milestones-1', target);
    } catch {
      setAddError('Failed to save. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = async (id: string, updates: MilestoneUpdate) => {
    setEditSaving(true);
    setEditError('');
    try {
      await editMilestone(id, updates);
      setEditingId(null);
    } catch {
      setEditError('Failed to save. Please try again.');
    } finally {
      setEditSaving(false);
    }
  };

  const cancelEdit = () => { setEditingId(null); setEditError(''); };
  const startEdit = (m: Milestone) => { setEditingId(m.id); setEditError(''); setShowForm(false); };

  const confirmDelete = async () => {
    // Only called from the confirm modal, which renders while confirmId is set.
    const id = confirmId as string;
    setConfirmId(null);
    try {
      await removeMilestone(id);
    } catch {
      useUIStore.getState().pushError('Could not delete milestone. Please try again.');
    }
  };

  // Sort: upcoming first (asc), then past (desc)
  const upcoming = milestones.filter((m) => m.date >= today);
  const past = milestones.filter((m) => m.date < today).reverse();

  return (
    <div className="h-full flex flex-col overflow-hidden">
      {confirmId && (
        <ConfirmModal
          title="Delete milestone?"
          message={`"${milestones.find((m) => m.id === confirmId)?.title || 'This milestone'}" will be permanently deleted.`}
          confirmLabel="Delete"
          onConfirm={confirmDelete}
          onCancel={() => setConfirmId(null)}
        />
      )}

      {/* Header */}
      <div className="flex items-center justify-between px-3 pt-3 pb-2 shrink-0">
        <h3 className="font-semibold text-fg flex items-center gap-2 text-sm">
          <FlagIcon className="w-4 h-4 text-accent-fg" />
          Milestones
        </h3>
        <IconButton
          ref={addBtnRef}
          size="sm"
          label="Add milestone"
          aria-expanded={showForm}
          onClick={() => { setShowForm((v) => !v); setEditingId(null); }}
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
          </svg>
        </IconButton>
      </div>

      {/* Add popover */}
      {showForm && (
        <AnchoredPopover anchorRef={addBtnRef} title="New Milestone" onClose={closeForm} estimatedHeight={320} initialFocusRef={addTitleRef}>
          <form onSubmit={handleAdd} className="space-y-2.5">
            <Input
              ref={addTitleRef}
              label="Milestone title"
              hideLabel
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Milestone title…"
              maxLength={100}
            />
            <Input
              label="Target date"
              hideLabel
              type="date"
              value={date}
              min={today}
              max={MAX_DATE}
              onChange={(e) => setDate(e.target.value)}
            />
            <Input
              label="Description"
              hideLabel
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Description (optional)…"
              maxLength={200}
            />
            {addError && (
              <p role="alert" className="text-xs text-danger text-center">{addError}</p>
            )}
            <Button
              type="submit"
              size="md"
              className="w-full"
              loading={saving}
              disabled={!title.trim() || !date}
            >
              {saving ? 'Saving…' : 'Add Milestone'}
            </Button>
          </form>
        </AnchoredPopover>
      )}

      {/* List */}
      <div className="flex-1 overflow-y-auto px-2 pb-2 min-h-0">
        {loading ? (
          <MilestonesSkeleton />
        ) : loadError ? (
          <ErrorState message="Couldn't load milestones" onRetry={() => load(userId)} />
        ) : milestones.length === 0 ? (
          <EmptyState
            icon={<FlagIcon strokeWidth={1.5} />}
            title="No milestones yet"
            description="Press + to add one"
          />
        ) : (
          <div className="space-y-2 pt-0.5">
            {upcoming.map((m, idx) =>
              editingId === m.id ? (
                <EditCard
                  key={m.id}
                  m={m}
                  saving={editSaving}
                  error={editError}
                  onSave={handleEdit}
                  onCancel={cancelEdit}
                />
              ) : (
                <MilestoneCard
                  key={m.id}
                  m={m}
                  isNearest={idx === 0}
                  onEdit={startEdit}
                  onDelete={(id) => setConfirmId(id)}
                />
              )
            )}

            {past.length > 0 && (
              <>
                {upcoming.length > 0 && <div className="border-t border-line-subtle my-1" />}
                <p className="text-xs font-semibold uppercase tracking-wider text-fg-faint px-1">Passed</p>
                {past.map((m) =>
                  editingId === m.id ? (
                    <EditCard
                      key={m.id}
                      m={m}
                      saving={editSaving}
                      error={editError}
                      onSave={handleEdit}
                      onCancel={cancelEdit}
                    />
                  ) : (
                    <MilestoneCard
                      key={m.id}
                      m={m}
                      isNearest={false}
                      onEdit={startEdit}
                      onDelete={(id) => setConfirmId(id)}
                    />
                  )
                )}
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
