import { useEffect, useId, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link } from 'react-router-dom';
import { LATEST_RELEASE, COLOR_MAP, DOT_MAP } from '../data/changelog';

export default function WhatsNewModal({ onClose }) {
  const onCloseRef = useRef(onClose);
  const panelRef = useRef(null);
  const titleId = useId();
  const [step, setStep] = useState(0);
  const sections = LATEST_RELEASE.sections;
  const activeSection = sections[step];
  const isFirst = step === 0;
  const isLast = step === sections.length - 1;

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  // Move focus into the dialog on open, and back to the opener on close.
  useEffect(() => {
    const opener = document.activeElement;
    panelRef.current?.focus({ preventScroll: true });
    return () => {
      if (opener instanceof HTMLElement && document.contains(opener)) opener.focus({ preventScroll: true });
    };
  }, []);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') onCloseRef.current();
      if (e.key === 'ArrowRight') setStep((current) => Math.min(current + 1, sections.length - 1));
      if (e.key === 'ArrowLeft') setStep((current) => Math.max(current - 1, 0));
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [sections.length]);

  return createPortal(
    <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4" onClick={onClose}>
      <div className="absolute inset-0 bg-scrim/45 backdrop-blur-sm" aria-hidden="true" />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        className="relative w-full max-w-md rounded-[28px] border border-line bg-surface shadow-2xl overflow-hidden focus:outline-none"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="h-1.5 bg-gradient-to-r from-accent-500 via-teal-500 to-blue-500" aria-hidden="true" />

        <div className="px-5 pt-5 pb-4">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-accent-500">What&apos;s New</p>
              <h2 id={titleId} className="mt-1 text-lg font-bold text-fg">
                FlowDesk {LATEST_RELEASE.version}
              </h2>
              <p className="mt-1 text-xs text-fg-muted">{LATEST_RELEASE.label}</p>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-xl text-fg-icon hover:text-fg-icon-hover hover:bg-surface-subtle shrink-0 transition-[background-color,color,transform] duration-150 ease-out enabled:active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-500"
              title="Close updates"
              aria-label="Close updates"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          <p className="mt-3 text-sm leading-relaxed text-gray-600 dark:text-gray-400">
            {LATEST_RELEASE.description}
          </p>

          <div className="mt-4 flex flex-wrap gap-2">
            {sections.map((section, index) => (
              <button
                key={section.title}
                type="button"
                aria-pressed={index === step}
                onClick={() => setStep(index)}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border transition-[background-color,border-color,color] duration-150 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-500 ${
                  index === step
                    ? COLOR_MAP[section.color]
                    : 'border-line-strong text-fg-muted hover:bg-surface-subtle'
                }`}
              >
                <span aria-hidden="true" className={`w-1.5 h-1.5 rounded-full shrink-0 ${index === step ? DOT_MAP[section.color] : 'bg-line-heavy'}`} />
                {section.title}
              </button>
            ))}
          </div>
        </div>

        <div className="px-5 pb-5">
          <div className="rounded-3xl border border-line bg-gray-50/80 dark:bg-gray-950/60 p-4 min-h-[280px] flex flex-col">
            <div className="flex items-center justify-between gap-3 mb-3">
              <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold border ${COLOR_MAP[activeSection.color]}`}>
                <span aria-hidden="true" className={`w-1.5 h-1.5 rounded-full shrink-0 ${DOT_MAP[activeSection.color]}`} />
                {activeSection.title}
              </span>
              <span className="text-[11px] font-medium text-fg-subtle tabular-nums shrink-0">
                {step + 1} / {sections.length}
              </span>
            </div>

            <ul className="space-y-2.5 flex-1">
              {activeSection.items.map((item, index) => (
                <li key={index} className="flex items-start gap-2.5 text-sm leading-relaxed text-gray-600 dark:text-gray-400">
                  <svg className="w-3.5 h-3.5 mt-0.5 shrink-0 text-accent-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5} aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                  </svg>
                  {item}
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-4 flex items-center justify-between gap-3">
            <Link
              to="/changelog"
              onClick={onClose}
              className="text-xs font-medium text-fg-muted hover:text-accent-500 rounded transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-500"
            >
              Full changelog
            </Link>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setStep((current) => Math.max(current - 1, 0))}
                disabled={isFirst}
                className="px-3 py-2 rounded-xl text-sm font-medium border border-line-strong text-gray-600 dark:text-gray-300 hover:bg-surface-subtle disabled:opacity-40 disabled:hover:bg-transparent transition-[background-color,color,transform] duration-150 ease-out enabled:active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-500"
              >
                Back
              </button>
              {isLast ? (
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 rounded-xl bg-accent-500 hover:bg-accent-600 text-white text-sm font-semibold transition-[background-color,color,transform] duration-150 ease-out enabled:active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-500"
                >
                  Done
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setStep((current) => Math.min(current + 1, sections.length - 1))}
                  className="px-4 py-2 rounded-xl bg-gray-900 hover:bg-gray-800 dark:bg-white dark:text-gray-900 dark:hover:bg-gray-100 text-white text-sm font-semibold transition-[background-color,color,transform] duration-150 ease-out enabled:active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-500"
                >
                  Next
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}
