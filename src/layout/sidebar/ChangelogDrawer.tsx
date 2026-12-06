import { useId, type RefObject } from 'react';
import { createPortal } from 'react-dom';
import { RELEASES, COLOR_MAP, DOT_MAP } from '../../data/changelog';
import { IconButton, CloseIcon } from '../../components/ui';

interface ChangelogDrawerProps {
  panelRef: RefObject<HTMLDivElement>;
  onClose: () => void;
}

// Changelog right-side drawer (portal).
export default function ChangelogDrawer({ panelRef, onClose }: ChangelogDrawerProps) {
  const titleId = useId();

  return createPortal(
    <div className="fixed inset-0 z-popover flex justify-end" onClick={onClose}>
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        className="relative h-full w-full max-w-md bg-surface shadow-2xl border-l border-line flex flex-col focus:outline-none"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="h-1 w-full bg-gradient-to-r from-accent-400 to-accent-600 shrink-0" aria-hidden="true" />
        <div className="flex items-center justify-between px-5 py-4 border-b border-line-subtle shrink-0">
          <div>
            <h2 id={titleId} className="text-sm font-bold text-fg">Changelog</h2>
            <p className="text-xs text-fg-subtle mt-0.5">Every update shipped to FlowDesk</p>
          </div>
          <IconButton label="Close" onClick={onClose}>
            <CloseIcon />
          </IconButton>
        </div>
        <div className="flex-1 overflow-y-auto px-5 py-5">
          <div className="relative">
            <div className="absolute left-[6px] top-2 bottom-0 w-px bg-line" aria-hidden="true" />
            <div className="space-y-0">
              {RELEASES.map((release, idx) => (
                <div key={release.version} className={`relative pl-7 pb-8 ${idx > 0 ? 'pt-8 mt-0 border-t border-line-subtle' : ''}`}>
                  <div aria-hidden="true" className={`absolute left-0 w-3 h-3 rounded-full bg-accent-500 ring-4 ring-surface ${idx > 0 ? 'top-[33px]' : 'top-1'}`} />
                  <div className="flex flex-wrap items-baseline gap-2 mb-0.5">
                    <span className="text-sm font-bold text-fg">v{release.version}</span>
                    <span className="px-1.5 py-0.5 rounded-full text-xs font-semibold bg-accent-500/10 text-accent-fg border border-accent-500/20">{release.label}</span>
                  </div>
                  <p className="text-xs text-fg-subtle mb-2">{release.date}</p>
                  <p className="text-xs text-fg-muted mb-4 leading-relaxed">{release.description}</p>
                  <div className="space-y-4">
                    {release.sections.map((section) => (
                      <div key={section.title}>
                        <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-xs font-semibold border mb-2 ${COLOR_MAP[section.color]}`}>
                          <span aria-hidden="true" className={`w-1.5 h-1.5 rounded-full shrink-0 ${DOT_MAP[section.color]}`} />
                          {section.title}
                        </span>
                        <ul className="space-y-1.5 pl-0.5">
                          {section.items.map((item, i) => (
                            <li key={i} className="flex items-start gap-2 text-xs text-fg-body">
                              <svg className="w-3 h-3 mt-0.5 shrink-0 text-accent-fg" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5} aria-hidden="true">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                              </svg>
                              {item}
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}
