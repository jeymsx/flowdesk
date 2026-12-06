// Shared domain types. Row types mirror the Supabase tables the app reads and
// writes; they are hand-written from how the code uses each table (there is
// no generated schema in this repo), so keep them in step with the database.
//
// Row types are `type` aliases, not interfaces: supabase-js requires table rows
// to be assignable to Record<string, unknown>, which interfaces are not.

import type { Layouts } from 'react-grid-layout';

// ── Calendar events and tasks (table: events) ──────────────────────────────────
// A task is an event: the Tasks widget lists events and toggles `completed`.
export type CalendarEvent = {
  id: string;
  user_id: string;
  title: string;
  start_date: string; // YYYY-MM-DD
  end_date: string | null; // YYYY-MM-DD, inclusive
  color: string | null;
  description: string | null;
  tags: string[] | null;
  completed: boolean;
  /** Set once XP was awarded for completing it, so re-completing doesn't pay again. */
  xp_awarded: boolean | null;
  created_at: string;
};

export type CalendarEventInsert = {
  user_id: string;
  title: string;
  start_date: string;
  end_date?: string | null;
  color?: string | null;
  description?: string | null;
  tags?: string[] | null;
  completed?: boolean;
  xp_awarded?: boolean | null;
};

export type CalendarEventUpdate = Partial<Omit<CalendarEvent, 'id' | 'user_id' | 'created_at'>>;

// ── Tags (table: user_tags) ──────────────────────────────────────────────────────
export type Tag = {
  id: string;
  user_id: string;
  name: string;
  color: string;
  created_at: string;
};

export type TagInsert = { user_id: string; name: string; color?: string };
export type TagUpdate = Partial<Pick<Tag, 'name' | 'color'>>;

// ── Notes (table: notes; title/content/tags are stored encrypted) ────────────────
export type Note = {
  id: string;
  user_id: string;
  title: string | null;
  content: string | null;
  tags: string[] | null;
  created_at: string;
  updated_at: string;
};

export type NoteInsert = {
  user_id: string;
  title?: string | null;
  content?: string | null;
  tags?: string[] | null;
};

export type NoteUpdate = Partial<Pick<Note, 'title' | 'content' | 'tags' | 'updated_at'>>;

/** A note after decryption: tags are always an array. */
export type DecryptedNote = Note & { tags: string[] };

// ── Bookmarks (table: bookmarks) ─────────────────────────────────────────────────
export type Bookmark = {
  id: string;
  user_id: string;
  url: string;
  title: string;
  annotation: string | null;
  folder: string | null;
  favorite: boolean;
  created_at: string;
  updated_at: string | null;
};

export type BookmarkInsert = {
  user_id: string;
  url: string;
  title: string;
  annotation?: string | null;
  folder?: string | null;
  favorite?: boolean;
};

export type BookmarkUpdate = Partial<Pick<Bookmark, 'url' | 'title' | 'annotation' | 'folder' | 'favorite' | 'updated_at'>>;

/** Fields the bookmark form edits. */
export type BookmarkFields = Pick<Bookmark, 'url' | 'title'> & {
  annotation?: string | null;
  folder?: string | null;
};

// ── Milestones (table: milestones) ───────────────────────────────────────────────
export type Milestone = {
  id: string;
  user_id: string;
  title: string;
  date: string; // YYYY-MM-DD
  description: string | null;
  created_at: string;
};

export type MilestoneInsert = { user_id: string; title: string; date: string; description?: string | null };
export type MilestoneUpdate = Partial<Pick<Milestone, 'title' | 'date' | 'description'>>;

// ── Music (table: music_links) ───────────────────────────────────────────────────
export type MusicProvider = 'youtube' | 'spotify';

export type MusicLinkRow = {
  id: string;
  user_id: string;
  label: string;
  provider: MusicProvider;
  video_id: string | null;
  list_id: string | null;
  spotify_type: string | null;
  spotify_id: string | null;
  created_at: string;
};

export type MusicLinkInsert = Omit<MusicLinkRow, 'id' | 'created_at'>;

/** What the player plays: a YouTube video/playlist or a Spotify item. */
export interface MusicMedia {
  provider: MusicProvider;
  videoId: string | null;
  listId: string | null;
  spotifyType: string | null;
  spotifyId: string | null;
  label: string | null;
}

/** Loose media input (parsed URLs, stations, stored links); normalised before use. */
export type MusicMediaInput = Partial<{ [K in keyof MusicMedia]: MusicMedia[K] | undefined }>;

export interface SavedMusicLink {
  id: string;
  label: string;
  media: MusicMedia;
}

// ── Gamification (profiles.gamification JSON) ────────────────────────────────────
export interface DailyChallengeState {
  id: string;
  done: boolean;
}

export interface DailyState {
  date: string; // YYYY-MM-DD
  challenges: DailyChallengeState[];
}

export interface GamificationData {
  xp?: number;
  daily?: DailyState | null;
  streakMilestonesClaimed?: number[];
}

// ── Profiles (table: profiles) ───────────────────────────────────────────────────
export type Profile = {
  id: string;
  username: string | null;
  gamification: GamificationData | null;
  updated_at: string;
};

export type ProfileUpsert = { id: string; username?: string | null; updated_at?: string };

export type UsernameProblem = 'short' | 'long' | 'chars';

export interface LeaderboardEntry {
  id: string;
  username: string;
  xp: number;
}

// ── Layouts (table: layouts; one row per user) ───────────────────────────────────
export type { Layouts };

export interface SavedLayout {
  id: string;
  name: string;
  layout_data: Layouts;
  widgets: string[];
  created_at: string;
}

export type LayoutRow = {
  user_id: string;
  layout_data: Layouts | null;
  widgets: string[] | null;
  saved_layouts: SavedLayout[] | null;
  active_layout_id: string | null;
  task_order: string[] | null;
  updated_at: string;
};

export type LayoutUpsert = { user_id: string } & Partial<Omit<LayoutRow, 'user_id'>>;

// ── Feedback (table: feedback) ───────────────────────────────────────────────────
export type FeedbackType = 'bug' | 'suggestion';

export type FeedbackRow = {
  id: string;
  user_id: string | null;
  type: FeedbackType;
  message: string;
  created_at: string;
};

export type FeedbackInsert = { user_id: string | null; type: FeedbackType; message: string };

/** A feedback row with its author's username (admin view). */
export type FeedbackEntry = Pick<FeedbackRow, 'id' | 'type' | 'message' | 'created_at' | 'user_id'> & {
  profiles: { username: string | null } | null;
};

// ── Admin ────────────────────────────────────────────────────────────────────────
export interface AdminUserTotals {
  totalUsers: number;
  usersWithUsername: number;
  totalXP: number;
  avgXP: number;
}

// ── Widgets ──────────────────────────────────────────────────────────────────────
export type WidgetType =
  | 'calendar'
  | 'notes'
  | 'focus'
  | 'music'
  | 'tasks'
  | 'clock'
  | 'streak'
  | 'milestones'
  | 'bookmarks';

export interface WidgetDef {
  id: string;
  type: WidgetType;
  label: string;
}
