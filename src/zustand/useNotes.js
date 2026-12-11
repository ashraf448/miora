import { create } from "zustand";
import toast from "react-hot-toast";
import { api } from "./AuthSlice"; // adjust the path to your auth store

const PAGE_SIZE = 50; // backend caps limit at 50

const errorMessage = (error, fallback) =>
  error.response?.status === 403
    ? "وصلت للحد الأقصى من الملاحظات (200)."
    : fallback;

const useNotes = create((set) => ({
  notes: [],
  hasLoaded: false,
  loadFailed: false,
  isLoading: false,
  isSaving: false,

  fetchNotes: async () => {
    set({ isLoading: true, loadFailed: false });
    try {
      const all = [];
      let total = Infinity;
      for (let page = 1; all.length < total; page++) {
        const { data } = await api.get("/notes", {
          params: { page, limit: PAGE_SIZE },
        });
        if (!data.notes.length) break;
        all.push(...data.notes);
        total = data.total;
      }
      set({ notes: all, hasLoaded: true });
    } catch {
      set({ loadFailed: true });
      toast.error("تعذّر تحميل ملاحظاتك، حاول مرة أخرى.");
    } finally {
      set({ isLoading: false });
    }
  },

  addNote: async ({ title, content, mood }) => {
    set({ isSaving: true });
    try {
      const { data } = await api.post("/notes", { title, body: content, mood });
      set((s) => ({ notes: [data.note, ...s.notes] }));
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
      const { data } = await api.patch(`/notes/${id}`, {
        title,
        body: content,
        mood,
      });
      set((s) => ({ notes: s.notes.map((n) => (n.id === id ? data.note : n)) }));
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
      set((s) => ({ notes: s.notes.filter((n) => n.id !== id) }));
      return true;
    } catch (error) {
      toast.error(errorMessage(error, "تعذّر حذف الملاحظة."));
      return false;
    }
  },

  reset: () => set({ notes: [], hasLoaded: false, loadFailed: false }),
}));

export default useNotes;