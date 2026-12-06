import { useState, type FormEvent } from 'react';
import { useUIStore } from '../../store/uiStore';
import { EVENT_COLORS } from '../../components/ui';
import type { useEventsStore } from '../../store/eventsStore';

type AddEvent = ReturnType<typeof useEventsStore.getState>['addEvent'];

interface UseQuickAddParams {
  userId: string | undefined;
  today: string;
  addEvent: AddEvent;
}

export interface QuickAddState {
  showQuickAdd: boolean;
  openQuickAdd: () => void;
  closeQuickAdd: () => void;
  quickTitle: string;
  setQuickTitle: (value: string) => void;
  quickDesc: string;
  setQuickDesc: (value: string) => void;
  quickEndDate: string;
  setQuickEndDate: (value: string) => void;
  quickColor: string;
  setQuickColor: (value: string) => void;
  quickTags: string[];
  setQuickTags: (value: string[]) => void;
  quickLoading: boolean;
  handleQuickAdd: (e: FormEvent<HTMLFormElement>) => Promise<void>;
}

// Quick-add task popover: open state, form fields and submit.
export function useQuickAdd({ userId, today, addEvent }: UseQuickAddParams): QuickAddState {
  const [showQuickAdd, setShowQuickAdd] = useState(false);
  const [quickTitle, setQuickTitle] = useState('');
  const [quickDesc, setQuickDesc] = useState('');
  const [quickEndDate, setQuickEndDate] = useState('');
  const [quickColor, setQuickColor] = useState<string>(EVENT_COLORS[0]);
  const [quickTags, setQuickTags] = useState<string[]>([]);
  const [quickLoading, setQuickLoading] = useState(false);

  const closeQuickAdd = () => {
    setShowQuickAdd(false);
    setQuickTitle('');
    setQuickDesc('');
    setQuickEndDate('');
    setQuickColor(EVENT_COLORS[0]);
    setQuickTags([]);
  };

  const handleQuickAdd = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const title = quickTitle.trim();
    if (!title || !userId) return;
    setQuickLoading(true);
    try {
      await addEvent(userId, title, today, quickEndDate || today, quickColor, quickDesc.trim(), quickTags);
      closeQuickAdd();
    } catch {
      // Keep the popover open with the user's input so they can retry.
      useUIStore.getState().pushError('Could not add task. Try again.');
    } finally {
      setQuickLoading(false);
    }
  };

  return {
    showQuickAdd,
    openQuickAdd: () => setShowQuickAdd(true),
    closeQuickAdd,
    quickTitle,
    setQuickTitle,
    quickDesc,
    setQuickDesc,
    quickEndDate,
    setQuickEndDate,
    quickColor,
    setQuickColor,
    quickTags,
    setQuickTags,
    quickLoading,
    handleQuickAdd,
  };
}
