import { useState, useEffect, useCallback, useId, useRef, type UIEvent } from 'react';
import { getLeaderboard } from '../services/leaderboard';
import { computeLevel, getLevelTitle } from '../store/gamificationStore';
import { useAuthStore } from '../store/authStore';
import { Modal, ModalHeader, Spinner } from './ui';
import type { LeaderboardEntry } from '../types/domain';

const LIMIT = 20;
const MEDALS = ['🥇', '🥈', '🥉'];

interface LeaderboardModalProps {
  onClose: () => void;
}

export default function LeaderboardModal({ onClose }: LeaderboardModalProps) {
  const currentUserId = useAuthStore((s) => s.user?.id);
  const titleId = useId();
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [error, setError] = useState(false);
  // Refs, not state: several scroll events can fire before a re-render, and
  // each must see that a page is already in flight (and the current offset).
  const inFlight = useRef(false);
  const offsetRef = useRef(0);

  const fetchEntries = useCallback(async (isInitial = false) => {
    if (inFlight.current) return;
    inFlight.current = true;
    setError(false);
    if (isInitial) setLoading(true);
    else setLoadingMore(true);
    try {
      const nextOffset = isInitial ? 0 : offsetRef.current;
      const data = await getLeaderboard(LIMIT, nextOffset);
      setEntries((prev) => (isInitial ? data : [...prev, ...data]));
      setHasMore(data.length === LIMIT);
      offsetRef.current = nextOffset + data.length;
    } catch {
      setError(true);
    } finally {
      inFlight.current = false;
      setLoading(false);
      setLoadingMore(false);
    }
  }, []);

  // Initial load
  useEffect(() => {
    fetchEntries(true);
  }, [fetchEntries]);

  const handleScroll = (e: UIEvent<HTMLDivElement>) => {
    if (error || loadingMore || !hasMore) return;
    const { scrollTop, scrollHeight, clientHeight } = e.currentTarget;
    if (scrollHeight - scrollTop <= clientHeight + 50) fetchEntries(false);
  };

  return (
    <Modal onClose={onClose} labelledBy={titleId} className="max-w-sm flex flex-col max-h-[80vh]">
      <div className="h-1.5 w-full bg-gradient-to-r from-reward via-accent-500 to-reward-deep shrink-0" aria-hidden="true" />

      <div className="p-5 flex flex-col h-full min-h-0">
        <ModalHeader
          className="mb-4 shrink-0"
          titleId={titleId}
          title={<span className="flex items-center gap-2"><span aria-hidden="true">🏆</span> Leaderboard</span>}
          description="Top users ranked by XP earned"
          onClose={onClose}
        />

        <div
          onScroll={handleScroll}
          className="flex-1 overflow-y-auto pr-1 min-h-0 custom-scrollbar"
          aria-busy={loading || loadingMore}
        >
          {loading ? (
            <div className="space-y-2" aria-hidden="true">
              {Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="h-14 rounded-xl bg-surface-subtle animate-pulse" />
              ))}
            </div>
          ) : entries.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12" role={error ? 'alert' : undefined}>
              <p className="text-2xl mb-2" aria-hidden="true">🏅</p>
              {error ? (
                <>
                  <p className="text-sm font-medium text-fg-muted">Couldn&apos;t load leaderboard</p>
                  <button
                    type="button"
                    onClick={() => fetchEntries(true)}
                    className="mt-1 text-xs font-semibold text-accent-fg hover:underline underline-offset-2 rounded transition-[color,transform] duration-150 ease-out active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-500"
                  >
                    Retry
                  </button>
                </>
              ) : (
                <>
                  <p className="text-sm font-medium text-fg-muted">No rankings yet</p>
                  <p className="text-xs text-fg-subtle mt-1 text-center px-4">
                    Complete tasks to earn XP and appear here!
                  </p>
                </>
              )}
            </div>
          ) : (
            <ol className="space-y-1.5 pb-2">
              {entries.map((entry, i) => {
                const { level } = computeLevel(entry.xp);
                const title = getLevelTitle(level);
                const isMe = entry.id === currentUserId;
                const medal = MEDALS[i] ?? null;

                return (
                  <li
                    key={entry.id}
                    className={`flex items-center gap-3 px-3 py-2.5 rounded-xl transition-colors duration-200 ${
                      isMe
                        ? 'bg-accent-500/10 ring-1 ring-accent-500/30'
                        : 'bg-surface-muted/50 dark:bg-surface-muted/40 hover:bg-surface-subtle'
                    }`}
                  >
                    <span className="w-6 text-center shrink-0 text-sm">
                      {medal ? (
                        <>
                          <span aria-hidden="true">{medal}</span>
                          <span className="sr-only">Rank {i + 1}</span>
                        </>
                      ) : (
                        <span className="text-xs font-bold text-fg-subtle/80 tabular-nums">#{i + 1}</span>
                      )}
                    </span>
                    <div className="flex-1 min-w-0">
                      <p className={`text-sm font-bold flex items-center gap-1.5 min-w-0 ${isMe ? 'text-accent-fg' : 'text-fg-soft'}`}>
                        <span className="truncate" title={entry.username}>{entry.username}</span>
                        {isMe && <span className="shrink-0 text-xs font-black uppercase bg-accent-500 text-on-accent px-1 rounded-sm tracking-tighter">You</span>}
                      </p>
                      <p className="text-xs text-fg-subtle font-medium truncate">Lv. {level} · {title}</p>
                    </div>
                    <div className="text-right shrink-0">
                      <span className={`text-xs font-black tabular-nums ${isMe ? 'text-accent-fg' : 'text-fg-secondary'}`}>
                        {entry.xp.toLocaleString()}
                      </span>
                      <span className="text-xs font-bold text-fg-subtle block leading-none">XP</span>
                    </div>
                  </li>
                );
              })}

              {loadingMore && (
                <li className="py-4 flex justify-center">
                  <Spinner size="md" tone="track" label="Loading more" />
                </li>
              )}

              {!loadingMore && (hasMore || error) && (
                <li>
                  <button
                    type="button"
                    onClick={() => fetchEntries(false)}
                    className="w-full py-2 text-xs font-bold text-fg-subtle hover:text-accent-fg rounded-lg transition-colors uppercase tracking-widest focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-500"
                  >
                    {error ? 'Retry' : 'Load More'}
                  </button>
                </li>
              )}
            </ol>
          )}
        </div>
      </div>
    </Modal>
  );
}
