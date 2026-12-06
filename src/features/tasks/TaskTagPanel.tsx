import { useState, useRef } from 'react';
import type { useTagsStore } from '../../store/tagsStore';
import ColorPickerButton from '../../components/ColorPickerButton';
import { DEFAULT_ITEM_COLOR } from '../../components/ui';
import { FOCUS_RING, PRESS } from '../calendar/calendarUtils';
import { pushError } from '../../store/uiStore';
import type { Tag } from '../../types/domain';

type TagsActions = ReturnType<typeof useTagsStore.getState>;

export interface TaskTagPanelProps {
  tags: Tag[];
  onCreateTag: (name: string) => unknown;
  updateTagColor: TagsActions['updateTagColor'];
  renameTag: TagsActions['renameTag'];
  removeTag: TagsActions['removeTag'];
}

/** Collapsible tag management panel at the bottom of the widget. */
export default function TaskTagPanel({ tags, onCreateTag, updateTagColor, renameTag, removeTag }: TaskTagPanelProps) {
  // Tag panel state
  const [showTagPanel, setShowTagPanel] = useState(false);
  const [showNewTag, setShowNewTag] = useState(false);
  const [newTagInput, setNewTagInput] = useState('');
  const [editingTag, setEditingTag] = useState<{ id: string; name: string } | null>(null);

  // ── Tag actions (failures are surfaced, never left as unhandled rejections) ──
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

  return (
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
                  if (name) { onCreateTag(name); setNewTagInput(''); setShowNewTag(false); }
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
  );
}
