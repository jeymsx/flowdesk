import { useState, useId, type FormEvent } from 'react';
import TagSelector from '../../../components/TagSelector';
import HexPickerBtn from '../../../components/HexPickerBtn';
import { Button } from '../../../components/ui';
import { EVENT_COLORS, FOCUS_RING, FOCUS_RING_OFFSET, PRESS, type AddEventHandler } from '../calendarUtils';
import { pushError } from '../../../store/uiStore';
import { SWATCH_PRESS } from './mobileCalendarUtils';
import type { Tag } from '../../../types/domain';

export interface MobileDayAddFormProps {
  dateStr: string;
  tags: Tag[];
  onCreateTag: (name: string) => unknown;
  onAdd: AddEventHandler;
}

/** Form at the top of the mobile day sheet that adds an event on that day. */
export default function MobileDayAddForm({ dateStr, tags, onCreateTag, onAdd }: MobileDayAddFormProps) {
  const [title, setTitle] = useState('');
  const [desc, setDesc] = useState('');
  const [endDate, setEndDate] = useState('');
  const [color, setColor] = useState(EVENT_COLORS[0]);
  const [addTags, setAddTags] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);
  const endDateId = useId();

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

  return (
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
        onCreateTag={onCreateTag}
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
  );
}
