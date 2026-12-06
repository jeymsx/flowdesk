import { useState, useEffect, useRef, useCallback, type FormEvent } from 'react';
import { createPortal } from 'react-dom';
import { useBookmarksStore } from '../../store/bookmarksStore';
import { useAuthStore } from '../../store/authStore';
import { useUIStore } from '../../store/uiStore';
import ConfirmModal from '../../components/ConfirmModal';
import { Button, IconButton, Input, Textarea, SectionLabel, ErrorState, EmptyState, Spinner } from '../../components/ui';
import { FOCUS_RING } from '../../components/ui/focus';
import { useDialog } from '../../hooks/useDialog';
import type { Bookmark } from '../../types/domain';
const PRESS = 'transition-[color,background-color,border-color,transform] duration-150 ease-out enabled:active:scale-[0.97] motion-reduce:transform-none';

// ── Helpers ────────────────────────────────────────────────────────────────

function normalizeUrl(url: string): string {
  if (!url) return url;
  if (/^javascript:/i.test(url)) return 'https://';
  if (!/^https?:\/\//i.test(url)) return 'https://' + url;
  return url;
}

// Rejects javascript: input and anything that can't parse as an http(s) URL.
function isValidUrl(value: string): boolean {
  if (!value || /^javascript:/i.test(value)) return false;
  try {
    const u = new URL(normalizeUrl(value));
    return (u.protocol === 'http:' || u.protocol === 'https:') && !!u.hostname;
  } catch {
    return false;
  }
}

function getDomain(url: string): string {
  try { return new URL(url).hostname.replace(/^www\./, ''); } catch { return url; }
}

function getFaviconUrl(url: string): string | null {
  try {
    const domain = new URL(url).hostname;
    return `https://www.google.com/s2/favicons?sz=32&domain=${domain}`;
  } catch { return null; }
}

function getDateLabel(isoString: string): string {
  const d = new Date(isoString);
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const item  = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  const diff  = Math.round((today.getTime() - item.getTime()) / 86400000);

  if (diff === 0) return 'Today';
  if (diff === 1) return 'Yesterday';
  if (diff < 7)  return d.toLocaleDateString('en-US', { weekday: 'long' });
  if (d.getFullYear() === now.getFullYear())
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

function groupByDate(items: Bookmark[]): [string, Bookmark[]][] {
  const map = new Map<string, Bookmark[]>();
  for (const b of items) {
    const label = getDateLabel(b.created_at);
    if (!map.has(label)) map.set(label, []);
    map.get(label)!.push(b); // set on the line above
  }
  return [...map.entries()];
}

// ── Icons ──────────────────────────────────────────────────────────────────

interface StarIconProps {
  filled?: boolean;
  size?: string;
}

function StarIcon({ filled, size = 'w-3.5 h-3.5' }: StarIconProps) {
  return filled ? (
    <svg className={`${size} text-favorite`} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
    </svg>
  ) : (
    <svg className={`${size}`} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
    </svg>
  );
}

// ── Favicon ────────────────────────────────────────────────────────────────

interface FaviconProps {
  url: string;
  size?: number;
}

function Favicon({ url, size = 16 }: FaviconProps) {
  const [err, setErr] = useState(false);
  const src = getFaviconUrl(url);
  if (!src || err) {
    return (
      <span className="shrink-0 flex items-center justify-center text-fg-icon" style={{ width: size, height: size }} aria-hidden="true">
        <svg className="w-full h-full" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
        </svg>
      </span>
    );
  }
  return <img src={src} width={size} height={size} className="rounded-sm shrink-0 object-contain" onError={() => setErr(true)} alt="" />;
}

// ── Row (defined at module level to avoid remount bug) ─────────────────────

interface RowActionsProps {
  b: Bookmark;
  onStartEdit: (b: Bookmark, anchorEl: HTMLElement) => void;
  onDelete: (id: string) => void;
  onToggleFavorite: (id: string, current: boolean) => void;
}

interface BookmarkItemProps extends RowActionsProps {
  isEditing: boolean;
}

function BookmarkRow({ b, isEditing, onStartEdit, onDelete, onToggleFavorite }: BookmarkItemProps) {
  return (
    <div className={`group flex items-start gap-2.5 px-2.5 py-2 rounded-lg transition-colors ${isEditing ? 'bg-accent-500/5' : 'hover:bg-surface-hover-soft'}`}>
      <div className="mt-0.5 shrink-0"><Favicon url={b.url} size={15} /></div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-1.5 min-w-0">
          <a href={b.url} target="_blank" rel="noopener noreferrer"
            className={`text-xs font-medium text-fg-heading hover:text-accent-fg truncate rounded transition-colors ${FOCUS_RING}`}>
            {b.title || getDomain(b.url)}
          </a>
          {b.favorite && <StarIcon filled size="w-3 h-3" />}
        </div>
        <p className="text-xs text-fg-subtle truncate">{getDomain(b.url)}</p>
        {b.annotation && (
          <p className="text-xs text-fg-muted truncate mt-0.5 italic">{b.annotation}</p>
        )}
        {b.folder && (
          <span className="inline-block max-w-full truncate align-bottom text-xs px-1.5 py-0.5 mt-1 rounded-full bg-accent-500/10 text-accent-fg font-medium" title={b.folder}>
            {b.folder}
          </span>
        )}
      </div>
      <div className="flex items-center gap-0.5 shrink-0 opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 [@media(hover:none)]:opacity-100 transition-opacity">
        <RowActions b={b} onStartEdit={onStartEdit} onDelete={onDelete} onToggleFavorite={onToggleFavorite} />
      </div>
    </div>
  );
}

// Star / edit / delete buttons shared by rows and cards.
function RowActions({ b, onStartEdit, onDelete, onToggleFavorite }: RowActionsProps) {
  return (
    <>
        <button type="button" onClick={() => onToggleFavorite(b.id, b.favorite)}
          className={`p-1 rounded ${PRESS} ${FOCUS_RING} ${b.favorite ? 'text-favorite' : 'text-fg-faint hover:text-favorite'}`}
          title={b.favorite ? 'Unstar' : 'Star'}
          aria-label={b.favorite ? 'Unstar bookmark' : 'Star bookmark'}
          aria-pressed={!!b.favorite}>
          <StarIcon filled={b.favorite} />
        </button>
        <button type="button" onClick={(e) => onStartEdit(b, e.currentTarget)} className={`p-1 text-fg-icon hover:text-accent-fg rounded ${PRESS} ${FOCUS_RING}`} title="Edit" aria-label="Edit bookmark">
          <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
          </svg>
        </button>
        <button type="button" onClick={() => onDelete(b.id)} className={`p-1 text-fg-icon hover:text-danger rounded ${PRESS} ${FOCUS_RING}`} title="Delete" aria-label="Delete bookmark">
          <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
          </svg>
        </button>
    </>
  );
}

function BookmarkCard({ b, isEditing, onStartEdit, onDelete, onToggleFavorite }: BookmarkItemProps) {
  return (
    <div className={`group flex flex-col gap-2 p-3 rounded-xl border transition-[border-color,background-color,box-shadow] duration-150 ease-out ${isEditing ? 'border-accent-500/40 bg-accent-500/5' : 'bg-surface-raised dark:bg-surface-raised/60 border-line-soft dark:border-line-soft/60 hover:border-accent-500/40 hover:shadow-sm'}`}>
      <div className="flex items-start gap-2 min-w-0">
        <Favicon url={b.url} size={18} />
        <div className="flex-1 min-w-0">
          <a href={b.url} target="_blank" rel="noopener noreferrer"
            className={`text-xs font-semibold text-fg-heading hover:text-accent-fg line-clamp-2 leading-snug break-words [overflow-wrap:anywhere] rounded transition-colors block ${FOCUS_RING}`}>
            {b.title || getDomain(b.url)}
          </a>
          <p className="text-xs text-fg-subtle truncate mt-0.5">{getDomain(b.url)}</p>
        </div>
      </div>
      {b.annotation && (
        <p className="text-xs text-fg-muted line-clamp-2 italic leading-relaxed break-words [overflow-wrap:anywhere]">{b.annotation}</p>
      )}
      <div className="flex items-center justify-between pt-0.5">
        <div className="min-w-0">
          {b.folder
            ? <span className="inline-block max-w-full truncate align-bottom text-xs px-1.5 py-0.5 rounded-full bg-accent-500/10 text-accent-fg font-medium" title={b.folder}>{b.folder}</span>
            : <span />}
        </div>
        <div className="flex items-center gap-0.5 shrink-0">
          <RowActions b={b} onStartEdit={onStartEdit} onDelete={onDelete} onToggleFavorite={onToggleFavorite} />
        </div>
      </div>
    </div>
  );
}

// ── Date section label ─────────────────────────────────────────────────────

interface DateLabelProps {
  label: string;
}

function DateLabel({ label }: DateLabelProps) {
  return (
    <SectionLabel as="p" className="px-2.5 pt-2 pb-1">
      {label}
    </SectionLabel>
  );
}

// ── Main widget ────────────────────────────────────────────────────────────

type BookmarksView = 'list' | 'card';

interface EditForm {
  url: string;
  title: string;
  annotation: string;
  folder: string;
}

export default function BookmarksWidget() {
  const user = useAuthStore((s) => s.user);
  const { bookmarks, loading, loadError, load, addBookmark, updateBookmark, deleteBookmark, toggleFavorite } = useBookmarksStore();

  const [view, setView] = useState<BookmarksView>('list');
  const [activeFolder, setActiveFolder] = useState('all');

  // Add popover
  const [showAdd, setShowAdd] = useState(false);
  const [addUrl, setAddUrl] = useState('');
  const [addTitle, setAddTitle] = useState('');
  const [addAnnotation, setAddAnnotation] = useState('');
  const [addFolder, setAddFolder] = useState('');
  const [addSaving, setAddSaving] = useState(false);
  const [addError, setAddError] = useState('');
  const addBtnRef = useRef<HTMLButtonElement>(null);
  const addPanelRef = useRef<HTMLDivElement>(null);
  const addUrlRef = useRef<HTMLInputElement>(null);

  // Edit popover
  const [editId, setEditId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<EditForm>({ url: '', title: '', annotation: '', folder: '' });
  const [editSaving, setEditSaving] = useState(false);
  const [editError, setEditError] = useState('');
  const [editAnchorEl, setEditAnchorEl] = useState<HTMLElement | null>(null);
  const editPanelRef = useRef<HTMLDivElement>(null);
  const editUrlRef = useRef<HTMLInputElement>(null);

  // Delete confirm
  const [confirmId, setConfirmId] = useState<string | null>(null);

  useEffect(() => { if (user) load(user.id); }, [user, load]);

  // Popover positions — track anchor on scroll/resize
  const [addPopPos, setAddPopPos] = useState({ left: 100, top: 100 });
  const calcAddPos = useCallback(() => {
    const r = addBtnRef.current?.getBoundingClientRect();
    if (!r) return;
    setAddPopPos({ left: Math.max(8, Math.min(r.right - 320, window.innerWidth - 328)), top: Math.max(8, Math.min(r.bottom + 8, window.innerHeight - 460)) });
  }, []);
  useEffect(() => {
    if (!showAdd) return;
    calcAddPos();
    window.addEventListener('scroll', calcAddPos, true);
    window.addEventListener('resize', calcAddPos);
    return () => { window.removeEventListener('scroll', calcAddPos, true); window.removeEventListener('resize', calcAddPos); };
  }, [showAdd, calcAddPos]);

  const [editPopPos, setEditPopPos] = useState({ left: 100, top: 100 });
  const calcEditPos = useCallback(() => {
    if (!editAnchorEl) return;
    const r = editAnchorEl.getBoundingClientRect();
    setEditPopPos({ left: Math.max(8, Math.min(r.right - 320, window.innerWidth - 328)), top: Math.max(8, Math.min(r.bottom + 8, window.innerHeight - 420)) });
  }, [editAnchorEl]);
  useEffect(() => {
    if (!editId || !editAnchorEl) return;
    calcEditPos();
    window.addEventListener('scroll', calcEditPos, true);
    window.addEventListener('resize', calcEditPos);
    return () => { window.removeEventListener('scroll', calcEditPos, true); window.removeEventListener('resize', calcEditPos); };
  }, [editId, editAnchorEl, calcEditPos]);

  // Derived
  const folders = [...new Set(bookmarks.map((b) => b.folder).filter(Boolean) as string[])].sort(); // filter(Boolean) drops null/''
  // Fall back to "All" when the selected folder no longer has any bookmarks.
  const currentFolder = activeFolder !== 'all' && !folders.includes(activeFolder) ? 'all' : activeFolder;

  const filtered = currentFolder === 'all'
    ? bookmarks
    : bookmarks.filter((b) => b.folder === currentFolder);

  const favorites = filtered.filter((b) => b.favorite);
  const others = filtered.filter((b) => !b.favorite);
  const dateGroups = groupByDate(others);

  // ── Handlers ──────────────────────────────────────────────────────────────

  const closeAdd = () => {
    setShowAdd(false);
    setAddUrl(''); setAddTitle(''); setAddAnnotation(''); setAddFolder(''); setAddError('');
  };

  // Both popovers sit over a click-away backdrop, so they trap focus like a modal.
  useDialog(addPanelRef, { open: showAdd, onClose: closeAdd, initialFocusRef: addUrlRef });
  useDialog(editPanelRef, { open: !!editId, onClose: () => setEditId(null), initialFocusRef: editUrlRef });

  const handleAdd = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!addUrl.trim()) return;
    if (!isValidUrl(addUrl.trim())) {
      setAddError('Enter a valid URL');
      return;
    }
    setAddSaving(true);
    setAddError('');
    try {
      // The widget only renders signed in; a null user throws into the catch, as before.
      await addBookmark(user!.id, {
        url: normalizeUrl(addUrl.trim()),
        title: addTitle.trim() || getDomain(normalizeUrl(addUrl.trim())),
        annotation: addAnnotation.trim(),
        folder: addFolder.trim() || null,
      });
      closeAdd();
    } catch {
      setAddError('Failed to save. Please try again.');
    } finally {
      setAddSaving(false);
    }
  };

  const startEdit = (b: Bookmark, anchorEl: HTMLElement) => {
    setEditId(b.id);
    setEditForm({ url: b.url || '', title: b.title || '', annotation: b.annotation || '', folder: b.folder || '' });
    setEditAnchorEl(anchorEl || null);
    setShowAdd(false);
  };

  const handleEditChange = (field: keyof EditForm, value: string) => {
    setEditForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleSaveEdit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!isValidUrl(editForm.url.trim())) {
      setEditError('Enter a valid URL');
      return;
    }
    setEditSaving(true);
    setEditError('');
    try {
      // Submitted from the edit popover, which renders only while editId is set.
      await updateBookmark(editId as string, {
        url: normalizeUrl(editForm.url.trim()),
        title: editForm.title.trim() || getDomain(normalizeUrl(editForm.url.trim())),
        annotation: editForm.annotation.trim(),
        folder: editForm.folder.trim() || null,
      });
      setEditId(null);
    } catch {
      setEditError('Failed to save. Please try again.');
    } finally {
      setEditSaving(false);
    }
  };

  const handleDelete = async () => {
    // Only called from the confirm modal, which renders while confirmId is set.
    const id = confirmId as string;
    setConfirmId(null);
    try {
      await deleteBookmark(id);
      if (editId === id) setEditId(null);
    } catch {
      useUIStore.getState().pushError("Couldn't delete bookmark.");
    }
  };

  // ── Shared row/card props ──────────────────────────────────────────────────

  const rowProps = (b: Bookmark): BookmarkItemProps => ({
    b,
    isEditing: editId === b.id,
    onStartEdit: startEdit,
    onDelete: (id) => setConfirmId(id),
    onToggleFavorite: toggleFavorite,
  });

  return (
    <div className="h-full flex flex-col overflow-hidden">
      {/* Delete confirm */}
      {confirmId && (
        <ConfirmModal
          title="Delete bookmark?"
          message="This bookmark will be permanently removed."
          confirmLabel="Delete"
          onConfirm={handleDelete}
          onCancel={() => setConfirmId(null)}
        />
      )}

      {/* Header */}
      <div className="flex items-center justify-between px-3 pt-3 pb-2 shrink-0">
        <h3 className="font-semibold text-fg flex items-center gap-2 text-sm">
          <svg className="w-4 h-4 text-accent-fg" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z" />
          </svg>
          Bookmarks
        </h3>
        <div className="flex items-center gap-1">
          <button type="button" onClick={() => setView('list')}
            className={`p-1 rounded ${PRESS} ${FOCUS_RING} ${view === 'list' ? 'text-accent-fg' : 'text-fg-icon hover:text-fg-control'}`}
            title="List view" aria-label="List view" aria-pressed={view === 'list'}>
            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 10h16M4 14h16M4 18h16" />
            </svg>
          </button>
          <button type="button" onClick={() => setView('card')}
            className={`p-1 rounded ${PRESS} ${FOCUS_RING} ${view === 'card' ? 'text-accent-fg' : 'text-fg-icon hover:text-fg-control'}`}
            title="Card view" aria-label="Card view" aria-pressed={view === 'card'}>
            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zm10 0a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zm10 0a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
            </svg>
          </button>
          <IconButton
            ref={addBtnRef}
            size="sm"
            label="Add bookmark"
            aria-expanded={showAdd}
            onClick={() => setShowAdd((v) => !v)}
            className="ml-1"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
            </svg>
          </IconButton>
        </div>
      </div>

      {/* Add popover */}
      {showAdd && createPortal(
        <div className="fixed inset-0 z-popover" onClick={closeAdd}>
          <div
            ref={addPanelRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="bm-add-title"
            tabIndex={-1}
            className="absolute bg-surface rounded-2xl shadow-2xl border border-line w-80 max-h-[calc(100vh-16px)] overflow-y-auto overflow-x-hidden focus:outline-none"
            style={addPopPos}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="h-1 w-full bg-gradient-to-r from-accent-400 to-accent-600" />
            <div className="p-4">
              <div className="flex items-center justify-between mb-3">
                <h4 id="bm-add-title" className="text-sm font-semibold text-fg">New Bookmark</h4>
                <IconButton size="sm" label="Close" title={false} onClick={closeAdd}>
                  <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </IconButton>
              </div>
              <form onSubmit={handleAdd} className="space-y-2.5">
                <Input
                  ref={addUrlRef}
                  label="URL"
                  hideLabel
                  value={addUrl}
                  onChange={(e) => { setAddUrl(e.target.value); if (addError) setAddError(''); }}
                  placeholder="https://example.com"
                  required
                  maxLength={2000}
                />
                <Input
                  label="Title"
                  hideLabel
                  value={addTitle}
                  onChange={(e) => setAddTitle(e.target.value)}
                  placeholder="Title (optional — defaults to domain)"
                  maxLength={200}
                />
                <Textarea
                  label="Annotation"
                  hideLabel
                  value={addAnnotation}
                  onChange={(e) => setAddAnnotation(e.target.value)}
                  placeholder="Annotation (optional)"
                  rows={2}
                />
                <div>
                  <Input
                    label="Folder"
                    hideLabel
                    value={addFolder}
                    onChange={(e) => setAddFolder(e.target.value)}
                    list="bm-folders-add"
                    placeholder="Folder (optional)"
                  />
                  <datalist id="bm-folders-add">
                    {folders.map((f) => <option key={f} value={f} />)}
                  </datalist>
                </div>
                {addError && (
                  <p role="alert" className="text-xs text-danger text-center">{addError}</p>
                )}
                <Button type="submit" size="md" disabled={addSaving || !addUrl.trim()} className="w-full">
                  {addSaving ? 'Saving…' : 'Add Bookmark'}
                </Button>
              </form>
            </div>
          </div>
        </div>,
        document.body
      )}

      {/* Edit popover */}
      {editId && createPortal(
        <div className="fixed inset-0 z-popover" onClick={() => setEditId(null)}>
          <div
            ref={editPanelRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="bm-edit-title"
            tabIndex={-1}
            className="absolute bg-surface rounded-2xl shadow-2xl border border-line w-80 max-h-[calc(100vh-16px)] overflow-y-auto overflow-x-hidden focus:outline-none"
            style={editPopPos}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="h-1 w-full bg-gradient-to-r from-accent-400 to-accent-600" />
            <div className="p-4">
              <div className="flex items-center justify-between mb-3">
                <h4 id="bm-edit-title" className="text-sm font-semibold text-fg">Edit Bookmark</h4>
                <IconButton size="sm" label="Close" title={false} onClick={() => setEditId(null)}>
                  <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </IconButton>
              </div>
              <form onSubmit={handleSaveEdit} className="space-y-2.5">
                <Input ref={editUrlRef} label="URL" hideLabel required value={editForm.url} onChange={(e) => { handleEditChange('url', e.target.value); if (editError) setEditError(''); }} placeholder="https://example.com" maxLength={2000} />
                <Input label="Title" hideLabel value={editForm.title} onChange={(e) => handleEditChange('title', e.target.value)} placeholder="Title (optional — defaults to domain)" maxLength={200} />
                <Textarea label="Annotation" hideLabel value={editForm.annotation} onChange={(e) => handleEditChange('annotation', e.target.value)} placeholder="Annotation (optional)" rows={2} />
                <div>
                  <Input label="Folder" hideLabel value={editForm.folder} onChange={(e) => handleEditChange('folder', e.target.value)} list="bm-folders-edit" placeholder="Folder (optional)" />
                  <datalist id="bm-folders-edit">
                    {folders.map((f) => <option key={f} value={f} />)}
                  </datalist>
                </div>
                {editError && (
                  <p role="alert" className="text-xs text-danger text-center">{editError}</p>
                )}
                <Button type="submit" size="md" disabled={editSaving || !editForm.url.trim()} className="w-full">
                  {editSaving ? 'Saving…' : 'Save Changes'}
                </Button>
              </form>
            </div>
          </div>
        </div>,
        document.body
      )}

      {/* Folder tabs */}
      {folders.length > 0 && (
        <div className="flex items-center gap-1.5 px-3 pb-2 overflow-x-auto shrink-0 scrollbar-none">
          {['all', ...folders].map((f) => (
            <button type="button" key={f} onClick={() => setActiveFolder(f)}
              aria-pressed={currentFolder === f}
              title={f === 'all' ? undefined : f}
              className={`shrink-0 max-w-[10rem] truncate px-2.5 py-0.5 rounded-full text-xs font-medium ${PRESS} ${FOCUS_RING} ${
                currentFolder === f
                  ? 'bg-accent-500 text-on-accent'
                  : 'bg-surface-subtle text-fg-muted hover:bg-surface-strong'
              }`}>
              {f === 'all' ? 'All' : f}
            </button>
          ))}
        </div>
      )}

      {/* Divider */}
      <div className="h-px bg-line-subtle shrink-0" />

      {/* Content */}
      <div className="flex-1 overflow-y-auto min-h-0">
        {loading ? (
          <div className="flex items-center justify-center h-20">
            <Spinner />
          </div>
        ) : loadError && bookmarks.length === 0 ? (
          <ErrorState message="Couldn't load bookmarks" onRetry={() => load(user?.id)} />
        ) : filtered.length === 0 ? (
          <EmptyState
            className="px-4"
            icon={
              <svg fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z" />
              </svg>
            }
            title={currentFolder !== 'all' ? 'No bookmarks in this folder' : 'No bookmarks yet'}
            description={currentFolder === 'all' ? 'Click + to save your first link' : undefined}
          />
        ) : view === 'list' ? (
          <div className="py-1">
            {/* Starred section */}
            {favorites.length > 0 && (
              <>
                <p className="px-2.5 pt-1.5 pb-1 text-xs font-bold text-favorite-fg uppercase tracking-widest flex items-center gap-1">
                  <StarIcon filled size="w-3 h-3" /> Starred
                </p>
                {favorites.map((b) => <BookmarkRow key={b.id} {...rowProps(b)} />)}
                {others.length > 0 && <div className="mx-3 my-1 h-px bg-line-subtle" />}
              </>
            )}
            {/* Date-grouped sections */}
            {dateGroups.map(([label, items]) => (
              <div key={label}>
                <DateLabel label={label} />
                {items.map((b) => <BookmarkRow key={b.id} {...rowProps(b)} />)}
              </div>
            ))}
          </div>
        ) : (
          // Card view
          <div className="p-2 space-y-2">
            {favorites.length > 0 && (
              <div>
                <p className="pb-1 pt-0.5 text-xs font-bold text-favorite-fg uppercase tracking-widest flex items-center gap-1 px-1">
                  <StarIcon filled size="w-3 h-3" /> Starred
                </p>
                <div className="grid grid-cols-2 gap-2">
                  {favorites.map((b) => <BookmarkCard key={b.id} {...rowProps(b)} />)}
                </div>
                {others.length > 0 && <div className="h-px bg-line-subtle mt-2" />}
              </div>
            )}
            {dateGroups.map(([label, items]) => (
              <div key={label}>
                <DateLabel label={label} />
                <div className="grid grid-cols-2 gap-2">
                  {items.map((b) => <BookmarkCard key={b.id} {...rowProps(b)} />)}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
