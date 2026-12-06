// @ts-check
import { create } from 'zustand';
import { fetchTags, createTag, updateTag as updateTagService, deleteTag as deleteTagService } from '../services/tags';
import { useEventsStore } from './eventsStore';
import { useUIStore } from './uiStore';
import { DEFAULT_ITEM_COLOR } from '../components/ui/colors';

export const useTagsStore = create((set, get) => ({
  tags: [],
  loading: false,
  _userId: null,
  _loaded: false,

  reset: () => set({ tags: [], loading: false, _userId: null, _loaded: false }),

  load: async (userId) => {
    if (get()._userId === userId && get()._loaded) return;
    // Widgets mount together; share one in-flight request (and one error toast).
    if (get()._userId === userId && get().loading) return;
    set({ loading: true, _userId: userId });
    try {
      const data = await fetchTags(userId);
      set({ tags: data, _loaded: true });
    } catch {
      // Leave _loaded false so the next load() retries.
      useUIStore.getState().pushError("Couldn't load tags");
    } finally {
      set({ loading: false });
    }
  },

  addTag: async (userId, name, color = DEFAULT_ITEM_COLOR) => {
    const trimmed = name.trim();
    if (!trimmed) return;
    if (get().tags.some((t) => t.name.toLowerCase() === trimmed.toLowerCase())) return;
    const tag = await createTag(userId, trimmed, color);
    set((s) => ({ tags: [...s.tags, tag].sort((a, b) => a.name.localeCompare(b.name)) }));
    return tag;
  },

  updateTagColor: async (id, color) => {
    const previous = get().tags.find((t) => t.id === id)?.color;
    set((s) => ({ tags: s.tags.map((t) => (t.id === id ? { ...t, color } : t)) }));
    try {
      await updateTagService(id, { color }, get()._userId);
    } catch (err) {
      // Roll back the optimistic color so the UI never shows an unsaved value.
      set((s) => ({ tags: s.tags.map((t) => (t.id === id ? { ...t, color: previous } : t)) }));
      throw err;
    }
  },

  renameTag: async (id, oldName, newName) => {
    const trimmed = newName.trim();
    if (!trimmed || trimmed === oldName) return true;
    // Returns false when another tag already has this name (case-insensitive).
    if (get().tags.some((t) => t.id !== id && t.name.toLowerCase() === trimmed.toLowerCase())) return false;
    // Persist the tag row first. If this fails nothing local has changed yet,
    // so there's nothing to roll back — cleaner than an optimistic-then-revert dance.
    await updateTagService(id, { name: trimmed }, get()._userId);
    set((s) => ({ tags: s.tags.map((t) => (t.id === id ? { ...t, name: trimmed } : t)) }));
    await useEventsStore.getState().renameTagInEvents(oldName, trimmed);
    return true;
  },

  removeTag: async (id) => {
    await deleteTagService(id, get()._userId);
    set((s) => ({ tags: s.tags.filter((t) => t.id !== id) }));
  },
}));
