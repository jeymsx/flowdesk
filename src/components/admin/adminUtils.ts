import { LEVEL_TIER_CLASSES } from '../ui';
import type { AdminUserStats } from '../../services/admin';
import type { FeedbackType } from '../../types/domain';

export type AdminTab = 'overview' | 'users' | 'feedback';
export type FeedbackFilter = 'all' | FeedbackType;
export type MilestoneDays = keyof AdminUserStats['milestones'];

export const RANK_LABELS = ['🥇', '🥈', '🥉'];

// Tier color for level badge
export function getLevelTier(level: number): string {
  if (level <= 2) return LEVEL_TIER_CLASSES[0];
  if (level <= 4) return LEVEL_TIER_CLASSES[1];
  if (level <= 6) return LEVEL_TIER_CLASSES[2];
  return LEVEL_TIER_CLASSES[3];
}

export function timeAgo(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  if (days < 7) return `${days}d ago`;
  return new Date(dateStr).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}
