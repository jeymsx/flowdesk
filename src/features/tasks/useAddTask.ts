import { useState, useEffect, useRef, useCallback, type Dispatch, type FormEvent, type RefObject, type SetStateAction } from 'react';
import type { useEventsStore } from '../../store/eventsStore';
import { EVENT_COLORS, toDateStr } from '../calendar/calendarUtils';
import { pushError } from '../../store/uiStore';

type AddEvent = ReturnType<typeof useEventsStore.getState>['addEvent'];

export interface UseAddTaskParams {
  userId: string | undefined;
  addEvent: AddEvent;
}

export interface AddTaskState {
  showAdd: boolean;
  setShowAdd: Dispatch<SetStateAction<boolean>>;
  addTitle: string;
  setAddTitle: Dispatch<SetStateAction<string>>;
  addDesc: string;
  setAddDesc: Dispatch<SetStateAction<string>>;
  addStartDate: string;
  setAddStartDate: Dispatch<SetStateAction<string>>;
  addEndDate: string;
  setAddEndDate: Dispatch<SetStateAction<string>>;
  addColor: string;
  setAddColor: Dispatch<SetStateAction<string>>;
  addTags: string[];
  setAddTags: Dispatch<SetStateAction<string[]>>;
  addLoading: boolean;
  addBtnRef: RefObject<HTMLButtonElement>;
  addPanelRef: RefObject<HTMLDivElement>;
  addTitleRef: RefObject<HTMLInputElement>;
  addPopPos: { left: number; top: number };
  closeAdd: () => void;
  handleAdd: (e: FormEvent<HTMLFormElement>) => Promise<void>;
}

/** State and actions for the "New Task" popover, anchored to the add button. */
export function useAddTask({ userId, addEvent }: UseAddTaskParams): AddTaskState {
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

  // Track anchor position on scroll/resize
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

  return {
    showAdd,
    setShowAdd,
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
    addBtnRef,
    addPanelRef,
    addTitleRef,
    addPopPos,
    closeAdd,
    handleAdd,
  };
}
