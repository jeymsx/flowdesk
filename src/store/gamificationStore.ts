import { create, type StoreApi } from 'zustand';
import { getGamification, saveDaily, awardXPRemote } from '../services/gamification';
import { useUIStore } from './uiStore';
import type { DailyState } from '../types/domain';

// ── Level system ───────────────────────────────────────────────────────────────
// Incremental: XP to advance level N → N+1 = 50 × (N + 1)
//   Level 1→2: 100 XP,  2→3: 150 XP,  3→4: 200 XP, …
// Cumulative XP to reach level N: 25 × (N − 1) × (N + 2)
// Closed-form inverse: level = floor((−1 + √(9 + 4·xp/25)) / 2)

export interface LevelInfo {
  level: number;
  xpInLevel: number;
  xpToNext: number;
}

export function computeLevel(xp: number): LevelInfo {
  const level = Math.max(1, Math.floor((-1 + Math.sqrt(9 + (4 * xp) / 25)) / 2));
  const xpForThisLevel = 25 * (level - 1) * (level + 2);
  const xpToNext = 50 * (level + 1);
  const xpInLevel = xp - xpForThisLevel;
  return { level, xpInLevel, xpToNext };
}

export function getLevelTitle(level: number): string {
  if (level >= 50) return 'Legend';
  if (level >= 30) return 'Flow Master';
  if (level >= 20) return 'Deep Worker';
  if (level >= 15) return 'Consistent';
  if (level >= 10) return 'Achiever';
  if (level >= 5) return 'Focused';
  return 'Newcomer';
}

// ── Daily challenge pool ───────────────────────────────────────────────────────
export interface ChallengeStats {
  tasksDoneToday: number;
  tasksTotalToday: number;
  focusSessionsToday: number;
  streak: number;
}

export interface Challenge {
  id: string;
  label: string;
  xp: number;
  check: (s: ChallengeStats) => boolean;
}

export const CHALLENGE_POOL: Challenge[] = [
  { id: 'tasks_1', label: 'Complete 1 task today', xp: 15, check: (s) => s.tasksDoneToday >= 1 },
  { id: 'tasks_2', label: 'Complete 2 tasks today', xp: 20, check: (s) => s.tasksDoneToday >= 2 },
  { id: 'tasks_3', label: 'Complete 3 tasks today', xp: 25, check: (s) => s.tasksDoneToday >= 3 },
  { id: 'tasks_5', label: 'Complete 5 tasks today', xp: 40, check: (s) => s.tasksDoneToday >= 5 },
  { id: 'tasks_all', label: "Clear all of today's tasks", xp: 35, check: (s) => s.tasksTotalToday > 0 && s.tasksDoneToday === s.tasksTotalToday },
  { id: 'focus_1', label: 'Complete a focus session', xp: 20, check: (s) => s.focusSessionsToday >= 1 },
  { id: 'focus_2', label: 'Finish 2 focus sessions', xp: 35, check: (s) => s.focusSessionsToday >= 2 },
  { id: 'streak_alive', label: 'Keep your streak alive', xp: 20, check: (s) => s.streak >= 1 },
];

// Use UTC timestamps so DST offsets never creep into the arithmetic.
// new Date(y, m-1, d) creates LOCAL midnight, which shifts by ±1h across a
// DST boundary and makes Math.floor round to the wrong day number.
function getDayOfYear(y: number, m: number, d: number): number {
  const start = Date.UTC(y, 0, 1);
  const current = Date.UTC(y, m - 1, d);
  return Math.floor((current - start) / 86400000) + 1;
}

export function getDailyChallengesForDate(dateStr: string): Challenge[] {
  const [y, m, d] = dateStr.split('-').map(Number);
  const seed = getDayOfYear(y, m, d) * 31 + y;
  const sorted = [...CHALLENGE_POOL].sort((a, b) => {
    const ha = (seed * 1013 + a.id.charCodeAt(0) * 7) % 1000;
    const hb = (seed * 1013 + b.id.charCodeAt(0) * 7) % 1000;
    return ha - hb;
  });
  return sorted.slice(0, 3);
}

// ── Streak milestones ──────────────────────────────────────────────────────────
export const STREAK_MILESTONES = [
  { days: 7, xp: 50, label: '7-day streak!' },
  { days: 30, xp: 100, label: '30-day streak!' },
  { days: 100, xp: 200, label: '100-day streak!' },
];

// ── Helpers ────────────────────────────────────────────────────────────────────
// Local date string so daily resets happen at the user's local midnight.
// getDayOfYear uses Date.UTC() arithmetic to stay DST-safe even though the
// date string itself is derived from local time.
function todayStr(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function buildDaily(date: string): DailyState {
  return { date, challenges: getDailyChallengesForDate(date).map((c) => ({ id: c.id, done: false })) };
}

// Display labels for RPC reasons shown in the XP toast. The RPC reason itself
// is sent unchanged.
const REASON_LABELS: Record<string, string> = { focus_session: 'Focus session' };

// Only the daily-challenge display state is saved from the client; XP and
// milestones are written by the server in award_xp. Saving waits for a
// successful load so a failed read never overwrites the stored state.
export interface XPToast {
  id: string;
  amount: number;
  reason: string;
}

interface GamificationState {
  xp: number;
  daily: DailyState | null;
  streakMilestonesClaimed: number[];
  focusSessionsToday: number; // in-memory only
  xpToasts: XPToast[];
  _userId: string | null;
  _loadFailed: boolean;
  loaded: boolean;
  load: (userId: string) => Promise<void>;
  reset: () => void;
  ensureToday: () => void;
  flushGamification: () => Promise<void>;
  awardXP: (reason: string) => Promise<void>;
  dismissToast: (id: string) => void;
  completeChallenge: (challengeId: string) => Promise<void>;
  claimStreakMilestone: (days: number) => Promise<void>;
  addFocusSession: () => void;
}

type Get = () => GamificationState;
type Set = StoreApi<GamificationState>['setState'];

const canSave = (get: Get) => get().loaded && !get()._loadFailed;

let saveTimeout: ReturnType<typeof setTimeout> | undefined;
function debouncedSave(get: Get) {
  if (!canSave(get)) return;
  clearTimeout(saveTimeout);
  saveTimeout = setTimeout(() => {
    if (!canSave(get)) return;
    saveDaily(get().daily).catch(() => {});
  }, 1000);
}

// Adds a server-confirmed award to local state. A duplicate (0) shows no toast.
function applyAward(set: Set, amount: number, reason: string) {
  if (!amount) return;
  set((s) => ({
    xp: s.xp + amount,
    xpToasts: [...s.xpToasts, { id: crypto.randomUUID(), amount, reason }],
  }));
}

// ── Store ──────────────────────────────────────────────────────────────────────
export const useGamificationStore = create<GamificationState>()((set, get) => ({
  xp: 0,
  daily: null,               // { date, challenges: [{id, done}] }
  streakMilestonesClaimed: [],
  focusSessionsToday: 0,     // in-memory only
  xpToasts: [],              // [{id, amount, reason}]
  _userId: null,
  _loadFailed: false,
  loaded: false,

  load: async (userId) => {
    if (get()._userId === userId && get().loaded) return;
    set({ _userId: userId, loaded: false });
    try {
      const data = await getGamification(userId);
      const today = todayStr();
      let daily = data.daily;
      if (!daily || daily.date !== today) daily = buildDaily(today);
      set({
        xp: data.xp || 0,
        daily,
        streakMilestonesClaimed: data.streakMilestonesClaimed || [],
        loaded: true,
        _loadFailed: false,
      });
    } catch {
      set({ loaded: true, _loadFailed: true, daily: buildDaily(todayStr()) });
      useUIStore.getState().pushError("Couldn't load your progress");
    }
  },

  reset: () => {
    clearTimeout(saveTimeout);
    set({ xp: 0, daily: null, streakMilestonesClaimed: [], focusSessionsToday: 0, xpToasts: [], _userId: null, _loadFailed: false, loaded: false });
  },

  // Roll the daily challenges over when the app stays open past midnight.
  ensureToday: () => {
    const { daily, loaded } = get();
    const today = todayStr();
    if (!loaded || !daily || daily.date === today) return;
    set({ daily: buildDaily(today), focusSessionsToday: 0 });
  },

  // Flush any pending debounced save immediately (called before sign-out so
  // challenge completions earned in the last ~1000ms aren't silently discarded).
  flushGamification: () => {
    const userId = get()._userId;
    if (!userId || !canSave(get)) return Promise.resolve();
    clearTimeout(saveTimeout);
    return saveDaily(get().daily).catch(() => {});
  },

  awardXP: async (reason) => {
    const { _userId } = get();
    if (!_userId) return;
    try {
      const amount = await awardXPRemote(reason, todayStr());
      applyAward(set, amount, REASON_LABELS[reason] ?? reason);
    } catch {
      // Server rejected the XP award — no local update
    }
  },

  dismissToast: (id) => {
    set((s) => ({ xpToasts: s.xpToasts.filter((t) => t.id !== id) }));
  },

  completeChallenge: async (challengeId) => {
    get().ensureToday();
    const { _userId, daily } = get();
    if (!daily) return;
    const existing = daily.challenges.find((c) => c.id === challengeId);
    if (!existing || existing.done) return;

    // Mark done optimistically so the UI updates immediately
    const newChallenges = daily.challenges.map((c) =>
      c.id === challengeId ? { ...c, done: true } : c
    );
    set((s) => ({ daily: s.daily && { ...s.daily, challenges: newChallenges } }));
    if (_userId) debouncedSave(get);

    // Award XP via server-validated RPC
    const rpcReason = challengeId === 'streak_alive'
      ? 'challenge_streak'
      : `challenge_${challengeId}`;
    try {
      const amount = await awardXPRemote(rpcReason, daily.date);
      applyAward(set, amount, 'Daily challenge!');
    } catch {
      // XP award failed — challenge still marked done locally
    }
  },

  claimStreakMilestone: async (days) => {
    const { streakMilestonesClaimed } = get();
    if (streakMilestonesClaimed.includes(days)) return;
    const milestone = STREAK_MILESTONES.find((m) => m.days === days);
    const label = milestone?.label ?? `${days}-day streak!`;

    // Mark claimed optimistically; the server records the claim in award_xp.
    set({ streakMilestonesClaimed: [...streakMilestonesClaimed, days] });

    try {
      const amount = await awardXPRemote(`milestone_${days}`, todayStr());
      applyAward(set, amount, label);
    } catch {
      // XP award failed — milestone still claimed locally
    }
  },

  addFocusSession: () => {
    set((s) => ({ focusSessionsToday: s.focusSessionsToday + 1 }));
    get().awardXP('focus_session');
  },
}));
