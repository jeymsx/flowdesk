import { useState, useEffect, useRef, type DragEvent } from 'react';
import { useWidgetStore } from '../../store/widgetStore';
import type { CalendarEvent } from '../../types/domain';

export interface TaskDragHandlers {
  handleDragStart: (e: DragEvent<HTMLDivElement>, id: string) => void;
  handleDragEnter: (e: DragEvent<HTMLDivElement>, id: string) => void;
  handleDragLeave: () => void;
  handleDragOver: (e: DragEvent<HTMLDivElement>) => void;
  handleDrop: (e: DragEvent<HTMLDivElement>, overId: string) => void;
  handleDragEnd: () => void;
}

export interface TaskOrderState extends TaskDragHandlers {
  taskOrder: string[];
  dragId: string | null;
  dragOverId: string | null;
}

/** The saved manual order of tasks, kept in sync with the event list, plus drag-to-reorder. */
export function useTaskOrder(events: CalendarEvent[]): TaskOrderState {
  const taskOrder = useWidgetStore((s) => s.taskOrder);
  const setTaskOrder = useWidgetStore((s) => s.setTaskOrder);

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

  return {
    taskOrder,
    dragId,
    dragOverId,
    handleDragStart,
    handleDragEnter,
    handleDragLeave,
    handleDragOver,
    handleDrop,
    handleDragEnd,
  };
}
