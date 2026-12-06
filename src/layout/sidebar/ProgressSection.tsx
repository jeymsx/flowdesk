import { useId, useState } from 'react';
import { getLevelTitle } from '../../store/gamificationStore';
import DailyChallenges from '../../components/gamification/DailyChallenges';
import { SkeletonBlock, SkeletonLine } from '../../components/Skeleton';
import { ACCENT_GLOW } from '../../components/ui';
import { SECTION_TOGGLE_CLS, chevronCls } from './constants';
import { FOCUS_RING } from '../../components/ui/focus';
import { Collapsible } from './SidebarPrimitives';
import type { ProgressStats } from '../../hooks/useProgressStats';

interface ProgressSectionProps {
  isDemo: boolean;
  sidebarOpen: boolean;
  gamLoaded: boolean;
  stats: ProgressStats;
  onDemoPrompt: () => void;
  onOpenWeeklyRecap: () => void;
  onOpenLeaderboard: () => void;
}

// Progress block (level, XP, streak, daily challenges, leaderboard), with a
// same-height placeholder while gamification data loads.
export default function ProgressSection({ isDemo, sidebarOpen, gamLoaded, stats, onDemoPrompt, onOpenWeeklyRecap, onOpenLeaderboard }: ProgressSectionProps) {
  const { xp, level, levelTitle, xpInLevel, xpToNext, streak, todayDone, todayTotal } = stats;
  const [progressOpen, setProgressOpen] = useState(true);
  const panelId = useId();

  return (
    <>
      {/* Progress block: placeholder with the same header height while it loads */}
      {!isDemo && !gamLoaded && (
        <div className="mt-2 border-t border-line-subtle pt-2" aria-hidden="true">
          <div className="flex items-center px-2 py-1.5">
            <SkeletonLine className="h-4 w-full" />
          </div>
          {sidebarOpen && progressOpen && <SkeletonBlock className="mt-0.5 h-14 rounded-xl" />}
        </div>
      )}
      {(isDemo || gamLoaded) && (
        <div className="mt-2 border-t border-line-subtle pt-2">
          <button
            type="button"
            onClick={() => isDemo ? onDemoPrompt() : (sidebarOpen ? setProgressOpen(!progressOpen) : onOpenWeeklyRecap())}
            title={!sidebarOpen ? (isDemo ? 'Progress (sign up to unlock)' : `Level ${level} · ${xp.toLocaleString()} XP`) : undefined}
            aria-label={!sidebarOpen ? (isDemo ? 'Progress (sign up to unlock)' : `Level ${level}, ${xp.toLocaleString()} XP. Open weekly recap`) : undefined}
            aria-expanded={!isDemo && sidebarOpen ? progressOpen : undefined}
            aria-controls={!isDemo && sidebarOpen ? panelId : undefined}
            className={SECTION_TOGGLE_CLS}
          >
            {sidebarOpen ? (
              <svg className={chevronCls(!isDemo && progressOpen)} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5} aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
              </svg>
            ) : (
              <svg className="w-4 h-4 text-xp shrink-0" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
              </svg>
            )}
            {sidebarOpen && <span className="text-xs font-semibold uppercase tracking-wider text-fg-subtle flex-1 text-left">Progress</span>}
            {isDemo && sidebarOpen && (
              <svg className="w-3 h-3 text-fg-icon shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
              </svg>
            )}
          </button>

          <Collapsible id={panelId} open={sidebarOpen && (isDemo || progressOpen)}>
            <div className="relative pt-2 pb-2 px-1 rounded-xl bg-surface-muted/70 dark:bg-surface-muted/30 mt-0.5">
              {/* Demo placeholder content */}
              <div className={`space-y-3 ${isDemo ? 'select-none pointer-events-none' : ''}`} aria-hidden={isDemo || undefined}>
                <div className="w-full px-1">
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <div className="flex items-center gap-1.5 min-w-0">
                      <svg className="w-3 h-3 text-xp shrink-0" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                        <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
                      </svg>
                      <span className="text-xs font-bold text-fg-label shrink-0">Level {isDemo ? 3 : level}</span>
                      <span className="text-xs text-fg-subtle truncate min-w-0">{isDemo ? getLevelTitle(3) : levelTitle}</span>
                    </div>
                    <span className="text-xs font-semibold text-accent-fg tabular-nums shrink-0">{(isDemo ? 240 : xp).toLocaleString()} XP</span>
                  </div>
                  <div className="h-1.5 rounded-full bg-surface-subtle dark:bg-surface-subtle/80">
                    <div className="h-full rounded-full bg-gradient-to-r from-accent-400 to-accent-500 transition-[width] duration-200 ease-out"
                      style={{ width: isDemo ? '40%' : `${(xpInLevel / xpToNext) * 100}%`, boxShadow: `0 0 6px ${ACCENT_GLOW.strong}` }} />
                  </div>
                </div>

                {(isDemo || streak > 0 || todayTotal > 0) && (
                  <div className="flex flex-col gap-1 px-1 mt-3">
                    {(isDemo || streak > 0) && (
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-1.5 text-fg-muted">
                          <svg className="w-3.5 h-3.5 text-accent-fg shrink-0" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
                          <span className="text-xs">Streak</span>
                        </div>
                        <span className="text-xs font-semibold text-fg-label tabular-nums">{isDemo ? '5 days' : `${streak} day${streak !== 1 ? 's' : ''}`}</span>
                      </div>
                    )}
                    {(isDemo || todayTotal > 0) && (
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-1.5 text-fg-muted">
                          <svg className="w-3.5 h-3.5 text-accent-fg shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5} aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" /></svg>
                          <span className="text-xs">Tasks done</span>
                        </div>
                        <span className="text-xs font-semibold text-fg-label tabular-nums">{isDemo ? '3/5' : `${todayDone}/${todayTotal}`}</span>
                      </div>
                    )}
                  </div>
                )}

                {!isDemo && <DailyChallenges />}
                {isDemo && (
                  <div className="px-1 mt-2 space-y-2">
                    <span className="text-xs font-semibold uppercase tracking-wider text-fg-subtle">Daily Challenges</span>
                    {[
                      { label: 'Complete 3 tasks', xp: '+10 XP' },
                      { label: 'Finish a focus session', xp: '+15 XP' },
                      { label: 'Log in for 7 days', xp: '+10 XP' },
                    ].map((c, i) => (
                      <div key={i} className="flex items-center gap-2">
                        <div className="w-3.5 h-3.5 rounded border border-line-strong shrink-0" />
                        <span className="text-xs text-fg-muted flex-1">{c.label}</span>
                        <span className="text-xs font-semibold text-accent-fg">{c.xp}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Lock overlay for demo */}
              {isDemo && (
                <button
                  type="button"
                  className={`absolute inset-0 w-full z-raised rounded-xl cursor-pointer flex flex-col items-center justify-center gap-1.5 bg-overlay/30 dark:bg-overlay/50 backdrop-blur-[1px] ${FOCUS_RING}`}
                  onClick={onDemoPrompt}
                >
                  <div className="w-7 h-7 rounded-full bg-white/10 border border-white/20 flex items-center justify-center" aria-hidden="true">
                    <svg className="w-3.5 h-3.5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                    </svg>
                  </div>
                  <span className="text-xs font-medium text-white bg-scrim/60 px-2 py-0.5 rounded-full">Sign up to unlock</span>
                </button>
              )}

              {!isDemo && (
                <button
                  type="button"
                  onClick={onOpenLeaderboard}
                  aria-haspopup="dialog"
                  className={`w-full flex items-center justify-between px-2 py-1.5 rounded-lg hover:bg-surface-chip dark:hover:bg-surface-chip/60 transition-colors ${FOCUS_RING}`}
                >
                  <div className="flex items-center gap-1.5 text-fg-muted">
                    <svg className="w-3.5 h-3.5 text-accent-fg shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z" />
                    </svg>
                    <span className="text-xs">Leaderboard</span>
                  </div>
                  <svg className="w-3 h-3 text-fg-icon" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                  </svg>
                </button>
              )}
            </div>
          </Collapsible>
        </div>
      )}
    </>
  );
}
