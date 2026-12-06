// The Supabase schema as the client sees it, for createClient<Database>().
// Hand-written from the code's usage (see domain.ts); tables and RPCs the app
// does not touch are left out.

import type {
  AdminUserTotals,
  BookmarkInsert,
  BookmarkUpdate,
  Bookmark,
  CalendarEvent,
  CalendarEventInsert,
  CalendarEventUpdate,
  DailyState,
  FeedbackInsert,
  FeedbackRow,
  LayoutRow,
  LayoutUpsert,
  LeaderboardEntry,
  Milestone,
  MilestoneInsert,
  MilestoneUpdate,
  MusicLinkInsert,
  MusicLinkRow,
  Note,
  NoteInsert,
  NoteUpdate,
  Profile,
  ProfileUpsert,
  Tag,
  TagInsert,
  TagUpdate,
} from './domain';

type Table<Row, Insert, Update, Relationships extends unknown[] = []> = {
  Row: Row;
  Insert: Insert;
  Update: Update;
  Relationships: Relationships;
};

export type Database = {
  public: {
    Tables: {
      events: Table<CalendarEvent, CalendarEventInsert, CalendarEventUpdate>;
      user_tags: Table<Tag, TagInsert, TagUpdate>;
      notes: Table<Note, NoteInsert, NoteUpdate>;
      bookmarks: Table<Bookmark, BookmarkInsert, BookmarkUpdate>;
      milestones: Table<Milestone, MilestoneInsert, MilestoneUpdate>;
      music_links: Table<MusicLinkRow, MusicLinkInsert, Partial<MusicLinkInsert>>;
      profiles: Table<Profile, ProfileUpsert, Partial<ProfileUpsert>>;
      layouts: Table<LayoutRow, LayoutUpsert, Partial<LayoutUpsert>>;
      feedback: Table<
        FeedbackRow,
        FeedbackInsert,
        Partial<FeedbackInsert>,
        [
          {
            foreignKeyName: 'feedback_user_id_fkey';
            columns: ['user_id'];
            isOneToOne: false;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
        ]
      >;
    };
    Views: { [_ in never]: never };
    Functions: {
      is_admin: { Args: Record<PropertyKey, never>; Returns: boolean };
      get_admin_user_stats: { Args: Record<PropertyKey, never>; Returns: AdminUserTotals | null };
      get_leaderboard: { Args: { p_limit: number; p_offset: number }; Returns: LeaderboardEntry[] };
      check_username_available: { Args: { p_username: string; p_user_id: string }; Returns: boolean };
      rename_tag_in_events: {
        Args: { p_user_id: string; p_old_tag: string; p_new_tag: string };
        Returns: undefined;
      };
      save_gamification_daily: { Args: { p_daily: DailyState | null }; Returns: undefined };
      award_xp: { Args: { p_reason: string; p_local_date?: string }; Returns: number };
    };
    Enums: { [_ in never]: never };
    CompositeTypes: { [_ in never]: never };
  };
};
