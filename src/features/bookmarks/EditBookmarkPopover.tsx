import { Button, Input, Textarea } from '../../components/ui';
import BookmarkPopover from './BookmarkPopover';
import type { EditBookmarkState } from './useEditBookmark';

interface EditBookmarkPopoverProps {
  edit: EditBookmarkState;
  folders: string[];
}

export default function EditBookmarkPopover({ edit, folders }: EditBookmarkPopoverProps) {
  const {
    setEditId,
    editForm,
    editSaving,
    editError, setEditError,
    editPanelRef, editUrlRef,
    editPopPos,
    handleEditChange,
    handleSaveEdit,
  } = edit;

  return (
    <BookmarkPopover panelRef={editPanelRef} titleId="bm-edit-title" title="Edit Bookmark" style={editPopPos} onClose={() => setEditId(null)}>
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
    </BookmarkPopover>
  );
}
