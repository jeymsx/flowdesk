import { create, type StoreApi } from 'zustand';
import { fetchNotes, createNote, updateNote, deleteNote } from '../services/notes';
import { useUIStore } from './uiStore';
import type { DecryptedNote } from '../types/domain';

interface NotesState {
  notes: DecryptedNote[];
  loading: boolean;
  loadError: boolean;
  activeNoteId: string | null;
  draftTitle: string;
  draftContent: string;
  draftTags: string[];
  isSaving: boolean;
  savedRecently: boolean;
  saveError: boolean;
  creating: boolean;
  isNotesPopped: boolean;
  _userId: string | null;
  _loaded: boolean;
  reset: () => void;
  loadNotes: (userId: string | null | undefined) => Promise<void>;
  openNote: (note: DecryptedNote | null | undefined) => void;
  createAndOpenNote: () => Promise<DecryptedNote | null>;
  /** Resolves false when the save failed and the note stayed open. */
  closeActiveNote: () => Promise<boolean>;
  updateDraft: (updates: { title?: string; content?: string; tags?: string[] }) => void;
  saveActiveNote: () => Promise<boolean>;
  deleteNote: (id: string) => Promise<void>;
  setNotesPopped: (value: boolean) => void;
}

type Get = () => NotesState;
type Set = StoreApi<NotesState>['setState'];

let saveTimer: ReturnType<typeof setTimeout> | null = null;
let savedTimer: ReturnType<typeof setTimeout> | null = null;
// True while saves keep failing, so a run of failed autosaves toasts once.
let saveFailing = false;

function clearTimers() {
  if (saveTimer) {
    clearTimeout(saveTimer);
    saveTimer = null;
  }
  if (savedTimer) {
    clearTimeout(savedTimer);
    savedTimer = null;
  }
}

function notesEqual(note: DecryptedNote | undefined, draftTitle: string, draftContent: string, draftTags: string[]): boolean {
  if (!note) return true;
  return (
    (note.title || '') === draftTitle &&
    (note.content || '') === draftContent &&
    JSON.stringify(note.tags || []) === JSON.stringify(draftTags || [])
  );
}

// Returns true when the note is saved (or there was nothing to save), false
// when the save failed. A failure sets saveError so the editor can show it.
async function performSave(set: Set, get: Get, errorMessage = "Couldn't save note"): Promise<boolean> {
  const { activeNoteId, draftTitle, draftContent, draftTags, _userId, notes } = get();
  if (!activeNoteId || !_userId) return true;

  const note = notes.find((entry) => entry.id === activeNoteId);
  if (!note || notesEqual(note, draftTitle, draftContent, draftTags)) return true;

  set({ isSaving: true });
  try {
    const updated = await updateNote(
      activeNoteId,
      { title: draftTitle, content: draftContent, tags: draftTags },
      _userId
    );
    set((state) => ({
      notes: state.notes.map((entry) => (entry.id === updated.id ? updated : entry)),
      isSaving: false,
      savedRecently: true,
      saveError: false,
    }));
    if (savedTimer) clearTimeout(savedTimer);
    savedTimer = setTimeout(() => set({ savedRecently: false }), 2000);
    saveFailing = false;
    return true;
  } catch {
    set({ isSaving: false, saveError: true });
    if (!saveFailing) useUIStore.getState().pushError(errorMessage);
    saveFailing = true;
    return false;
  }
}

// Shared by createAndOpenNote so a double-click can't insert two notes.
let createInFlight: Promise<DecryptedNote | null> | null = null;

function scheduleSave(set: Set, get: Get) {
  if (saveTimer) clearTimeout(saveTimer);
  saveTimer = setTimeout(() => {
    performSave(set, get);
  }, 1000);
}

export const useNotesStore = create<NotesState>()((set, get) => ({
  notes: [],
  loading: false,
  loadError: false,
  activeNoteId: null,
  draftTitle: '',
  draftContent: '',
  draftTags: [],
  isSaving: false,
  savedRecently: false,
  saveError: false,
  creating: false,
  isNotesPopped: false,
  _userId: null,
  _loaded: false,

  reset: () => {
    clearTimers();
    saveFailing = false;
    set({
      notes: [],
      loading: false,
      loadError: false,
      activeNoteId: null,
      draftTitle: '',
      draftContent: '',
      draftTags: [],
      isSaving: false,
      savedRecently: false,
      saveError: false,
      creating: false,
      isNotesPopped: false,
      _userId: null,
      _loaded: false,
    });
  },

  loadNotes: async (userId) => {
    if (!userId) return;
    if (get()._loaded && get()._userId === userId) return;
    // Widgets mount together; share one in-flight request (and one error toast).
    if (get()._userId === userId && get().loading) return;
    set({ loading: true, loadError: false, _userId: userId });
    try {
      const data = await fetchNotes(userId);
      set({ notes: data, loading: false, _loaded: true });
    } catch {
      // Leave _loaded false so the next loadNotes() retries.
      set({ loading: false, loadError: true });
      useUIStore.getState().pushError("Couldn't load notes");
    }
  },

  openNote: (note) => {
    if (!note) return;
    clearTimers();
    set({
      activeNoteId: note.id,
      draftTitle: note.title || '',
      draftContent: note.content || '',
      draftTags: note.tags || [],
      isSaving: false,
      savedRecently: false,
      saveError: false,
    });
  },

  createAndOpenNote: async () => {
    const { _userId, notes } = get();
    if (!_userId) return null;

    const blank = notes.find((entry) => !entry.title && !entry.content && !(entry.tags?.length));
    if (blank) {
      get().openNote(blank);
      return blank;
    }

    if (createInFlight) return createInFlight;
    set({ creating: true });
    createInFlight = (async () => {
      try {
        const note = await createNote(_userId, '', '', []);
        set((state) => ({ notes: [note, ...state.notes] }));
        get().openNote(note);
        return note;
      } catch {
        useUIStore.getState().pushError("Couldn't create note");
        return null;
      } finally {
        createInFlight = null;
        set({ creating: false });
      }
    })();
    return createInFlight;
  },

  closeActiveNote: async () => {
    if (saveTimer) clearTimeout(saveTimer);
    saveTimer = null;
    saveFailing = false; // always tell the user why closing didn't happen
    const saved = await performSave(set, get, "Couldn't save note — check your connection");
    if (!saved) return false; // keep the drafts so unsaved text isn't thrown away
    clearTimers();
    set({
      activeNoteId: null,
      draftTitle: '',
      draftContent: '',
      draftTags: [],
      isSaving: false,
      savedRecently: false,
      saveError: false,
    });
    return true;
  },

  updateDraft: (updates) => {
    set((state) => ({
      draftTitle: updates.title ?? state.draftTitle,
      draftContent: updates.content ?? state.draftContent,
      draftTags: updates.tags ?? state.draftTags,
      savedRecently: false,
      saveError: false,
    }));
    if (get().activeNoteId) scheduleSave(set, get);
  },

  saveActiveNote: async () => {
    if (saveTimer) clearTimeout(saveTimer);
    saveTimer = null;
    return performSave(set, get);
  },

  deleteNote: async (id) => {
    const { _userId, activeNoteId } = get();
    if (!_userId || !id) return;
    try {
      await deleteNote(id, _userId);
      clearTimers();
      set((state) => ({
        notes: state.notes.filter((entry) => entry.id !== id),
        ...(activeNoteId === id
          ? {
              activeNoteId: null,
              draftTitle: '',
              draftContent: '',
              draftTags: [],
              isSaving: false,
              savedRecently: false,
              saveError: false,
              isNotesPopped: false,
            }
          : {}),
      }));
    } catch (err) {
      useUIStore.getState().pushError("Couldn't delete note");
      throw err;
    }
  },

  setNotesPopped: (value) => set({ isNotesPopped: value }),
}));
