import { useId, type ReactNode } from 'react';
import { Modal, Button } from './ui';

export interface ConfirmModalProps {
  title: ReactNode;
  message?: ReactNode;
  confirmLabel?: ReactNode;
  onConfirm: () => void;
  onCancel: () => void;
}

export default function ConfirmModal({ title, message, confirmLabel = 'Delete', onConfirm, onCancel }: ConfirmModalProps) {
  const titleId = useId();
  const messageId = useId();

  return (
    <Modal
      onClose={onCancel}
      labelledBy={titleId}
      describedBy={message ? messageId : undefined}
      zIndex="z-dialog"
      overlayClassName="bg-scrim/40 backdrop-blur-sm"
      className="max-w-xs p-6"
    >
      <div className="flex items-start gap-3 mb-4">
        <div className="w-9 h-9 rounded-xl bg-danger-soft flex items-center justify-center shrink-0" aria-hidden="true">
          <svg className="w-5 h-5 text-danger" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" />
          </svg>
        </div>
        <div className="min-w-0">
          <h3 id={titleId} className="text-sm font-bold text-fg">{title}</h3>
          {message && <p id={messageId} className="text-xs text-fg-muted mt-0.5 leading-relaxed break-words">{message}</p>}
        </div>
      </div>
      <div className="flex gap-2">
        <Button variant="secondary" size="md" className="flex-1" onClick={onCancel}>
          Cancel
        </Button>
        <Button variant="danger" size="md" className="flex-1" onClick={onConfirm}>
          {confirmLabel}
        </Button>
      </div>
    </Modal>
  );
}
