import { useId, useRef, useState, type FormEvent } from 'react';
import { useAuthStore } from '../store/authStore';
import { submitFeedback } from '../services/feedback';
import { Modal, ModalHeader, Button, Textarea } from './ui';
import type { FeedbackType } from '../types/domain';

interface FeedbackTypeOption {
  id: FeedbackType;
  emoji: string;
  label: string;
}

const TYPES: FeedbackTypeOption[] = [
  { id: 'bug', emoji: '🐛', label: 'Bug Report' },
  { id: 'suggestion', emoji: '💡', label: 'Suggestion' },
];

interface FeedbackModalProps {
  onClose: () => void;
}

export default function FeedbackModal({ onClose }: FeedbackModalProps) {
  const user = useAuthStore((s) => s.user);
  const [type, setType] = useState<FeedbackType>('bug');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const titleId = useId();
  const messageRef = useRef<HTMLTextAreaElement>(null);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!message.trim()) return;
    setLoading(true);
    setError(null);
    try {
      await submitFeedback(user?.id || null, type, message.trim());
      setSent(true);
    } catch {
      setError('Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal onClose={onClose} labelledBy={titleId} initialFocusRef={messageRef} className="max-w-md">
      <div className="h-1 w-full bg-gradient-to-r from-accent-400 to-accent-600" aria-hidden="true" />
      <div className="p-6">
        <ModalHeader
          titleId={titleId}
          title="Send Feedback"
          description="Report a bug or suggest an improvement"
          onClose={onClose}
        />

        {sent ? (
          <div className="text-center py-6" role="status">
            <div className="w-12 h-12 rounded-full bg-accent-500/10 flex items-center justify-center mx-auto mb-3" aria-hidden="true">
              <svg className="w-6 h-6 text-accent-fg" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <p className="text-sm font-semibold text-fg">Thanks for your feedback!</p>
            <p className="text-xs text-fg-subtle mt-1">We&apos;ll look into it soon.</p>
            <button
              type="button"
              onClick={onClose}
              className="mt-4 px-5 py-2 bg-accent-500 hover:bg-accent-600 text-on-accent text-sm font-medium rounded-xl transition-[background-color,transform] duration-150 ease-out active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-500 focus-visible:ring-offset-2 focus-visible:ring-offset-surface"
            >
              Done
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="flex gap-2" role="group" aria-label="Feedback type">
              {TYPES.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  aria-pressed={type === t.id}
                  onClick={() => setType(t.id)}
                  className={`flex-1 py-2 rounded-xl text-sm font-medium border transition-[background-color,border-color,color,transform] duration-150 ease-out active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-500 ${
                    type === t.id
                      ? 'bg-accent-500/15 text-accent-fg border-accent-500/30'
                      : 'bg-surface-muted text-fg-muted border-transparent hover:border-line-heavy'
                  }`}
                >
                  <span aria-hidden="true">{t.emoji}</span> {t.label}
                </button>
              ))}
            </div>

            <Textarea
              ref={messageRef}
              label={type === 'bug' ? 'Describe the bug' : 'Describe your suggestion'}
              hideLabel
              size="lg"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder={type === 'bug' ? 'Describe the bug you encountered…' : 'Share your idea or suggestion…'}
              rows={5}
              className="focus:border-transparent"
            />

            {error && (
              <p role="alert" className="text-xs text-danger">{error}</p>
            )}

            <div className="flex items-center justify-between gap-3">
              <p className="text-xs text-fg-subtle">Submitted directly to the developer</p>
              <Button type="submit" disabled={loading || !message.trim()}>
                {loading ? 'Sending…' : 'Send'}
              </Button>
            </div>
          </form>
        )}
      </div>
    </Modal>
  );
}
