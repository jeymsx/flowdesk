import { useId, useState } from 'react';
import type { SavedLayout } from '../../types/domain';
import { PRESS, SECTION_TOGGLE_CLS, chevronCls } from './constants';
import { FOCUS_RING } from '../../components/ui/focus';
import { Collapsible, Icon } from './SidebarPrimitives';

interface SavedLayoutsSectionProps {
  isDemo: boolean;
  sidebarOpen: boolean;
  savedLayouts: SavedLayout[];
  activeSavedLayoutId: string | null;
  saveCurrentLayout: (name: string) => void;
  applySavedLayout: (id: string) => void;
  renameSavedLayout: (id: string, name: string) => void;
  onRequestDelete: (id: string) => void;
}

// Collapsible list of saved layouts: apply, rename, delete, save current.
export default function SavedLayoutsSection({
  isDemo, sidebarOpen, savedLayouts, activeSavedLayoutId,
  saveCurrentLayout, applySavedLayout, renameSavedLayout, onRequestDelete,
}: SavedLayoutsSectionProps) {
  const [layoutsOpen, setLayoutsOpen] = useState(true);
  const [savingName, setSavingName] = useState('');
  const [showSaveInput, setShowSaveInput] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingName, setEditingName] = useState('');
  const listId = useId();

  // Hidden (not unmounted by the parent) in demo mode, so this section's
  // state survives a demo toggle exactly as it did when it lived in Sidebar.
  if (isDemo) return null;

  return (
    <div className="mt-1">
      <button
        type="button"
        onClick={() => setLayoutsOpen(!layoutsOpen)}
        title={!sidebarOpen ? 'Saved Layouts' : undefined}
        aria-label={!sidebarOpen ? 'Saved Layouts' : undefined}
        aria-expanded={sidebarOpen && layoutsOpen}
        aria-controls={listId}
        className={SECTION_TOGGLE_CLS}
      >
        {sidebarOpen ? (
          <svg className={chevronCls(layoutsOpen)} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5} aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
          </svg>
        ) : (
          <svg className="w-4 h-4 text-fg-icon shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
          </svg>
        )}
        {sidebarOpen && (
          <span className="text-xs font-semibold uppercase tracking-wider text-fg-subtle flex-1 text-left">Saved Layouts</span>
        )}
      </button>

      <Collapsible id={listId} open={sidebarOpen && layoutsOpen}>
        <div className="pt-0.5 space-y-0.5">
          {savedLayouts.map((sl) => (
            <div key={sl.id} className="group flex items-center gap-1 px-2 py-1 rounded-lg hover:bg-surface-muted">
              {editingId === sl.id ? (
                <form className="flex-1 flex items-center gap-1 min-w-0" onSubmit={(e) => { e.preventDefault(); if (editingName.trim()) renameSavedLayout(sl.id, editingName.trim()); setEditingId(null); }}>
                  <input autoFocus value={editingName} onChange={(e) => setEditingName(e.target.value)}
                    aria-label="Layout name"
                    onBlur={() => { if (editingName.trim()) renameSavedLayout(sl.id, editingName.trim()); setEditingId(null); }}
                    onKeyDown={(e) => e.key === 'Escape' && setEditingId(null)}
                    className="flex-1 text-xs px-1.5 py-0.5 rounded border border-accent-400 bg-surface-raised text-fg outline-none min-w-0"
                  />
                </form>
              ) : (
                <>
                  <button type="button" onClick={() => applySavedLayout(sl.id)} title={sl.name}
                    aria-label={!sidebarOpen ? sl.name : undefined}
                    aria-current={activeSavedLayoutId === sl.id ? 'true' : undefined}
                    className={`flex-1 flex items-center gap-1.5 text-left text-xs font-medium text-fg-secondary truncate min-w-0 rounded ${FOCUS_RING}`}
                  >
                    {activeSavedLayoutId === sl.id && <span className="w-1.5 h-1.5 rounded-full bg-accent-500 shrink-0" aria-hidden="true" />}
                    <span className="truncate">{sidebarOpen ? sl.name : <Icon d="M4 5a1 1 0 011-1h4a1 1 0 011 1v2a1 1 0 01-1 1H5a1 1 0 01-1-1V5zM14 5a1 1 0 011-1h4a1 1 0 011 1v2a1 1 0 01-1 1h-4a1 1 0 01-1-1V5zM4 13a1 1 0 011-1h4a1 1 0 011 1v2a1 1 0 01-1 1H5a1 1 0 01-1-1v-2zM14 13a1 1 0 011-1h4a1 1 0 011 1v2a1 1 0 01-1 1h-4a1 1 0 01-1-1v-2z" />}</span>
                  </button>
                  {sidebarOpen && (
                    // Revealed on hover, and whenever keyboard focus is inside the row.
                    <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 transition-opacity shrink-0">
                      <button type="button" onClick={() => { setEditingId(sl.id); setEditingName(sl.name); }} className={`p-1 rounded hover:bg-surface-strong text-fg-icon hover:text-fg-icon-hover ${PRESS} ${FOCUS_RING}`} title="Rename" aria-label="Rename layout">
                        <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" /></svg>
                      </button>
                      <button type="button" onClick={() => onRequestDelete(sl.id)} className={`p-1 rounded hover:bg-danger-soft-hover text-fg-icon hover:text-danger ${PRESS} ${FOCUS_RING}`} title="Delete" aria-label="Delete layout">
                        <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                      </button>
                    </div>
                  )}
                </>
              )}
            </div>
          ))}

          {sidebarOpen && (
            showSaveInput ? (
              <form className="flex items-center gap-1 px-2 py-1" onSubmit={(e) => { e.preventDefault(); if (savingName.trim()) { saveCurrentLayout(savingName.trim()); setSavingName(''); setShowSaveInput(false); } }}>
                <input autoFocus value={savingName} onChange={(e) => setSavingName(e.target.value)}
                  aria-label="New layout name"
                  onBlur={() => { if (!savingName.trim()) setShowSaveInput(false); }}
                  onKeyDown={(e) => { if (e.key === 'Escape') { setShowSaveInput(false); setSavingName(''); } }}
                  placeholder="Layout name…"
                  className="flex-1 text-xs px-1.5 py-0.5 rounded border border-line-heavy bg-surface-raised text-fg placeholder-fg-placeholder outline-none focus:border-accent-400 min-w-0"
                />
                <button type="submit" disabled={!savingName.trim()} className={`px-1.5 py-0.5 text-xs rounded bg-accent-500 text-on-accent disabled:opacity-50 hover:bg-accent-600 transition-[background-color,transform] duration-150 ease-out enabled:active:scale-[0.97] shrink-0 ${FOCUS_RING}`}>Save</button>
              </form>
            ) : (
              <button type="button" onClick={() => setShowSaveInput(true)} className={`w-full flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium text-accent-fg hover:bg-accent-500/10 transition-colors ${FOCUS_RING}`}>
                <svg className="w-3.5 h-3.5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" /></svg>
                Save current layout
              </button>
            )
          )}
        </div>
      </Collapsible>
    </div>
  );
}
