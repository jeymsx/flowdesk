import { create } from 'zustand';
import {
  fetchBookmarks,
  createBookmark,
  updateBookmark as updateBookmarkService,
  deleteBookmark as deleteBookmarkService,
} from '../services/bookmarks';
import { useUIStore } from './uiStore';
import { requireUser } from './requireUser';
import type { Bookmark, BookmarkFields, BookmarkUpdate } from '../types/domain';

interface BookmarksState {
  bookmarks: Bookmark[];
  loading: boolean;
  loadError: boolean;
  _userId: string | null;
  _loaded: boolean;
  reset: () => void;
  load: (userId: string | null | undefined) => Promise<void>;
  addBookmark: (userId: string, fields: BookmarkFields) => Promise<void>;
  updateBookmark: (id: string, updates: BookmarkUpdate) => Promise<void>;
  deleteBookmark: (id: string) => Promise<void>;
  toggleFavorite: (id: string, current: boolean) => Promise<void>;
}

export const useBookmarksStore = create<BookmarksState>()((set, get) => ({
  bookmarks: [],
  loading: false,
  loadError: false, // last load() failed; widgets show a retry
  _userId: null,
  _loaded: false,

  reset: () => set({ bookmarks: [], loading: false, loadError: false, _userId: null, _loaded: false }),

  load: async (userId) => {
    if (!userId) return;
    if (get()._userId === userId && get()._loaded) return;
    // Widgets mount together; share one in-flight request (and one error toast).
    if (get()._userId === userId && get().loading) return;
    set({ loading: true, loadError: false, _userId: userId });
    try {
      const data = await fetchBookmarks(userId);
      set({ bookmarks: data, _loaded: true });
    } catch {
      // Leave _loaded false so the next load() retries.
      set({ loadError: true });
      useUIStore.getState().pushError("Couldn't load bookmarks");
    } finally {
      set({ loading: false });
    }
  },

  addBookmark: async (userId, fields) => {
    const data = await createBookmark(userId, fields);
    set((s) => ({ bookmarks: [data, ...s.bookmarks] }));
  },

  updateBookmark: async (id, updates) => {
    const data = await updateBookmarkService(id, updates, requireUser(get()._userId));
    set((s) => ({ bookmarks: s.bookmarks.map((b) => (b.id === id ? data : b)) }));
  },

  deleteBookmark: async (id) => {
    await deleteBookmarkService(id, requireUser(get()._userId));
    set((s) => ({ bookmarks: s.bookmarks.filter((b) => b.id !== id) }));
  },

  toggleFavorite: async (id, current) => {
    // Optimistic update
    set((s) => ({
      bookmarks: s.bookmarks.map((b) => (b.id === id ? { ...b, favorite: !current } : b)),
    }));
    try {
      await updateBookmarkService(id, { favorite: !current }, requireUser(get()._userId));
    } catch {
      useUIStore.getState().pushError("Couldn't update bookmark");
      // Rollback
      set((s) => ({
        bookmarks: s.bookmarks.map((b) => (b.id === id ? { ...b, favorite: current } : b)),
      }));
    }
  },
}));
