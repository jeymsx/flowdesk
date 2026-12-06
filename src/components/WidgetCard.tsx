import type { ReactNode } from 'react';

interface WidgetCardProps {
  children?: ReactNode;
}

export default function WidgetCard({ children }: WidgetCardProps) {
  return (
    <div className="h-full flex flex-col bg-surface rounded-xl border border-line overflow-hidden shadow-sm transition-colors">
      {/* Drag handle strip */}
      <div className="drag-handle flex items-center justify-center h-6 shrink-0 cursor-grab active:cursor-grabbing select-none border-b border-line-subtle hover:bg-surface-hover-soft transition-colors rounded-t-xl">
        <div className="flex gap-[3px]" aria-hidden="true">
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <div
              key={i}
              className="w-[3px] h-[3px] rounded-full bg-line-heavy"
            />
          ))}
        </div>
      </div>
      {/* Content */}
      <div className="flex-1 overflow-hidden min-h-0 flex flex-col">
        {children}
      </div>
    </div>
  );
}
