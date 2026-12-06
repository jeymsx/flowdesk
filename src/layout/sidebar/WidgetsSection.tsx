import { useId, useState } from 'react';
import type { WidgetDef } from '../../types/domain';
import { WIDGET_ICONS } from '../widgetIcons';
import { SECTION_TOGGLE_CLS, chevronCls } from './constants';
import { FOCUS_RING } from '../../components/ui/focus';
import { Collapsible, Icon } from './SidebarPrimitives';

interface WidgetsSectionProps {
  sidebarOpen: boolean;
  isDemo: boolean;
  focusRunning: boolean;
  allWidgets: WidgetDef[];
  visibleWidgetIds: string[];
  toggleWidget: (id: string) => void;
  onDemoLocked: () => void;
  onWarnFocusHide: () => void;
}

// Collapsible list of widget visibility toggles.
export default function WidgetsSection({ sidebarOpen, isDemo, focusRunning, allWidgets, visibleWidgetIds, toggleWidget, onDemoLocked, onWarnFocusHide }: WidgetsSectionProps) {
  const [widgetsOpen, setWidgetsOpen] = useState(true);
  const listId = useId();

  return (
    <div>
      <button
        type="button"
        onClick={() => setWidgetsOpen(!widgetsOpen)}
        title={!sidebarOpen ? 'Widgets' : undefined}
        aria-label={!sidebarOpen ? 'Widgets' : undefined}
        aria-expanded={sidebarOpen && widgetsOpen}
        aria-controls={listId}
        className={SECTION_TOGGLE_CLS}
      >
        {sidebarOpen ? (
          <svg className={chevronCls(widgetsOpen)} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5} aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
          </svg>
        ) : (
          <svg className="w-4 h-4 text-fg-icon shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" d="M4 5a1 1 0 011-1h4a1 1 0 011 1v4a1 1 0 01-1 1H5a1 1 0 01-1-1V5zM14 5a1 1 0 011-1h4a1 1 0 011 1v4a1 1 0 01-1 1h-4a1 1 0 01-1-1V5zM4 15a1 1 0 011-1h4a1 1 0 011 1v4a1 1 0 01-1 1H5a1 1 0 01-1-1v-4zM14 15a1 1 0 011-1h4a1 1 0 011 1v4a1 1 0 01-1 1h-4a1 1 0 01-1-1v-4z" />
          </svg>
        )}
        {sidebarOpen && <span className="text-xs font-semibold uppercase tracking-wider text-fg-subtle">Widgets</span>}
      </button>

      <Collapsible id={listId} open={sidebarOpen && widgetsOpen}>
        <div className="pt-0.5 space-y-0.5">
          {allWidgets.map((widget) => {
            const visible = visibleWidgetIds.includes(widget.id);
            const demoLocked = isDemo && widget.id !== 'music-1' && widget.id !== 'focus-1' && widget.id !== 'clock-1';
            return (
              <button
                key={widget.id}
                type="button"
                role={demoLocked ? undefined : 'switch'}
                aria-checked={demoLocked ? undefined : visible}
                aria-label={demoLocked ? `${widget.label} (sign up to unlock)` : widget.label}
                onClick={() => {
                  if (demoLocked) { onDemoLocked(); return; }
                  if (widget.id === 'focus-1' && visible && focusRunning) { onWarnFocusHide(); return; }
                  toggleWidget(widget.id);
                }}
                title={!sidebarOpen ? (demoLocked ? `${widget.label} (sign up to unlock)` : `${widget.label} (${visible ? 'visible' : 'hidden'})`) : undefined}
                className={`group w-full flex items-center gap-2 px-2.5 py-1 rounded-md transition-colors text-xs font-medium hover:bg-surface-muted ${FOCUS_RING} ${
                  demoLocked ? 'text-fg-subtle opacity-60'
                    : visible ? 'text-fg-label hover:text-fg dark:hover:text-fg-label'
                    : 'text-fg-subtle hover:text-fg-secondary'
                }`}
              >
                <span className="shrink-0 group-hover:text-accent-fg transition-colors">
                  <Icon d={WIDGET_ICONS[widget.type] || ''} size={4} />
                </span>
                {sidebarOpen && (
                  <>
                    <span className="flex-1 min-w-0 truncate text-left">{widget.label}</span>
                    {demoLocked ? (
                      <svg className="w-3 h-3 shrink-0 opacity-60" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                      </svg>
                    ) : (
                      <svg className="w-3.5 h-3.5 shrink-0 opacity-60" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
                        {visible ? (
                          <>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                            <path strokeLinecap="round" strokeLinejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                          </>
                        ) : (
                          <path strokeLinecap="round" strokeLinejoin="round" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.878 9.878L3 3m6.878 6.878L21 21" />
                        )}
                      </svg>
                    )}
                  </>
                )}
              </button>
            );
          })}
        </div>
      </Collapsible>
    </div>
  );
}
