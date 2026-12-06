import type { Variants } from 'framer-motion';
import { DURATION, EASE_OUT } from '../ui/motion';

export interface Feature {
  icon: string;
  title: string;
  description: string;
}

export const FEATURES: Feature[] = [
  {
    icon: 'M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z',
    title: 'Calendar',
    description: 'See the week at a glance. Click any day to add events, drag across dates for multi-day tasks. Know exactly what\'s coming — before it sneaks up on you.',
  },
  {
    icon: 'M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4',
    title: 'Tasks',
    description: 'Drag to reorder. Filter by today, upcoming, or everything. Tag and color-code until it makes sense to your brain. A live progress bar shows how your day is going.',
  },
  {
    icon: 'M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z',
    title: 'Notes',
    description: 'Write and it saves. No buttons, no friction. Capture the random thought, the meeting note, the thing you\'ll definitely forget in four minutes.',
  },
  {
    icon: 'M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z',
    title: 'Focus Timer',
    description: 'Set the session length, start the ring, do the work. Pomodoro-style with a live visual countdown. Your sessions, your breaks, your rhythm.',
  },
  {
    icon: 'M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z',
    title: 'Bookmarks',
    description: 'Stop losing links in a sea of open tabs. Save them with notes, star the ones you use daily, and they float right to the top. Actually organized.',
  },
  {
    icon: 'M3 21v-4m0 0V5a2 2 0 012-2h6.5l1 1H21l-3 6 3 6h-8.5l-1-1H5a2 2 0 00-2 2',
    title: 'Milestones',
    description: 'Big goals need a home too. Set a deadline, log progress, watch the bar fill. Keep the long game in sight while you handle what\'s in front of you.',
  },
  {
    icon: 'M9 19V6l12-3v13M9 19c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zm12-3c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zM9 10l12-3',
    title: 'Music',
    description: 'Drop in a YouTube link or pick a curated playlist. Right there in your workspace. No new tab, no distractions, just the right vibe.',
  },
  {
    icon: 'M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z',
    title: 'Tags',
    description: 'Create your tag library once. Reuse it everywhere — tasks, calendar events, sidebar. No re-entering. No inconsistency. Just click and go.',
  },
];

export const GAMIFICATION_FEATURES = [
  {
    icon: '⚡',
    title: 'XP & Levels',
    description: 'Check off a task? XP. Finish a session? XP. Hit a milestone? Big XP. Level up, unlock titles, and watch the number go up. Turns out that\'s pretty addictive.',
  },
  {
    icon: '🎯',
    title: 'Daily Challenges',
    description: 'Three fresh challenges drop every day. Complete tasks, run sessions, protect your streak. Knock them all out for a bonus XP haul.',
  },
  {
    icon: '🔥',
    title: 'Streak Milestones',
    description: '7 days. 30 days. 100 days. Hit the milestones, unlock badges, earn bonus XP. And if you\'re about to lose your streak? FlowDesk will tell you before it\'s too late.',
  },
  {
    icon: '🏆',
    title: 'Leaderboard',
    description: 'See where you rank against everyone else. Stay consistent, earn XP, climb the board. Bragging rights are absolutely part of the deal.',
  },
];

export const PRINCIPLES = [
  {
    title: 'Your layout, your rules',
    description: 'Drag anything. Resize everything. Lock it when it\'s perfect. Save multiple layouts and switch between them in one click. No two dashboards look the same.',
  },
  {
    title: 'One account, every device',
    description: 'Sign in anywhere and pick up exactly where you left off. Phone, laptop, tablet — it\'s all there, always in sync.',
  },
  {
    title: 'No browser tab required',
    description: 'FlowDesk is a PWA. Install it to your desktop or home screen and it just lives there — ready when you are, no tab required.',
  },
];

// ── Sidebar icons for mini browser preview ───────────────────────────────────

export const SIDEBAR_ICONS = [
  { d: 'M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z', active: false },
  { d: 'M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4', active: false },
  { d: 'M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z', active: false },
  { d: 'M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z', active: true },
  { d: 'M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z', active: false },
];

// ── Focus rings ──────────────────────────────────────────────────────────────

export const FOCUS_NO_OFFSET = 'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-500';
export const FOCUS = `${FOCUS_NO_OFFSET} focus-visible:ring-offset-2 focus-visible:ring-offset-canvas`;

// ── Animation variants ──────────────────────────────────────────────────────

export const fadeUp: Variants = {
  hidden: { opacity: 0, y: 15 },
  visible: { opacity: 1, y: 0, transition: { duration: DURATION.slow, ease: EASE_OUT } },
};

export const staggerContainer: Variants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.1 } },
};

export const widgetEnter: Variants = {
  hidden: { opacity: 0, y: 18, scale: 0.97 },
  visible: (i: number) => ({
    opacity: 1, y: 0, scale: 1,
    transition: { duration: DURATION.slow, delay: i * 0.07 + 0.38, ease: EASE_OUT },
  }),
};
