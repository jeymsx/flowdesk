import { Button, Input, Textarea } from '../../components/ui';
import BookmarkPopover from './BookmarkPopover';
import type { AddBookmarkState } from './useAddBookmark';

interface AddBookmarkPopoverProps {
  add: AddBookmarkState;
  folders: string[];
}

export default function AddBookmarkPopover({ add, folders }: AddBookmarkPopoverProps) {
  const {
    addUrl, setAddUrl,
    addTitle, setAddTitle,
    addAnnotation, setAddAnnotation,
    addFolder, setAddFolder,
    addSaving,
    addError, setAddError,
    addPanelRef, addUrlRef,
    addPopPos,
    closeAdd,
    handleAdd,
  } = add;

  return (
    <BookmarkPopover panelRef={addPanelRef} titleId="bm-add-title" title="New Bookmark" style={addPopPos} onClose={closeAdd}>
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
    </BookmarkPopover>
  );
}
