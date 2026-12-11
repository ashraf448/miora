

import { useEffect, useRef, useState } from "react";
import ReactMarkdown from "react-markdown";
import { Link } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { LuLeaf } from "react-icons/lu";
import { FaArrowLeftLong, FaPhone } from "react-icons/fa6";
import { starterQuestions } from "../../data/assistant";
import useDocumentTitle from "../../hooks/useDocumentTitle";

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
            <ReactMarkdown>{m.text}</ReactMarkdown>
          </div>
        ) : (
          <p className="whitespace-pre-wrap [overflow-wrap:anywhere]">
            {m.text}
          </p>
        )}

        {m.sources?.length > 0 && !m.crisis && (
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
  const [messages, setMessages] = useState([]);
  const [typing, setTyping] = useState(false);
  const scrollRef = useRef(null);
  const requestRef = useRef(null);
  const sessionRef = useRef(null);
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

    if (!sessionRef.current) {
      sessionRef.current = crypto.randomUUID();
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
          ...(import.meta.env.PROD
            ? {
              "x-demo-password":
                sessionStorage.getItem("demo_password") ||
                (() => {
                  const password = window.prompt("أدخل كلمة مرور التجربة") || "";
                  if (password) {
                    sessionStorage.setItem("demo_password", password);
                  }
                  return password;
                })(),
            }
            : {}),
        },

        body: JSON.stringify({
          question: text,
          session_id: sessionRef.current,
        }),

        signal: controller.signal,
      });

      if (response.status === 401 && import.meta.env.PROD) {
        sessionStorage.removeItem("demo_password");
        window.alert("كلمة مرور التجربة غير صحيحة، حاول مرة أخرى.");
        throw new Error("Invalid demo password");
      }

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      const data = await response.json();

      if (requestRef.current !== controller) return;

      sessionRef.current = data.session_id;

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

  const reset = () => {
    requestRef.current?.abort();
    requestRef.current = null;

    sessionRef.current = null;

    setMessages([]);
    setMessage("");
    setTyping(false);

    textareaRef.current?.focus();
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
