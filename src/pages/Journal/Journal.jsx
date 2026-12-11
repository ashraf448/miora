import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import toast from "react-hot-toast";
import {
  MdOutlineChat,
  MdOutlineDelete,
  MdOutlineEdit,
  MdSave,
  MdOutlineFileDownload,
} from "react-icons/md";
import { BiCheckShield } from "react-icons/bi";
import { TbPencilMinus } from "react-icons/tb";
import { IoSearch } from "react-icons/io5";

import Modal from "../../common/Modal/Modal";
import Dropdown from "../../common/Dropdown/Dropdown";
import { Reveal } from "../../common/Motion/Reveal";
import { getMood, moods } from "../../data/moods";
import useNotes from "../../zustand/useNotes";
import useDocumentTitle from "../../hooks/useDocumentTitle";

const MAX_CONTENT = 5000;

function MoodIcon({ mood, className }) {
  const Icon = mood.icon;
  return <Icon aria-hidden="true" className={className} />;
}

const emptyForm = { title: "", content: "", mood: "" };

const formatDate = (date) =>
  new Date(date).toLocaleDateString("ar-EG", { year: "numeric", month: "long", day: "numeric" });

export default function Journal() {
  useDocumentTitle("مذكراتي");

  const { notes, hasLoaded, loadFailed, isLoading, isSaving, fetchNotes, ensureBody, addNote, updateNote, deleteNote, migrateLocalNotes } =
    useNotes();
  const [params, setParams] = useSearchParams();
  const titleRef = useRef(null);

  // جاي من الصفحة الرئيسية بعد تسجيل الشعور: /journal?mood=calm
  const [initialMood] = useState(() => (getMood(params.get("mood")) ? params.get("mood") : ""));
  const [formOpen, setFormOpen] = useState(Boolean(initialMood) || params.get("new") === "1");
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(() =>
    initialMood ? { ...emptyForm, mood: initialMood, title: `أشعر بـ${getMood(initialMood).label} اليوم` } : emptyForm
  );
  // ?note=<id> from another page: undefined means "use the id from the URL", null means closed
  const [urlNoteId] = useState(() => params.get("note"));
  const [pickedId, setSelectedId] = useState(undefined);
  const selectedId = pickedId === undefined ? urlNoteId : pickedId;
  const [deleteId, setDeleteId] = useState(null);
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState("newest");

  useEffect(() => {
    if (formOpen) titleRef.current?.focus();
  }, [formOpen]);

  const selectedNote = notes.find((n) => n.id === selectedId) ?? null;
  const noteToDelete = notes.find((n) => n.id === deleteId) ?? null;

  // load from the backend, then move any notes saved in this browser before the backend existed
  useEffect(() => {
    fetchNotes().then(migrateLocalNotes);
  }, [fetchNotes, migrateLocalNotes]);

  const openNew = useCallback((mood = "") => {
    const m = getMood(mood);
    setForm({ ...emptyForm, mood, title: m ? `أشعر بـ${m.label} اليوم` : "" });
    setEditingId(null);
    setSelectedId(null);
    setFormOpen(true);
  }, []);

  // نتعامل مع الـ query (جاية من الرئيسية أو صفحة الحساب) وننضّفها بعد ما استخدمناها:
  // ?new=1 يفتح نموذج ملاحظة جديدة، ?note=<id> يفتح ملاحظة موجودة
  // ?note=<id> needs the notes loaded first, otherwise the param would be cleared before they arrive
  useEffect(() => {
    const noteId = params.get("note");
    if (noteId && !hasLoaded) return;
    if (params.has("mood") || params.has("new") || params.has("note")) setParams({}, { replace: true });
  }, [params, setParams, notes, hasLoaded]);

  const openEdit = async (note) => {
    if (!(await ensureBody(note.id))) return toast.error("تعذّر تحميل نص الملاحظة.");
    const full = useNotes.getState().notes.find((n) => n.id === note.id) ?? note;
    setForm({ title: full.title, content: full.content ?? "", mood: full.mood ?? "" });
    setEditingId(note.id);
    setSelectedId(null);
    setFormOpen(true);
  };

  const closeForm = useCallback(() => setFormOpen(false), []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const title = form.title.trim();
    const content = form.content.trim();
    if (!title || !content || isSaving) return;

    const payload = { title, content, mood: form.mood };
    const ok = editingId ? await updateNote(editingId, payload) : await addNote(payload);
    if (!ok) return;

    toast.success(editingId ? "تم حفظ التعديلات" : "تم حفظ الملاحظة");
    setFormOpen(false);
    setEditingId(null);
  };

  const confirmDelete = async () => {
    if (!(await deleteNote(deleteId))) return;
    setDeleteId(null);
    setSelectedId(null);
    toast.success("تم حذف الملاحظة");
  };

  const exportNotes = async () => {
    await Promise.all(notes.map((n) => ensureBody(n.id)));
    const text = useNotes
      .getState()
      .notes
      .map((n) => `${n.title}\n${formatDate(n.createdAt)}${n.mood ? ` — ${getMood(n.mood)?.label}` : ""}\n\n${n.content ?? ""}`)
      .join("\n\n──────────\n\n");
    const url = URL.createObjectURL(new Blob([text], { type: "text/plain;charset=utf-8" }));
    const a = Object.assign(document.createElement("a"), { href: url, download: "miora-journal.txt" });
    a.click();
    URL.revokeObjectURL(url);
  };

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = q ? notes.filter((n) => `${n.title} ${n.content ?? ""}`.toLowerCase().includes(q)) : notes;
    return [...list].sort((a, b) =>
      sort === "newest"
        ? new Date(b.updatedAt) - new Date(a.updatedAt)
        : new Date(a.updatedAt) - new Date(b.updatedAt)
    );
  }, [notes, query, sort]);

  const canSave = form.title.trim() && form.content.trim() && !isSaving;

  // the reader needs the body, which the list endpoint does not return
  useEffect(() => {
    if (selectedId) ensureBody(selectedId);
  }, [selectedId, ensureBody]);

  return (
    <main>
      {/* Hero */}
      <section className="px-6 pb-16 pt-16 text-center">
        <p className="animate-fade-up text-xl font-bold text-(--color-primary)">مذكراتي</p>
        <h1 className="animate-fade-up mt-4 text-4xl font-bold leading-tight md:text-6xl" style={{ "--delay": "70ms" }}>
          اكتب لنفسك، بدون أحكام
        </h1>
        <p className="animate-fade-up mx-auto mt-5 max-w-2xl text-lg leading-8 text-(--color-muted) md:text-xl" style={{ "--delay": "140ms" }}>
          مساحة شخصية لترتيب أفكارك وملاحظة ما يهمك في هذه اللحظة.
        </p>
      </section>

      <section className="mx-auto grid w-full container gap-8 px-6 pb-24 lg:grid-cols-3">
        {/* الخصوصية */}
        <Reveal as="aside" className="flex min-h-70 flex-col rounded-(--radius-card) bg-(--color-accent-blue) p-6 lg:mt-24">
          <h2 className="flex items-center gap-2 text-xl font-bold text-(--color-primary)">
            <BiCheckShield />
            خصوصيتك بوضوح
          </h2>
          <p className="mt-3 text-lg leading-8 text-(--color-muted)">
            ملاحظاتك محفوظة في حسابك ومشفّرة، ولا يراها غيرك. ويمكنك فتحها من أي جهاز بعد تسجيل الدخول.
          </p>
          <div className="mt-auto pt-8 text-sm leading-6 text-(--color-muted)">
            ملاحظة: حالة المزاج المرتبطة بكل ملاحظة تُحفظ في هذا المتصفح فقط. يمكنك تصدير نسخة احتياطية في أي وقت.
          </div>
        </Reveal>

        {/* الملاحظات */}
        <div className="lg:col-span-2">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="text-3xl font-bold md:text-4xl">ملاحظاتك</h2>
              <p className="mt-1 text-base text-(--color-muted)">لديك {notes.length} ملاحظة محفوظة</p>
            </div>

            <div className="flex flex-wrap gap-2">
              {notes.length > 0 && (
                <button
                  type="button"
                  onClick={exportNotes}
                  className="inline-flex items-center gap-2 rounded-xl border border-(--color-border) bg-(--color-surface) px-4 py-3 font-medium transition hover:border-(--color-primary) hover:text-(--color-primary)"
                >
                  <MdOutlineFileDownload className="text-xl" />
                  تصدير
                </button>
              )}
              <button
                type="button"
                onClick={() => openNew()}
                className="inline-flex items-center gap-2 rounded-xl bg-(--color-primary) px-5 py-3 text-lg font-medium text-white shadow-(--shadow-lift) transition hover:bg-(--color-primary-dark)"
              >
                <TbPencilMinus className="text-xl" />
                ملاحظة جديدة
              </button>
            </div>
          </div>

          {notes.length > 1 && (
            <div className="mt-6 flex flex-wrap gap-3">
              <label className="flex min-w-52 flex-1 items-center gap-2 rounded-xl border border-(--color-border) bg-(--color-surface) px-4 py-2.5">
                <span className="sr-only">بحث في الملاحظات</span>
                <IoSearch className="text-(--color-muted)" />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="ابحث في ملاحظاتك..."
                  className="w-full bg-transparent outline-none placeholder:text-(--color-muted)"
                />
              </label>
              <Dropdown
                value={sort}
                onChange={setSort}
                label="الترتيب"
                options={[
                  { value: "newest", label: "الأحدث أولًا" },
                  { value: "oldest", label: "الأقدم أولًا" },
                ]}
                buttonClassName="min-w-40 rounded-xl border border-(--color-border) bg-(--color-surface) py-2.5 ps-4 pe-3 outline-none"
              />
            </div>
          )}

          {isLoading && !hasLoaded ? (
            <div className="mt-7 rounded-(--radius-card) border border-(--color-border) bg-(--color-surface) px-6 py-16 text-center text-(--color-muted)">
              جارٍ التحميل...
            </div>
          ) : loadFailed && !hasLoaded ? (
            <div className="mt-7 flex flex-col items-center rounded-(--radius-card) border border-(--color-border) bg-(--color-surface) px-6 py-16 text-center">
              <p className="text-lg text-(--color-muted)">تعذّر تحميل ملاحظاتك.</p>
              <button
                type="button"
                onClick={fetchNotes}
                className="mt-6 rounded-xl bg-(--color-primary) px-6 py-3 text-lg font-medium text-white shadow-(--shadow-lift) transition hover:bg-(--color-primary-dark)"
              >
                إعادة المحاولة
              </button>
            </div>
          ) : visible.length > 0 ? (
            <motion.div layout className="mt-7 grid gap-4 sm:grid-cols-2">
              <AnimatePresence mode="popLayout">
                {visible.map((note) => {
                  const mood = getMood(note.mood);
                  return (
                    <motion.article
                      layout
                      key={note.id}
                      initial={{ opacity: 0, y: 18, scale: 0.97 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.92 }}
                      transition={{ duration: 0.3 }}
                      whileHover={{ y: -4 }}
                      className="rounded-(--radius-card) border border-(--color-border) bg-(--color-surface) p-5 shadow-(--shadow-card) transition-shadow hover:shadow-(--shadow-lift)"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0 flex-1">
                          <h3 className="truncate text-xl font-bold">{note.title}</h3>
                          <p className="mt-2 text-sm text-(--color-muted)">آخر تعديل: {formatDate(note.updatedAt)}</p>
                        </div>
                        <span
                          title={mood?.label}
                          className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-(--color-primary-soft) text-xl text-(--color-primary)"
                        >
                          {mood ? <MoodIcon mood={mood} /> : <MdOutlineChat />}
                        </span>
                      </div>

                      <p className="mt-4 line-clamp-3 min-h-20 whitespace-pre-wrap text-base leading-7 text-(--color-muted)">
                        {note.content ?? "..."}
                      </p>

                      <div className="mt-5 flex items-center justify-between border-t border-(--color-border) pt-4">
                        <button
                          type="button"
                          onClick={() => setSelectedId(note.id)}
                          className="font-bold text-(--color-primary) transition hover:opacity-70"
                        >
                          قراءة الملاحظة
                        </button>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => openEdit(note)}
                            aria-label={`تعديل: ${note.title}`}
                            title="تعديل"
                            className="grid h-9 w-9 place-items-center rounded-lg bg-(--color-primary-soft) text-(--color-primary) transition hover:opacity-70"
                          >
                            <MdOutlineEdit className="text-xl" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteId(note.id)}
                            aria-label={`حذف: ${note.title}`}
                            title="حذف"
                            className="grid h-9 w-9 place-items-center rounded-lg bg-red-50 text-red-500 transition hover:bg-red-100"
                          >
                            <MdOutlineDelete className="text-xl" />
                          </button>
                        </div>
                      </div>
                    </motion.article>
                  );
                })}
              </AnimatePresence>
            </motion.div>
          ) : (
            <Reveal className="mt-7 flex flex-col items-center rounded-(--radius-card) border border-(--color-border) bg-(--color-surface) px-6 py-16 text-center">
              <span className="grid h-14 w-14 place-items-center rounded-xl bg-(--color-primary-soft) text-(--color-primary)">
                <MdOutlineChat className="text-3xl" />
              </span>
              {notes.length === 0 ? (
                <>
                  <h3 className="mt-5 text-xl font-bold">مساحتك جاهزة لأول ملاحظة</h3>
                  <p className="mt-4 max-w-md text-base leading-7 text-(--color-muted)">
                    اكتب ما يشغلك، أو شيئًا تريد تذكّره، أو حتى كلمة واحدة تصف يومك.
                  </p>
                  <button
                    type="button"
                    onClick={() => openNew()}
                    className="mt-6 rounded-xl bg-(--color-primary) px-6 py-3 text-lg font-medium text-white shadow-(--shadow-lift) transition hover:bg-(--color-primary-dark)"
                  >
                    ابدأ الآن
                  </button>
                </>
              ) : (
                <>
                  <h3 className="mt-5 text-xl font-bold">لا توجد نتائج</h3>
                  <p className="mt-3 text-(--color-muted)">جرّب كلمة بحث مختلفة.</p>
                </>
              )}
            </Reveal>
          )}
        </div>
      </section>

      {/* إضافة / تعديل */}
      <Modal open={formOpen} onClose={closeForm} title={editingId ? "تعديل الملاحظة" : "ملاحظة جديدة"} labelledBy="note-form-title">
        <form onSubmit={handleSubmit}>
          <label htmlFor="note-title" className="mb-2 block font-bold">
            عنوان الملاحظة
          </label>
          <input
            id="note-title"
            ref={titleRef}
            type="text"
            value={form.title}
            onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
            placeholder="اكتب عنوانًا لملاحظتك..."
            maxLength={100}
            required
            className="mb-5 w-full rounded-xl border border-(--color-border) bg-transparent px-4 py-3 outline-none transition focus-visible:border-(--color-primary)"
          />

          <fieldset className="mb-5">
            <legend className="mb-2 font-bold">شعورك (اختياري)</legend>
            <div className="flex flex-wrap gap-2">
              {moods.map((m) => {
                const active = form.mood === m.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setForm((f) => ({ ...f, mood: active ? "" : m.id }))}
                    className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-sm transition ${
                      active
                        ? "border-(--color-primary) bg-(--color-primary-soft) font-bold text-(--color-primary)"
                        : "border-(--color-border) hover:border-(--color-primary)"
                    }`}
                  >
                    <MoodIcon mood={m} className="text-base" /> {m.label}
                  </button>
                );
              })}
            </div>
          </fieldset>

          <label htmlFor="note-content" className="mb-2 block font-bold">
            ماذا تريد أن تكتب؟
          </label>
          <textarea
            id="note-content"
            value={form.content}
            onChange={(e) => setForm((f) => ({ ...f, content: e.target.value }))}
            placeholder="ابدأ الكتابة هنا... هذه المساحة لك."
            rows={8}
            maxLength={MAX_CONTENT}
            required
            className="w-full resize-y rounded-xl border border-(--color-border) bg-transparent px-4 py-3 leading-8 outline-none transition focus-visible:border-(--color-primary)"
          />
          <p className="mt-1 text-end text-xs text-(--color-muted)" aria-live="polite">
            {form.content.length} / {MAX_CONTENT}
          </p>

          <div className="mt-5 flex flex-wrap gap-3">
            <button
              type="submit"
              disabled={!canSave}
              className="inline-flex items-center gap-2 rounded-xl bg-(--color-primary) px-6 py-3 font-bold text-white transition hover:bg-(--color-primary-dark) disabled:pointer-events-none disabled:opacity-40"
            >
              <MdSave className="text-xl" />
              {editingId ? "حفظ التعديلات" : "حفظ الملاحظة"}
            </button>
            <button
              type="button"
              onClick={closeForm}
              className="rounded-xl border border-(--color-border) px-6 py-3 font-bold text-(--color-muted) transition hover:bg-(--color-primary-soft)"
            >
              إلغاء
            </button>
          </div>
        </form>
      </Modal>

      {/* قراءة */}
      <Modal open={!!selectedNote} onClose={() => setSelectedId(null)} title={selectedNote?.title ?? ""} labelledBy="note-read-title">
        {selectedNote && (
          <>
            <p className="-mt-3 mb-5 flex items-center gap-1.5 text-sm text-(--color-muted)">
              {formatDate(selectedNote.updatedAt)}
              {getMood(selectedNote.mood) && (
                <>
                  · <MoodIcon mood={getMood(selectedNote.mood)} /> {getMood(selectedNote.mood).label}
                </>
              )}
            </p>
            <div className="whitespace-pre-wrap wrap-break-word text-lg leading-9 text-(--color-muted)">{selectedNote.content ?? "جارٍ تحميل النص..."}</div>
            <div className="mt-8 flex flex-wrap gap-3 border-t border-(--color-border) pt-6">
              <button
                type="button"
                onClick={() => openEdit(selectedNote)}
                className="inline-flex items-center gap-2 rounded-xl bg-(--color-primary) px-5 py-3 font-bold text-white transition hover:bg-(--color-primary-dark)"
              >
                <MdOutlineEdit />
                تعديل
              </button>
              <button
                type="button"
                onClick={() => {
                  setDeleteId(selectedNote.id);
                  setSelectedId(null);
                }}
                className="inline-flex items-center gap-2 rounded-xl bg-red-50 px-5 py-3 font-bold text-red-500 transition hover:bg-red-100"
              >
                <MdOutlineDelete />
                حذف
              </button>
            </div>
          </>
        )}
      </Modal>

      {/* تأكيد الحذف */}
      <Modal open={!!noteToDelete} onClose={() => setDeleteId(null)} title="حذف الملاحظة؟" maxWidth="max-w-md" labelledBy="note-delete-title">
        <p className="leading-8 text-(--color-muted)">
          هتتحذف «{noteToDelete?.title}» نهائيًا ومش هتقدر ترجّعها.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={confirmDelete}
            className="rounded-xl bg-red-500 px-6 py-3 font-bold text-white transition hover:bg-red-600"
          >
            نعم، احذف
          </button>
          <button
            type="button"
            onClick={() => setDeleteId(null)}
            className="rounded-xl border border-(--color-border) px-6 py-3 font-bold text-(--color-muted) transition hover:bg-(--color-primary-soft)"
          >
            إلغاء
          </button>
        </div>
      </Modal>
    </main>
  );
}