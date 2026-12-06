import { useState, useRef, useEffect, type KeyboardEvent } from 'react';
import { createPortal } from 'react-dom';
import { useUIStore } from '../store/uiStore';
import { useEscapeKey } from '../hooks/useEscapeKey';
import { useDialog } from '../hooks/useDialog';
import { DEFAULT_ITEM_COLOR, ON_COLOR } from './ui';
import type { Tag } from '../types/domain';

/**
 * Compact tag selector that shows a trigger button with selected count.
 * Clicking opens a floating popover with the full tag library as colored toggleable pills.
 *
 * Props:
 *   selected     string[]        — currently selected tag names
 *   onChange     fn              — called with new selected string[]
 *   tags         {id,name,color}[] — full tag library from tagsStore
 *   onCreateTag  fn(name)        — called when user creates a new tag (may return a promise)
 */
interface TagSelectorProps {
  selected?: string[];
  onChange: (selected: string[]) => void;
  tags?: Tag[];
  onCreateTag: (name: string) => unknown;
}

export default function TagSelector({ selected = [], onChange, tags = [], onCreateTag }: TagSelectorProps) {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [showInput, setShowInput] = useState(false);
  const btnRef = useRef<HTMLButtonElement>(null);
  const popRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const handler = (e: MouseEvent) => {
      // Event targets of a document mousedown are DOM nodes.
      const target = e.target as Node | null;
      if (!popRef.current?.contains(target) && !btnRef.current?.contains(target)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [open]);

  // Focus moves into the popover on open and back to the trigger on close. No
  // Tab trap: it is a light popover. Escape stays with useEscapeKey below,
  // because it first dismisses the new-tag input and must not reach the form.
  useDialog(popRef, { open, onClose: () => setOpen(false), trap: false });

  // Escape closes only this popover (or the new-tag input), not the form it sits in.
  useEscapeKey(open, (e) => {
    e.stopPropagation();
    if (showInput) {
      setInput('');
      setShowInput(false);
      return;
    }
    setOpen(false);
    btnRef.current?.focus();
  }, { capture: true });

  const toggle = (name: string) => {
    onChange(selected.includes(name) ? selected.filter((t) => t !== name) : [...selected, name]);
  };

  const handleCreate = async (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key !== 'Enter' && e.key !== ',') return;
    e.preventDefault();
    const name = input.trim().replace(/,$/, '');
    if (!name) return;
    setInput('');
    setShowInput(false);
    try {
      await onCreateTag(name);
      // Select the new tag only once it exists.
      if (!selected.includes(name)) onChange([...selected, name]);
    } catch {
      useUIStore.getState().pushError('Could not create tag');
    }
  };

  const getPos = () => {
    if (!btnRef.current) return { top: 0, left: 0 };
    const r = btnRef.current.getBoundingClientRect();
    const popW = 224;
    let left = r.left;
    let top = r.bottom + 4;
    if (left + popW > window.innerWidth - 8) left = window.innerWidth - popW - 8;
    if (top + 200 > window.innerHeight - 8) top = r.top - 200 - 4;
    return { top, left, width: popW };
  };

  const tagColor = (tag: Partial<Pick<Tag, 'color'>>) => tag.color || DEFAULT_ITEM_COLOR;

  return (
    <div>
      {/* Trigger button */}
      <button
        ref={btnRef}
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-label={selected.length ? `Tags: ${selected.join(', ')}` : 'Add tags'}
        className="flex items-center gap-2 w-full px-3 py-2 bg-surface-muted border border-line-strong rounded-xl text-xs text-fg-muted hover:border-accent-400 focus:outline-none focus:ring-2 focus:ring-accent-500 transition-colors"
      >
        <svg className="w-3.5 h-3.5 shrink-0 text-fg-icon" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
        </svg>

        {selected.length === 0 ? (
          <span className="text-fg-placeholder">Add tags…</span>
        ) : (
          <div className="flex items-center gap-1 flex-wrap flex-1 min-w-0">
            {selected.slice(0, 3).map((name) => {
              const tag = tags.find((t) => t.name === name);
              const c = tagColor(tag || {});
              return (
                <span
                  key={name}
                  title={name}
                  className="max-w-[8rem] truncate px-1.5 py-0.5 rounded-full text-xs font-semibold leading-none"
                  style={{ backgroundColor: c + '25', color: c }}
                >
                  {name}
                </span>
              );
            })}
            {selected.length > 3 && (
              <span className="text-xs text-fg-subtle font-medium">+{selected.length - 3}</span>
            )}
          </div>
        )}

        <svg
          className={`w-3 h-3 shrink-0 ml-auto text-fg-icon transition-transform duration-150 ${open ? 'rotate-180' : ''}`}
          fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true"
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {/* Popover */}
      {open && createPortal(
        <div
          ref={popRef}
          role="dialog"
          aria-label="Tags"
          tabIndex={-1}
          onClick={(e) => e.stopPropagation()}
          onMouseDown={(e) => e.stopPropagation()}
          className="fixed z-picker bg-surface rounded-xl shadow-2xl border border-line-strong p-3 focus:outline-none"
          style={getPos()}
        >
          {/* Tag pills */}
          <div className="flex flex-wrap gap-1.5 max-h-40 overflow-y-auto">
            {tags.length === 0 && !showInput && (
              <p className="text-xs text-fg-subtle py-1">No tags yet</p>
            )}
            {tags.map((tag) => {
              const active = selected.includes(tag.name);
              const c = tagColor(tag);
              return (
                <button
                  key={tag.id}
                  type="button"
                  aria-pressed={active}
                  title={tag.name}
                  onClick={() => toggle(tag.name)}
                  className="max-w-full flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-500"
                  style={
                    active
                      ? { backgroundColor: c, color: ON_COLOR.light }
                      : { backgroundColor: c + '20', color: c }
                  }
                >
                  {active && (
                    <svg className="w-2.5 h-2.5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3} aria-hidden="true">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                    </svg>
                  )}
                  <span className="truncate">{tag.name}</span>
                </button>
              );
            })}

            {/* New tag input */}
            {showInput ? (
              <input
                autoFocus
                type="text"
                aria-label="New tag name"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleCreate}
                onBlur={() => { setInput(''); setShowInput(false); }}
                placeholder="Tag name…"
                className="px-2.5 py-1 rounded-full text-xs bg-surface-subtle text-fg-secondary placeholder-fg-placeholder focus:outline-none focus:ring-1 focus:ring-accent-500 w-28"
              />
            ) : (
              <button
                type="button"
                onClick={() => setShowInput(true)}
                className="px-2.5 py-1 rounded-full text-xs font-semibold text-fg-subtle hover:text-accent-fg border border-dashed border-line-heavy hover:border-accent-400 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-500"
              >
                + New
              </button>
            )}
          </div>

          {/* Selected summary at bottom */}
          {selected.length > 0 && (
            <div className="mt-2 pt-2 border-t border-line-subtle flex items-center justify-between">
              <span className="text-xs text-fg-subtle tabular-nums">{selected.length} selected</span>
              <button
                type="button"
                onClick={() => onChange([])}
                className="text-xs text-danger-subtle hover:text-danger rounded transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-500"
              >
                Clear all
              </button>
            </div>
          )}
        </div>,
        document.body
      )}
    </div>
  );
}
