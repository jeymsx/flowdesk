import { useState, useId, type FormEvent, type RefObject } from 'react';
import TagSelector from '../../components/TagSelector';
import HexPickerBtn from '../../components/HexPickerBtn';
import { Button, Input, Textarea } from '../../components/ui';
import { EVENT_COLORS, FOCUS_RING_OFFSET, SWATCH_MOTION, type AddEventHandler } from './calendarUtils';
import { pushError } from './calendarWidgetUtils';
import type { Tag } from '../../types/domain';

export interface CalendarFullscreenAddFormProps {
  selectedDateStr: string;
  titleInputRef: RefObject<HTMLInputElement>;
  tags: Tag[];
  onCreateTag: (name: string) => unknown;
  onAddEvent: AddEventHandler;
}

/** Side-panel form that adds an event on the selected date. */
export default function CalendarFullscreenAddForm({ selectedDateStr, titleInputRef, tags, onCreateTag, onAddEvent }: CalendarFullscreenAddFormProps) {
  const [addTitle, setAddTitle] = useState('');
  const [addDesc, setAddDesc] = useState('');
  const [addEndDate, setAddEndDate] = useState('');
  const [addColor, setAddColor] = useState(EVENT_COLORS[0]);
  const [addTags, setAddTags] = useState<string[]>([]);
  const [adding, setAdding] = useState(false);
  const addEndDateId = useId();

  const handleAdd = async (e: FormEvent<HTMLFormElement>) => {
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

  return (
    <form onSubmit={handleAdd} className="px-5 py-4 shrink-0 border-b border-line-subtle space-y-3">
      <Input
        ref={titleInputRef}
        label="Event title"
        hideLabel
        type="text"
        value={addTitle}
        onChange={(e) => setAddTitle(e.target.value)}
        placeholder="Add a new event…"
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
        onCreateTag={onCreateTag}
      />
      <div>
        <label htmlFor={addEndDateId} className="block text-xs text-fg-subtle mb-1 font-medium">End date (optional)</label>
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
        <Button
          type="submit"
          disabled={adding || !addTitle.trim()}
          className="flex-1"
        >
          {adding ? '…' : '+ Add'}
        </Button>
      </div>
    </form>
  );
}
