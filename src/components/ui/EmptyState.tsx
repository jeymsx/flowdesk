import type { ReactNode } from 'react';

interface EmptyStateAction {
  label: ReactNode;
  onClick: () => void;
}

interface EmptyStateProps {
  icon?: ReactNode;
  title?: ReactNode;
  description?: ReactNode;
  action?: EmptyStateAction | ReactNode;
  className?: string;
}

function isAction(action: EmptyStateAction | ReactNode): action is EmptyStateAction {
  return typeof action === 'object' && action !== null && 'label' in action && Boolean(action.label);
}

/**
 * Empty list / panel placeholder, reproducing the widget pattern
 * (Notes, Milestones):
 *   wrapper: flex flex-col items-center justify-center h-full text-center py-6
 *   icon:    w-8 h-8 text-fg-faint mb-2
 *   title:   text-xs text-fg-subtle
 *   hint:    text-xs text-fg-faint mt-0.5
 *   action:  mt-2 text-xs text-accent-fg hover:underline underline-offset-2 font-medium
 *
 * icon: an <svg> (sized w-8 h-8 automatically) or an emoji string. Always
 * decorative (aria-hidden).
 * action: { label, onClick } renders a text button; or pass any node.
 */
export default function EmptyState({ icon, title, description, action, className = '' }: EmptyStateProps) {
  return (
    <div className={`flex flex-col items-center justify-center h-full text-center py-6 ${className}`}>
      {icon && (
        <span aria-hidden="true" className="mb-2 flex text-fg-faint text-2xl leading-none [&>svg]:w-8 [&>svg]:h-8">
          {icon}
        </span>
      )}
      {title && <p className="text-xs text-fg-subtle">{title}</p>}
      {description && <p className="text-xs text-fg-faint mt-0.5">{description}</p>}
      {action && (isAction(action) ? (
        <button
          type="button"
          onClick={action.onClick}
          className="mt-2 text-xs text-accent-fg hover:underline underline-offset-2 font-medium rounded transition-colors duration-150 ease-out active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-500"
        >
          {action.label}
        </button>
      ) : (
        <div className="mt-2">{action}</div>
      ))}
    </div>
  );
}
