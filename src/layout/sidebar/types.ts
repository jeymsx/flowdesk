// XP / level and today's task numbers shown in the sidebar progress block and
// the profile modal.
export interface ProgressStats {
  xp: number;
  level: number;
  levelTitle: string;
  xpInLevel: number;
  xpToNext: number;
  streak: number;
  todayDone: number;
  todayTotal: number;
}
