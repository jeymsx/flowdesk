import { useState } from 'react';
import { useShallow } from 'zustand/react/shallow';
import { useUIStore } from '../store/uiStore';
import { useWidgetStore } from '../store/widgetStore';
import BottomSheet from './BottomSheet';
import ConfirmModal from '../components/ConfirmModal';
import { WIDGET_ICONS } from './widgetIcons';

export default function MobileWidgetsSheet() {
  const { showMobileWidgets, setShowMobileWidgets, focusRunning } = useUIStore(
    useShallow((s) => ({
      showMobileWidgets: s.showMobileWidgets,
      setShowMobileWidgets: s.setShowMobileWidgets,
      focusRunning: s.focusRunning,
    }))
  );
  const { allWidgets, visibleWidgetIds, toggleWidget, resetLayout } = useWidgetStore(
    useShallow((s) => ({
      allWidgets: s.allWidgets,
      visibleWidgetIds: s.visibleWidgetIds,
      toggleWidget: s.toggleWidget,
      resetLayout: s.resetLayout,
    }))
  );
  const [warnFocusHide, setWarnFocusHide] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);

  return (
    <>
      <BottomSheet
        open={showMobileWidgets}
        onClose={() => setShowMobileWidgets(false)}
        title="Widgets"
      >
        <div className="px-4 py-3 space-y-1">
          {allWidgets.map((widget) => {
            const visible = visibleWidgetIds.includes(widget.id);
            return (
              <button
                key={widget.id}
                type="button"
                role="switch"
                aria-checked={visible}
                onClick={() => {
                  if (widget.id === 'focus-1' && visible && focusRunning) {
                    setWarnFocusHide(true);
                    return;
                  }
                  toggleWidget(widget.id);
                }}
                className={`w-full flex items-center gap-4 px-4 py-3.5 rounded-2xl transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-accent-500 ${
                  visible
                    ? 'bg-accent-500/8 text-fg'
                    : 'text-fg-subtle hover:bg-surface-muted'
                }`}
              >
                <svg
                  className={`w-5 h-5 shrink-0 ${visible ? 'text-accent-500' : ''}`}
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2}
                  aria-hidden="true"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" d={WIDGET_ICONS[widget.type] || ''} />
                </svg>
                <span className="flex-1 min-w-0 truncate text-left text-sm font-medium">{widget.label}</span>
                {/* Toggle indicator */}
                <div aria-hidden="true" className={`w-11 h-6 shrink-0 rounded-full transition-colors ${visible ? 'bg-accent-500' : 'bg-surface-strong'}`}>
                  <div className={`w-5 h-5 bg-white rounded-full m-0.5 shadow-sm transition-transform ${visible ? 'translate-x-5' : 'translate-x-0'}`} />
                </div>
              </button>
            );
          })}

          {/* Reset layout */}
          <div className="pt-3 border-t border-line-subtle mt-2">
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="w-full flex items-center gap-4 px-4 py-3.5 rounded-2xl text-fg-muted hover:bg-surface-muted transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-accent-500"
            >
              <svg className="w-5 h-5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
              </svg>
              <span className="text-sm font-medium">Reset Layout</span>
            </button>
          </div>

          {/* Safe area bottom padding */}
          <div style={{ height: 'env(safe-area-inset-bottom)' }} />
        </div>
      </BottomSheet>

      {warnFocusHide && (
        <ConfirmModal
          title="Focus timer is running"
          message="Hiding the widget will stop your active timer session. Are you sure?"
          confirmLabel="Hide anyway"
          onConfirm={() => { toggleWidget('focus-1'); setWarnFocusHide(false); }}
          onCancel={() => setWarnFocusHide(false)}
        />
      )}

      {confirmReset && (
        <ConfirmModal
          title="Reset layout?"
          confirmLabel="Reset"
          onConfirm={() => { resetLayout(); setConfirmReset(false); }}
          onCancel={() => setConfirmReset(false)}
        />
      )}
    </>
  );
}
