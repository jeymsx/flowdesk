import WidgetTitle from '../../components/ui/WidgetTitle';
import { useState, useEffect, useMemo } from 'react';
import { useAuthStore } from '../../store/authStore';
import { useEventsStore } from '../../store/eventsStore';
import { useTagsStore } from '../../store/tagsStore';
import ConfirmModal from '../../components/ConfirmModal';
import { IconButton, Spinner, ErrorState, EmptyState } from '../../components/ui';
import { useDialog } from '../../hooks/useDialog';
import { FOCUS_RING, PRESS, truncateTitle } from '../calendar/calendarUtils';
import { PAGE_SIZE, PAGINATED_FILTERS, applyFilter, type TaskFilter } from './taskUtils';
import { pushError } from '../../store/uiStore';
import { useTaskOrder } from './useTaskOrder';
import { useAddTask } from './useAddTask';
import { useTaskEditor } from './useTaskEditor';
import TaskEditPopover from './TaskEditPopover';
import TaskAddPopover from './TaskAddPopover';
import TaskFilterBar from './TaskFilterBar';
import TaskRow from './TaskRow';
import TaskTagPanel from './TaskTagPanel';

export default function TasksWidget() {
  const userId = useAuthStore((s) => s.user?.id);
  const { events, loading, loadError, load, addEvent, toggleComplete, updateEvent, deleteEvent } = useEventsStore();
  const { tags, addTag, updateTagColor, renameTag, removeTag, load: loadTags } = useTagsStore();
  const tagsMap = useMemo(() => new Map(tags.map((t) => [t.name, t])), [tags]);

  // Saved task order (merged with new events) and drag-to-reorder.
  const order = useTaskOrder(events);
  const { taskOrder, dragId, dragOverId } = order;

  const [filter, setFilter] = useState<TaskFilter>('today');
  const [dateOverride, setDateOverride] = useState('');
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  // Cast: the old code passed userId through as-is; the tag UI is only reachable signed in.
  const createTag = (name: string) => addTag(userId as string, name).catch(() => pushError("Couldn't create tag."));

  useEffect(() => { load(userId); }, [userId, load]);
  useEffect(() => { if (userId) loadTags(userId); }, [userId, loadTags]);

  // Reset pagination when filter or date override changes
  useEffect(() => { setVisibleCount(PAGE_SIZE); }, [filter, dateOverride]);

  const add = useAddTask({ userId, addEvent });
  const editor = useTaskEditor({ updateEvent, deleteEvent });
  const { showAdd, setShowAdd, addBtnRef, addPanelRef, addTitleRef, closeAdd } = add;
  const { editingId, setEditingId, confirmId, setConfirmId, deletingId, editPanelRef, editTitleRef, startEdit, confirmDelete } = editor;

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
      {editingId && editEvt && (
        <TaskEditPopover editor={editor} editEvt={editEvt} tags={tags} onCreateTag={createTag} />
      )}

      {/* Header */}
      <div className="flex items-center justify-between px-3 pt-3 pb-2 shrink-0">
        <WidgetTitle>
          <svg className="w-4 h-4 text-accent-fg" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
          </svg>
          Tasks
        </WidgetTitle>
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
      {showAdd && <TaskAddPopover add={add} tags={tags} onCreateTag={createTag} />}

      {/* Filter row */}
      <TaskFilterBar
        filter={filter}
        onFilterChange={setFilter}
        dateOverride={dateOverride}
        onDateOverrideChange={setDateOverride}
        activeLabel={activeLabel}
      />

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
          displayedTasks.map((evt) => (
            <TaskRow
              key={evt.id}
              evt={evt}
              tagsMap={tagsMap}
              dragId={dragId}
              dragOverId={dragOverId}
              drag={order}
              deletingId={deletingId}
              onToggleComplete={toggleComplete}
              onEdit={startEdit}
              onDelete={setConfirmId}
            />
          ))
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
      <TaskTagPanel
        tags={tags}
        onCreateTag={createTag}
        updateTagColor={updateTagColor}
        renameTag={renameTag}
        removeTag={removeTag}
      />
    </div>
  );
}
