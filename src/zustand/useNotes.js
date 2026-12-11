import { create } from "zustand";
import toast from "react-hot-toast";
import { api } from "./AuthSlice";

const PAGE_SIZE = 50; // backend caps limit at 50
const BODY_CONCURRENCY = 5;
const MOODS_KEY = "miora-journal-moods"; // the backend has no mood field, so moods live in this browser only
const OLD_NOTES_KEY = "miora-journal-notes"; // notes saved in the browser before the backend existed
const MIGRATED_KEY = "miora-journal-migrated";
const MIGRATED_IDS_KEY = "miora-journal-migrated-ids"; // old note ids already uploaded, so a retry never duplicates them

const readJson = (key, fallback) => {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback;
  } catch {
    return fallback;
  }
};
const readMoods = () => readJson(MOODS_KEY, {});
const writeMood = (id, mood) => {
  const moods = readMoods();
  if (mood) moods[id] = mood;
  else delete moods[id];
  localStorage.setItem(MOODS_KEY, JSON.stringify(moods));
};

const errorMessage = (error, fallback) =>
  error.response?.status === 403 ? "وصلت للحد الأقصى من الملاحظات (200)." : fallback;

// The list endpoint returns titles only; the body comes from GET /notes/:id.
const fromServer = (n, moods = readMoods()) => ({
  id: n.id,
  title: n.title,
  content: n.body ?? null,
  mood: moods[n.id] ?? "",
  createdAt: n.createdAt,
  updatedAt: n.updatedAt,
});

const useNotes = create((set, get) => ({
  notes: [],
  hasLoaded: false,
  loadFailed: false,
  isLoading: false,
  isSaving: false,

  fetchNotes: async () => {
    set({ isLoading: true, loadFailed: false });
    try {
      const moods = readMoods();
      const all = [];
      let total = Infinity;
      for (let page = 1; all.length < total; page++) {
        const { data } = await api.get("/notes", { params: { page, limit: PAGE_SIZE } });
        if (!data.notes.length) break;
        all.push(...data.notes.map((n) => fromServer(n, moods)));
        total = data.total;
      }
      set({ notes: all, hasLoaded: true });
      get().hydrateBodies();
    } catch {
      set({ loadFailed: true });
      toast.error("تعذّر تحميل ملاحظاتك، حاول مرة أخرى.");
    } finally {
      set({ isLoading: false });
    }
  },

  // Fetch one note's body (no-op when it is already loaded).
  ensureBody: async (id) => {
    if (get().notes.find((n) => n.id === id)?.content != null) return true;
    try {
      const { data } = await api.get(`/notes/${id}`);
      set((s) => ({ notes: s.notes.map((n) => (n.id === id ? { ...n, content: data.note.body } : n)) }));
      return true;
    } catch {
      return false;
    }
  },

  // Load every missing body in the background, a few requests at a time.
  hydrateBodies: async () => {
    const queue = get().notes.filter((n) => n.content == null).map((n) => n.id);
    const worker = async () => {
      while (queue.length) await get().ensureBody(queue.shift());
    };
    await Promise.all(Array.from({ length: BODY_CONCURRENCY }, worker));
  },

  addNote: async ({ title, content, mood }) => {
    set({ isSaving: true });
    try {
      const { data } = await api.post("/notes", { title, body: content });
      writeMood(data.note.id, mood);
      set((s) => ({ notes: [fromServer(data.note, { [data.note.id]: mood }), ...s.notes] }));
      return true;
    } catch (error) {
      toast.error(errorMessage(error, "تعذّر حفظ الملاحظة."));
      return false;
    } finally {
      set({ isSaving: false });
    }
  },

  updateNote: async (id, { title, content, mood }) => {
    set({ isSaving: true });
    try {
      const { data } = await api.patch(`/notes/${id}`, { title, body: content });
      writeMood(id, mood);
      set((s) => ({ notes: s.notes.map((n) => (n.id === id ? fromServer(data.note, { [id]: mood }) : n)) }));
      return true;
    } catch (error) {
      toast.error(errorMessage(error, "تعذّر حفظ التعديلات."));
      return false;
    } finally {
      set({ isSaving: false });
    }
  },

  deleteNote: async (id) => {
    try {
      await api.delete(`/notes/${id}`);
      writeMood(id, "");
      set((s) => ({ notes: s.notes.filter((n) => n.id !== id) }));
      return true;
    } catch (error) {
      toast.error(errorMessage(error, "تعذّر حذف الملاحظة."));
      return false;
    }
  },

  // One-time upload of the notes saved in this browser before the backend existed.
  // The old localStorage copy is left in place, only a flag is set.
  migrateLocalNotes: async () => {
    if (localStorage.getItem(MIGRATED_KEY)) return;
    const old = readJson(OLD_NOTES_KEY, []);
    if (!Array.isArray(old) || !old.length) return localStorage.setItem(MIGRATED_KEY, "1");

    const done = new Set(readJson(MIGRATED_IDS_KEY, []));
    let uploaded = 0;
    // oldest first so the newest ends up as the most recent note on the server
    for (const n of [...old].sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt))) {
      if (done.has(n.id)) continue;
      try {
        const { data } = await api.post("/notes", { title: n.title, body: n.content });
        writeMood(data.note.id, n.mood);
        done.add(n.id);
        localStorage.setItem(MIGRATED_IDS_KEY, JSON.stringify([...done]));
        uploaded++;
      } catch (error) {
        if (error.response?.status === 403) break; // 200-note limit reached
        return; // network or server error: keep the flag unset and retry next visit
      }
    }
    localStorage.setItem(MIGRATED_KEY, "1");
    if (uploaded) {
      toast.success(`تم نقل ${uploaded} من ملاحظاتك القديمة إلى حسابك.`);
      await get().fetchNotes();
    }
  },

  reset: () => set({ notes: [], hasLoaded: false, loadFailed: false }),
}));

export default useNotes;
