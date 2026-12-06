import { useState, useMemo, type ComponentType } from 'react';
import { Responsive, WidthProvider, type Layout, type Layouts } from 'react-grid-layout';
import { useShallow } from 'zustand/react/shallow';
import { useWidgetStore } from '../store/widgetStore';
import { useUIStore } from '../store/uiStore';
import { useMediaQuery } from '../hooks/useMediaQuery';
import WidgetCard from './WidgetCard';
import DemoSignupPrompt from './DemoSignupPrompt';
import CalendarWidget from '../features/calendar/CalendarWidget';
import NotesWidget from '../features/notes/NotesWidget';
import FocusWidget from '../features/focus/FocusWidget';
import MusicWidget from '../features/music/MusicWidget';
import TasksWidget from '../features/tasks/TasksWidget';
import ClockWidget from '../features/clock/ClockWidget';
import StreakWidget from '../features/streak/StreakWidget';
import MilestonesWidget from '../features/milestones/MilestonesWidget';
import BookmarksWidget from '../features/bookmarks/BookmarksWidget';
import ErrorBoundary from './ErrorBoundary';
import { SkeletonBlock } from './Skeleton';
import 'react-grid-layout/css/styles.css';
import 'react-resizable/css/styles.css';
import { BELOW_MD } from './ui/breakpoints';
import type { WidgetType } from '../types/domain';

const ResponsiveGridLayout = WidthProvider(Responsive);

const DEMO_FREE_IDS = new Set(['music-1', 'focus-1', 'clock-1']);

const WIDGET_COMPONENTS: Record<WidgetType, ComponentType> = {
  calendar: CalendarWidget,
  notes: NotesWidget,
  focus: FocusWidget,
  music: MusicWidget,
  tasks: TasksWidget,
  clock: ClockWidget,
  streak: StreakWidget,
  milestones: MilestonesWidget,
  bookmarks: BookmarksWidget,
};

const ROW_HEIGHT = 56;

// Placeholder shaped like the default layout (same row height and gaps as the
// grid below), so widgets don't jump when the saved layout arrives.
interface DashboardSkeletonProps {
  items: Layout[];
  isMobile: boolean;
}

function DashboardSkeleton({ items, isMobile }: DashboardSkeletonProps) {
  if (!items.length) {
    return (
      <div className="p-4 grid grid-cols-12 gap-4" aria-busy="true" aria-label="Loading dashboard">
        <SkeletonBlock className="col-span-6 h-96 rounded-xl" />
        <SkeletonBlock className="col-span-3 h-64 rounded-xl" />
        <SkeletonBlock className="col-span-3 h-64 rounded-xl" />
      </div>
    );
  }
  if (isMobile) {
    return (
      <div className="p-2" aria-busy="true" aria-label="Loading dashboard">
        <div className="px-2 py-4 space-y-4">
          {[...items].sort((a, b) => a.y - b.y || a.x - b.x).map((it) => (
            <div key={it.i} style={{ height: it.h * ROW_HEIGHT + (it.h - 1) * 16 }}>
              <SkeletonBlock className="h-full rounded-xl" />
            </div>
          ))}
        </div>
      </div>
    );
  }
  return (
    <div className="p-2" aria-busy="true" aria-label="Loading dashboard">
      <div className="grid grid-cols-12 gap-3 p-3" style={{ gridAutoRows: `${ROW_HEIGHT}px` }}>
        {items.map((it) => (
          <div
            key={it.i}
            style={{
              gridColumn: `${it.x + 1} / span ${it.w}`,
              gridRow: `${it.y + 1} / span ${it.h}`,
            }}
          >
            <SkeletonBlock className="h-full rounded-xl" />
          </div>
        ))}
      </div>
    </div>
  );
}

export default function Dashboard() {
  const isDemo = useUIStore((s) => s.isDemo);
  const [showDemoPrompt, setShowDemoPrompt] = useState(false);
  const { layouts, initialized, onLayoutChange, onDragResizeStop, allWidgets, visibleWidgetIds } = useWidgetStore(
    useShallow((s) => ({
      layouts: s.layouts,
      initialized: s.initialized,
      onLayoutChange: s.onLayoutChange,
      onDragResizeStop: s.onDragResizeStop,
      allWidgets: s.allWidgets,
      visibleWidgetIds: s.visibleWidgetIds,
    }))
  );
  const layoutLocked = useUIStore((s) => s.layoutLocked);
  const isMobile = useMediaQuery(BELOW_MD);

  const visibleWidgets = useMemo(
    () => allWidgets.filter((w) => visibleWidgetIds.includes(w.id)),
    [allWidgets, visibleWidgetIds]
  );

  const filteredLayouts = useMemo(() => {
    const visibleIds = new Set(visibleWidgets.map((w) => w.id));
    const result: Layouts = {};
    for (const [bp, items] of Object.entries(layouts)) {
      result[bp] = items.filter((item) => visibleIds.has(item.i));
    }
    return result;
  }, [visibleWidgets, layouts]);

  if (!initialized) {
    const items = filteredLayouts.lg || [];
    return <DashboardSkeleton items={items} isMobile={isMobile} />;
  }

  if (visibleWidgets.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-64 text-center px-4">
        <div className="w-12 h-12 rounded-full bg-surface-subtle flex items-center justify-center mb-3" aria-hidden="true">
          <svg className="w-6 h-6 text-fg-icon" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.964-7.178z" />
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
          </svg>
        </div>
        <p className="text-fg-muted text-sm font-medium">No widgets visible</p>
        <p className="text-fg-subtle text-xs mt-1">
          {isMobile ? 'Turn widgets on from the Widgets tab' : 'Toggle widgets on from the sidebar'}
        </p>
      </div>
    );
  }

  return (
    <>
      <div className="p-2">
        <ResponsiveGridLayout
          layouts={filteredLayouts}
          breakpoints={{ lg: 1200, md: 996, sm: 768, xs: 0 }}
          cols={{ lg: 12, md: 10, sm: 6, xs: 4 }}
          rowHeight={ROW_HEIGHT}
          onLayoutChange={onLayoutChange}
          onDragStop={onDragResizeStop}
          onResizeStop={onDragResizeStop}
          draggableHandle=".drag-handle"
          isDraggable={!layoutLocked && !isDemo}
          isResizable={!layoutLocked && !isDemo}
          compactType="vertical"
          margin={isMobile ? [8, 16] : [12, 12]}
        >
          {visibleWidgets.map((widget) => {
            const Component = WIDGET_COMPONENTS[widget.type];
            if (!Component) return null;
            const locked = isDemo && !DEMO_FREE_IDS.has(widget.id);
            return (
              <div key={widget.id} className="relative">
                <WidgetCard>
                  <ErrorBoundary inline>
                    <Component />
                  </ErrorBoundary>
                </WidgetCard>
                {locked && (
                  <button
                    type="button"
                    className="absolute inset-0 w-full z-raised rounded-xl cursor-pointer flex flex-col items-center justify-center gap-2 bg-overlay/40 dark:bg-overlay/60 backdrop-blur-[1px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-500"
                    onClick={() => setShowDemoPrompt(true)}
                  >
                    <div className="w-9 h-9 rounded-full bg-white/10 border border-white/20 flex items-center justify-center" aria-hidden="true">
                      <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                      </svg>
                    </div>
                    <span className="text-xs font-medium text-white bg-scrim/60 px-2 py-0.5 rounded-full">Sign up to unlock</span>
                  </button>
                )}
              </div>
            );
          })}
        </ResponsiveGridLayout>
      </div>
      {showDemoPrompt && <DemoSignupPrompt onClose={() => setShowDemoPrompt(false)} />}
    </>
  );
}
