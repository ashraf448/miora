

import { useEffect, useMemo, useRef, useState } from "react";
import ReactMarkdown from "react-markdown";
import { Link } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { LuLeaf, LuPin, LuPinOff, LuPencil, LuTrash2, LuCheck, LuX } from "react-icons/lu";
import { FaArrowLeftLong, FaPhone } from "react-icons/fa6";
import { starterQuestions } from "../../data/assistant";
import useDocumentTitle from "../../hooks/useDocumentTitle";
import useLocalStorage from "../../hooks/useLocalStorage";

// the chat title is the first 3 words of the first user message
const titleOf = (list) => (list.find((m) => m.role === "user")?.text ?? "").trim().split(/\s+/).slice(0, 3).join(" ");

const makeId = () => `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;

function TypingDots() {
  return (
    <div className="flex items-center gap-1.5 px-1 py-1" role="status" aria-label="المساعد يكتب">
      {[0, 150, 300].map((d) => (
        <span
          key={d}
          className="animate-typing-dot h-2 w-2 rounded-full bg-(--color-primary)"
          style={{ "--delay": `${d}ms` }}
        />
      ))}
    </div>
  );
}

function Message({ m }) {
  const isUser = m.role === "user";
  return (
    <motion.li
      layout="position"
      initial={{ opacity: 0, y: 14, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.3 }}
      className={`flex w-full min-w-0 ${isUser ? "justify-start" : "justify-end"}`}
    >
      <div
        className={`w-fit min-w-0 max-w-[88%] rounded-2xl px-4 py-3 text-base leading-8 sm:max-w-[75%] ${isUser
          ? "rounded-ss-md bg-(--color-primary) text-white"
          : m.crisis
            ? "rounded-se-md border border-red-200 bg-red-50 text-(--color-ink)"
            : "rounded-se-md bg-(--color-background) text-(--color-ink)"
          }`}
      >
        {m.role === "assistant" ? (
          <div className="[overflow-wrap:anywhere] [&_p]:mb-3 [&_ul]:list-disc [&_ol]:list-decimal [&_ul]:ps-5 [&_ol]:ps-5 [&_li]:mb-2 [&_strong]:font-bold [&_h1]:font-bold [&_h2]:font-bold [&_h3]:font-bold [&_a]:underline">
            <ReactMarkdown>
              {m.text.replace(/\s*\[\d+(?:\s*[,،-]\s*\d+)*\]/g, "")}
            </ReactMarkdown>
          </div>
        ) : (
          <p className="whitespace-pre-wrap [overflow-wrap:anywhere]">
            {m.text}
          </p>
        )}

        {false && m.sources?.length > 0 && !m.crisis && (
          <div className="mt-4 border-t border-(--color-border) pt-3">
            <h4 className="mb-2 text-sm font-bold">
              المصادر والمراجع
            </h4>

            <ul className="space-y-2 text-sm">
              {m.sources.map((source, index) => (
                <li key={index} className="[overflow-wrap:anywhere]">
                  {source.url && /^https?:\/\//i.test(source.url) ? (
                    <a
                      href={source.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-(--color-primary) hover:underline"
                    >
                      {index + 1}. {source.title || source.url}
                    </a>
                  ) : (
                    <span>
                      {index + 1}. {source.title || source.source || "مصدر"}
                    </span>
                  )}
                </li>
              ))}
            </ul>
          </div>
        )}
        {m.tips?.length > 0 && (
          <ul className="mt-3 space-y-2 text-[15px] leading-7">
            {m.tips.map((t) => (
              <li key={t} className="flex items-start gap-2">
                <span aria-hidden="true" className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-(--color-primary)" />
                <span className="min-w-0 [overflow-wrap:anywhere]">{t}</span>
              </li>
            ))}
          </ul>
        )}

        {m.crisis && (
          <a
            href="tel:123"
            className="mt-3 inline-flex items-center gap-2 rounded-xl bg-red-500 px-4 py-2 text-sm font-bold text-white"
          >
            <FaPhone /> اتصل بالإسعاف 123
          </a>
        )}

        {m.links?.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-2">
            {m.links.map((l) => (
              <Link
                key={l.to}
                to={l.to}
                className="rounded-full border border-(--color-border) bg-white px-3 py-1.5 text-sm font-medium text-(--color-primary) transition hover:border-(--color-primary)"
              >
                {l.label}
              </Link>
            ))}
          </div>
        )}
      </div>
    </motion.li>
  );
}

export default function Ai() {
  useDocumentTitle("المساعد الذكي");

  const [message, setMessage] = useState("");
  // conversations live in this browser so the user can come back to them
  const [chats, setChats] = useLocalStorage("miora-ai-chats", []);
  const [activeId, setActiveId] = useLocalStorage("miora-ai-active", null);
  const [typing, setTyping] = useState(false);
  const scrollRef = useRef(null);
  const requestRef = useRef(null);
  const activeRef = useRef(activeId);
  const active = chats.find((c) => c.id === activeId);
  const messages = useMemo(() => active?.messages ?? [], [active]);
  const sessionRef = useRef(active?.session ?? null);

  const updateActive = (fn) => setChats((prev) => prev.map((c) => (c.id === activeRef.current ? fn(c) : c)));
  const setMessages = (next) =>
    updateActive((c) => {
      const list = typeof next === "function" ? next(c.messages) : next;
      return { ...c, messages: list, title: c.title || titleOf(list), updatedAt: Date.now() };
    });
  const setSession = (id) => {
    sessionRef.current = id;
    updateActive((c) => ({ ...c, session: id }));
  };
  const textareaRef = useRef(null);

  // تمرير تلقائي لآخر رسالة
  useEffect(() => {
    const el = scrollRef.current;
    el?.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
  }, [messages, typing]);
  // إلغاء الطلب عند مغادرة الصفحة
  useEffect(() => {
    return () => {
      requestRef.current?.abort();
      requestRef.current = null;
    };
  }, []);
  const send = async (raw) => {
    const text = raw.trim();

    if (!text || typing || requestRef.current) return;

    if (!activeRef.current) {
      const id = makeId();
      activeRef.current = id;
      setActiveId(id);
      setChats((prev) => [{ id, title: "", session: null, messages: [], updatedAt: Date.now() }, ...prev]);
    }
    if (!sessionRef.current) {
      setSession(crypto.randomUUID());
    }

    const controller = new AbortController();
    requestRef.current = controller;

    setMessages((prev) => [
      ...prev,
      { id: makeId(), role: "user", text },
    ]);

    setMessage("");
    setTyping(true);

    try {
      const response = await fetch("/ai-api/chat", {
        method: "POST",

        headers: {
          "Content-Type": "application/json",
        },

        body: JSON.stringify({
          question: text,
          session_id: sessionRef.current,
        }),

        signal: controller.signal,
      });

      if (response.status === 429) {
        setMessages((prev) => [
          ...prev,
          { id: makeId(), role: "assistant", text: "وصلت للحد اليومي من الرسائل. جرّب مرة تانية بكرة." },
        ]);
        return;
      }

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      const data = await response.json();

      if (requestRef.current !== controller) return;

      setSession(data.session_id);

      setMessages((prev) => [
        ...prev,
        {
          id: makeId(),
          role: "assistant",
          text: data.answer,
          crisis: data.route === "crisis",
          sources: data.sources || [],
        },
      ]);

    } catch (error) {
      if (
        error.name !== "AbortError" &&
        requestRef.current === controller
      ) {
        console.error("AI request failed:", error);

        setMessages((prev) => [
          ...prev,
          {
            id: makeId(),
            role: "assistant",
            text: "حدث خطأ أثناء الاتصال بالمساعد. حاول مرة أخرى.",
          },
        ]);
      }

    } finally {
      if (requestRef.current === controller) {
        requestRef.current = null;
        setTyping(false);
      }
    }
  };

  const handleSend = (e) => {
    e.preventDefault();
    send(message);
  };

  const openChat = (chat) => {
    requestRef.current?.abort();
    requestRef.current = null;

    activeRef.current = chat?.id ?? null;
    setActiveId(chat?.id ?? null);
    sessionRef.current = chat?.session ?? null;

    setMessage("");
    setTyping(false);
    textareaRef.current?.focus();
  };

  const reset = () => openChat(null);

  const [renamingId, setRenamingId] = useState(null);
  const [renameValue, setRenameValue] = useState("");
  const [deletingId, setDeletingId] = useState(null);

  const patchChat = (id, changes) => setChats((prev) => prev.map((c) => (c.id === id ? { ...c, ...changes } : c)));
  const startRename = (c) => {
    setDeletingId(null);
    setRenamingId(c.id);
    setRenameValue(c.title);
  };
  const saveRename = () => {
    const title = renameValue.trim().slice(0, 40);
    if (title) patchChat(renamingId, { title });
    setRenamingId(null);
  };
  const removeChat = (id) => {
    if (id === activeRef.current) openChat(null);
    setChats((prev) => prev.filter((c) => c.id !== id));
    setDeletingId(null);
  };

  const started = messages.length > 0;

  return (
    <main className="mx-auto w-full container px-4 py-8">
      <section
        className="grid min-w-0 overflow-hidden rounded-3xl bg-(--color-surface) shadow-(--shadow-card) md:grid-cols-[260px_minmax(0,1fr)]"
        aria-label="المساعد الذكي"
      >
        <aside data-nav-dark className="bg-(--color-sidebar) p-6 text-white">
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-white/10">
            <LuLeaf />
          </span>
          <h1 className="mt-6 text-lg font-bold">مساعد ميورا</h1>
          <p className="mt-3 text-base leading-7 text-white/70">واجهة تجريبية لتنظيم الأفكار واستكشاف خطوات عامة.</p>

          <button
            type="button"
            onClick={reset}
            className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/10 px-4 py-2.5 text-base font-medium transition hover:bg-white/20"
          >
            محادثة جديدة
          </button>

          {chats.length > 0 && (
            <nav aria-label="المحادثات السابقة" className="mt-5">
              <h2 className="mb-2 text-sm font-medium text-white/60">محادثاتك السابقة</h2>
              <ul className="max-h-56 space-y-1 overflow-y-auto">
                {[...chats]
                  .sort((a, b) => Number(!!b.pinned) - Number(!!a.pinned) || b.updatedAt - a.updatedAt)
                  .map((c) => {
                    const iconBtn =
                      "grid h-7 w-7 shrink-0 place-items-center rounded-md text-white/80 transition hover:bg-white/20";
                    return (
                      <li key={c.id} className="group">
                        {renamingId === c.id ? (
                          <form
                            onSubmit={(e) => {
                              e.preventDefault();
                              saveRename();
                            }}
                            className="flex items-center gap-1"
                          >
                            <input
                              autoFocus
                              value={renameValue}
                              maxLength={40}
                              onChange={(e) => setRenameValue(e.target.value)}
                              onKeyDown={(e) => e.key === "Escape" && setRenamingId(null)}
                              aria-label="اسم المحادثة"
                              className="min-w-0 flex-1 rounded-lg bg-white/15 px-3 py-1.5 text-sm text-white outline-none focus:bg-white/25"
                            />
                            <button type="submit" aria-label="حفظ الاسم" className={iconBtn}>
                              <LuCheck />
                            </button>
                            <button type="button" aria-label="إلغاء" onClick={() => setRenamingId(null)} className={iconBtn}>
                              <LuX />
                            </button>
                          </form>
                        ) : deletingId === c.id ? (
                          <div className="flex items-center gap-1 rounded-lg bg-red-500/20 px-3 py-1.5 text-sm">
                            <span className="flex-1">حذف المحادثة؟</span>
                            <button type="button" aria-label="تأكيد الحذف" onClick={() => removeChat(c.id)} className={iconBtn}>
                              <LuCheck />
                            </button>
                            <button type="button" aria-label="إلغاء" onClick={() => setDeletingId(null)} className={iconBtn}>
                              <LuX />
                            </button>
                          </div>
                        ) : (
                          <div
                            className={`flex items-center gap-0.5 rounded-lg transition ${c.id === activeId ? "bg-white/20" : "hover:bg-white/10"
                              }`}
                          >
                            <button
                              type="button"
                              onClick={() => openChat(c)}
                              aria-current={c.id === activeId ? "true" : undefined}
                              className={`flex min-w-0 flex-1 items-center gap-1.5 px-3 py-2 text-start text-sm ${c.id === activeId ? "font-medium" : "text-white/80"
                                }`}
                            >
                              {c.pinned && <LuPin aria-label="مثبّتة" className="shrink-0 text-xs" />}
                              <span className="truncate">{c.title || "محادثة جديدة"}</span>
                            </button>
                            <span className="flex opacity-0 transition group-focus-within:opacity-100 group-hover:opacity-100 [@media(hover:none)]:opacity-100">
                              <button
                                type="button"
                                aria-label={c.pinned ? "إلغاء التثبيت" : "تثبيت"}
                                title={c.pinned ? "إلغاء التثبيت" : "تثبيت"}
                                onClick={() => patchChat(c.id, { pinned: !c.pinned })}
                                className={iconBtn}
                              >
                                {c.pinned ? <LuPinOff /> : <LuPin />}
                              </button>
                              <button type="button" aria-label="تعديل الاسم" title="تعديل الاسم" onClick={() => startRename(c)} className={iconBtn}>
                                <LuPencil />
                              </button>
                              <button
                                type="button"
                                aria-label="حذف"
                                title="حذف"
                                onClick={() => {
                                  setRenamingId(null);
                                  setDeletingId(c.id);
                                }}
                                className={iconBtn}
                              >
                                <LuTrash2 />
                              </button>
                            </span>
                          </div>
                        )}
                      </li>
                    );
                  })}
              </ul>
            </nav>
          )}

          <p className="mt-6 rounded-xl bg-white/10 p-4 text-sm leading-7 text-white/80">
            المساعد لا يقدّم تشخيصًا ولا يغني عن مختص. في الطوارئ اتصل بالإسعاف <b>123</b>، وللدعم: <b>16023</b> أو{" "}
            <b>16328</b>.
          </p>
        </aside>

        <div className="flex h-[min(40rem,82vh)] min-h-112 min-w-0 flex-col">
          <div className="flex items-center justify-between border-b border-(--color-border) px-6 py-4 text-sm">
            <h2 className="font-bold">مساحة للحوار</h2>
            <Link to="/help" className="font-medium text-(--color-primary) hover:underline">
              المساعدة والدعم
            </Link>
          </div>

          <div ref={scrollRef} className="min-w-0 flex-1 overflow-y-auto px-4 py-6 sm:px-6" aria-live="polite">
            <AnimatePresence mode="wait">
              {!started ? (
                <motion.div
                  key="welcome"
                  exit={{ opacity: 0, y: -12 }}
                  className="flex flex-col items-center justify-center py-6 text-center"
                >
                  <motion.span
                    initial={{ scale: 0.5, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ type: "spring", bounce: 0.45 }}
                    className="grid h-16 w-16 place-items-center rounded-2xl bg-(--color-primary-soft) text-3xl text-(--color-primary)"
                  >
                    <LuLeaf />
                  </motion.span>
                  <h3 className="mt-5 text-3xl font-bold md:text-4xl">أهلًا، أنا هنا لأسمعك</h3>
                  <p className="mt-4 max-w-xl text-base leading-8 text-(--color-muted)">
                    أنا هنا لمساعدتك على فهم مشاعرك واستكشاف خطوات صحية للتعامل معها. يمكنك البدء بالحديث عمّا يشغلك.
                  </p>

                  <ul className="mt-8 grid w-full gap-3 sm:grid-cols-2">
                    {starterQuestions.map((q, i) => (
                      <motion.li
                        key={q}
                        initial={{ opacity: 0, y: 16 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.15 + i * 0.07 }}
                      >
                        <button
                          type="button"
                          onClick={() => send(q)}
                          className="hover-lift flex w-full items-center justify-between gap-3 rounded-xl border border-(--color-border) bg-(--color-background) px-4 py-4 text-start text-base hover:text-(--color-primary)"
                        >
                          <span>{q}</span>
                          <FaArrowLeftLong className="shrink-0" aria-hidden="true" />
                        </button>
                      </motion.li>
                    ))}
                  </ul>
                </motion.div>
              ) : (
                <motion.ul key="chat" className="min-w-0 space-y-4" initial={false}>
                  {messages.map((m) => (
                    <Message key={m.id} m={m} />
                  ))}
                  {typing && (
                    <li className="flex justify-end">
                      <div className="rounded-2xl rounded-se-md bg-(--color-background) px-4 py-3">
                        <TypingDots />
                      </div>
                    </li>
                  )}
                </motion.ul>
              )}
            </AnimatePresence>
          </div>

          <form onSubmit={handleSend} className="border-t border-(--color-border) px-4 py-4 sm:px-6">
            <label htmlFor="chat-message" className="block text-sm text-(--color-muted)">
              اكتب ما يدور في بالك
            </label>
            <div className="mt-2 flex items-center gap-3">
              <textarea
                id="chat-message"
                ref={textareaRef}
                autoFocus
                rows={1}
                value={message}
                maxLength={800}
                onChange={(e) => setMessage(e.target.value)}
                onKeyDown={(e) => {
                  // Enter للإرسال، Shift+Enter لسطر جديد
                  if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
                    e.preventDefault();
                    send(message);
                  }
                }}
                placeholder="اكتب رسالتك هنا..."
                className="h-12 max-h-12 min-h-12 min-w-0 flex-1 resize-none overflow-y-auto rounded-lg bg-(--color-background) p-3 text-base outline-none placeholder:text-(--color-muted) keyboard:ring-1 keyboard:ring-(--color-primary)"
              />

              <button
                type="submit"
                disabled={!message.trim() || typing}
                className="flex h-12 shrink-0 items-center gap-2 rounded-xl bg-(--color-primary) px-5 text-base font-medium text-white shadow-(--shadow-lift) transition hover:bg-(--color-primary-dark) disabled:pointer-events-none disabled:opacity-40"
              >
                إرسال
                <FaArrowLeftLong aria-hidden="true" />
              </button>
            </div>
          </form>
        </div>
      </section>
    </main>
  );
}
