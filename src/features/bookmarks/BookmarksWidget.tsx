import { useState, useEffect } from 'react';
import { useBookmarksStore } from '../../store/bookmarksStore';
import { useAuthStore } from '../../store/authStore';
import { useUIStore } from '../../store/uiStore';
import ConfirmModal from '../../components/ConfirmModal';
import { ErrorState, EmptyState, Spinner } from '../../components/ui';
import { useDialog } from '../../hooks/useDialog';
import { groupByDate, type BookmarkItemProps, type BookmarksView } from './bookmarkUtils';
import { useAddBookmark } from './useAddBookmark';
import { useEditBookmark } from './useEditBookmark';
import BookmarksHeader from './BookmarksHeader';
import AddBookmarkPopover from './AddBookmarkPopover';
import EditBookmarkPopover from './EditBookmarkPopover';
import FolderTabs from './FolderTabs';
import BookmarkListView from './BookmarkListView';
import BookmarkCardView from './BookmarkCardView';
import type { Bookmark } from '../../types/domain';

export default function BookmarksWidget() {
  const user = useAuthStore((s) => s.user);
  const { bookmarks, loading, loadError, load, addBookmark, updateBookmark, deleteBookmark, toggleFavorite } = useBookmarksStore();

  const [view, setView] = useState<BookmarksView>('list');
  const [activeFolder, setActiveFolder] = useState('all');

  // Delete confirm
  const [confirmId, setConfirmId] = useState<string | null>(null);

  useEffect(() => { if (user) load(user.id); }, [user, load]);

  // Add / edit popovers (each tracks its anchor on scroll/resize). Called after
  // the load effect so effect order is unchanged.
  const add = useAddBookmark({ user, addBookmark });
  const { showAdd, setShowAdd, addBtnRef, addPanelRef, addUrlRef, closeAdd } = add;
  const edit = useEditBookmark({ updateBookmark, setShowAdd });
  const { editId, setEditId, editPanelRef, editUrlRef, startEdit } = edit;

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

  // Both popovers sit over a click-away backdrop, so they trap focus like a modal.
  useDialog(addPanelRef, { open: showAdd, onClose: closeAdd, initialFocusRef: addUrlRef });
  useDialog(editPanelRef, { open: !!editId, onClose: () => setEditId(null), initialFocusRef: editUrlRef });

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
      <BookmarksHeader view={view} onViewChange={setView} addBtnRef={addBtnRef} showAdd={showAdd} setShowAdd={setShowAdd} />

      {/* Add popover */}
      {showAdd && <AddBookmarkPopover add={add} folders={folders} />}

      {/* Edit popover */}
      {editId && <EditBookmarkPopover edit={edit} folders={folders} />}

      {/* Folder tabs */}
      {folders.length > 0 && (
        <FolderTabs folders={folders} currentFolder={currentFolder} onFolderChange={setActiveFolder} />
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
          <BookmarkListView favorites={favorites} hasOthers={others.length > 0} dateGroups={dateGroups} itemProps={rowProps} />
        ) : (
          // Card view
          <BookmarkCardView favorites={favorites} hasOthers={others.length > 0} dateGroups={dateGroups} itemProps={rowProps} />
        )}
      </div>
    </div>
  );
}
