import { useRef, type RefObject } from 'react';
import AnchoredPopover from './AnchoredPopover';
import SavedLinksList from './SavedLinksList';
import { FOCUS_RING } from '../../components/ui/focus';
import { Button, Spinner } from '../../components/ui';
import { autoLabel, SPOTIFY_HELPER_TEXT, MAX_LABEL_LENGTH } from './musicUtils';
import type { CustomLinkForm } from './useCustomLinkForm';
import type { SavedMusicLink } from '../../types/domain';

interface CustomLinkPopoverProps {
  anchorRef: RefObject<HTMLButtonElement | null>;
  isYouTube: boolean;
  estimatedHeight: number;
  form: CustomLinkForm;
  atSaveLimit: boolean;
  savedLinks: SavedMusicLink[];
  onPlayLink: (link: SavedMusicLink) => void;
  onRemoveLink: (id: string) => void;
}

/** Popover under the header link button: paste a URL, play or save it, or pick a saved link. */
export default function CustomLinkPopover({
  anchorRef,
  isYouTube,
  estimatedHeight,
  form,
  atSaveLimit,
  savedLinks,
  onPlayLink,
  onRemoveLink,
}: CustomLinkPopoverProps) {
  const {
    customUrl,
    setCustomUrl,
    customLabel,
    setCustomLabel,
    saving,
    parsedInput,
    hasContent,
    isValidInput,
    inputHint,
    closePopover,
    handlePlay,
    handleSaveAndPlay,
  } = form;
  const urlInputRef = useRef<HTMLInputElement>(null);
  const hasSaved = savedLinks.length > 0;

  return (
    <AnchoredPopover
      anchorRef={anchorRef}
      title={isYouTube ? 'Custom YouTube URL' : 'Spotify Link'}
      onClose={closePopover}
      estimatedHeight={estimatedHeight}
      initialFocusRef={urlInputRef}
    >
      <div className="space-y-2">
        <div>
          <input
            ref={urlInputRef}
            type="text"
            value={customUrl}
            onChange={(e) => setCustomUrl(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && isValidInput) handlePlay();
            }}
            aria-label={isYouTube ? 'YouTube URL' : 'Spotify link'}
            aria-invalid={inputHint?.type === 'error' || undefined}
            placeholder={isYouTube ? 'Paste a YouTube video or playlist URL…' : 'Paste a Spotify track, album, playlist, or episode link…'}
            className={`w-full px-3 py-2 bg-surface-muted border rounded-xl text-sm text-fg placeholder-fg-placeholder focus:outline-none focus:ring-2 transition-colors ${
              inputHint?.type === 'error'
                ? 'border-danger-subtle focus:ring-danger-subtle/20'
                : inputHint?.type === 'ok'
                  ? 'border-accent-400 focus:ring-accent-500/20'
                  : 'border-line-strong focus:ring-accent-500/20'
            }`}
          />
          {inputHint && (
            <p aria-live="polite" className={`text-xs mt-1 font-medium ${inputHint.type === 'error' ? 'text-danger' : 'text-accent-fg'}`}>
              {inputHint.text}
            </p>
          )}
          {!isYouTube && (
            <p className="text-xs mt-1 text-fg-subtle">
              {SPOTIFY_HELPER_TEXT}
            </p>
          )}
        </div>

        {isValidInput && (
          <input
            type="text"
            value={customLabel}
            onChange={(e) => setCustomLabel(e.target.value)}
            aria-label="Label (optional)"
            maxLength={MAX_LABEL_LENGTH}
            placeholder={`Label (optional) — e.g. "${autoLabel(parsedInput)}"`}
            className="w-full px-3 py-2 bg-surface-muted border border-line-strong rounded-xl text-sm text-fg placeholder-fg-placeholder focus:outline-none focus:ring-2 focus:ring-accent-500/20 transition-colors"
          />
        )}

        <div className="flex gap-2">
          <Button size="md" onClick={handlePlay} disabled={!hasContent} className="flex-1">
            Play
          </Button>
          <button
            type="button"
            onClick={handleSaveAndPlay}
            disabled={!hasContent || saving || atSaveLimit}
            aria-busy={saving || undefined}
            title={atSaveLimit ? 'Max 5 saved links for this provider' : 'Save this link and play'}
            className={`px-3 py-2 text-sm font-medium bg-surface-subtle hover:bg-surface-strong disabled:opacity-50 text-fg-secondary rounded-xl transition-[background-color,transform] duration-150 ease-out enabled:active:scale-[0.97] ${FOCUS_RING} flex items-center gap-1.5`}
          >
            {saving ? (
              <Spinner size="xs" tone="current" label="Saving" />
            ) : (
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z" />
              </svg>
            )}
            {atSaveLimit ? '5/5' : 'Save'}
          </button>
        </div>
      </div>

      {hasSaved && (
        <SavedLinksList links={savedLinks} isYouTube={isYouTube} onPlay={onPlayLink} onRemove={onRemoveLink} />
      )}
    </AnchoredPopover>
  );
}
