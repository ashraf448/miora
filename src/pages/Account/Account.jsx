import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import useAuth from "../../zustand/AuthSlice";
import Modal from "../../common/Modal/Modal";
import { getAssessment, getCompletionCount } from "../../data/assessments";
import useLocalStorage from "../../hooks/useLocalStorage";
import useDocumentTitle from "../../hooks/useDocumentTitle";
import "./Account.css";

const icon = (name) => `/images/account/${name}.svg`;
const spaces = [
  { to: "/journal?new=1", icon: "2fbbb", label: "مذكراتي", title: "اكتب ما يدور بداخلك" },
  { to: "/relax", icon: "75654", label: "تمارين الاسترخاء", title: "خذ دقيقة للتنفس" },
  { to: "/awareness", icon: "5852f", label: "المحتوى التوعوي", title: "اقرأ شيئًا مفيدًا" },
  { to: "/assessments", icon: "264bf", label: "التقييمات الذاتية", title: "تأمل في حالتك" },
];

function Icon({ name, className = "" }) {
  return <span className={`account-icon ${className}`}><img src={icon(name)} alt="" /></span>;
}

export default function Account() {
  const user = useAuth((s) => s.currentUser);
  const pending = useAuth((s) => s.isPendingCurrentUser);
  const logout = useAuth((s) => s.logoutHandler);
  const [notes] = useLocalStorage("miora-journal-notes", []);
  const [activity] = useLocalStorage("miora-relax-activity", { breathing: {} });
  const [assessments] = useLocalStorage("miora-assessments", {});
  const [thoughtResult, setThoughtResult] = useLocalStorage("miora-thought-result", null);
  const [showThought, setShowThought] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleteMessage, setDeleteMessage] = useState("");
  const navigate = useNavigate();
  useDocumentTitle("حسابي");

  if (pending) return null;
  if (!user) return <Navigate to="/login" replace state={{ from: "/account" }} />;
  const name = user.userName || [user.firstName, user.lastName].filter(Boolean).join(" ") || "صديق ميورا";
  const count = Array.isArray(notes) ? notes.length : 0;
  const latestNote = Array.isArray(notes)
    ? notes.filter((note) => note?.updatedAt && !Number.isNaN(Date.parse(note.updatedAt)))
      .reduce((latest, note) => !latest || Date.parse(note.updatedAt) > Date.parse(latest.updatedAt) ? note : latest, null)
    : null;
  const assessmentCount = Object.entries(assessments || {}).reduce(
    (total, [id, entry]) => total + (getAssessment(id) ? getCompletionCount(entry) : 0),
    0
  );
  const breathing = activity?.breathing || {};
  const breathingCount = ["calm", "box", "478"].reduce((total, id) => total + (Number(breathing[id]) || 0), 0);
  const formatDate = (date) => new Date(date).toLocaleDateString("ar-EG", { year: "numeric", month: "long", day: "numeric" });

  const deleteThought = () => {
    try {
      localStorage.removeItem("miora-thought-result");
      setThoughtResult(null);
      setShowThought(false);
      setConfirmDelete(false);
      setDeleteMessage("تم حذف النتيجة من هذا المتصفح.");
    } catch {
      setConfirmDelete(false);
      setDeleteMessage("تعذّر حذف النتيجة. حاول مرة أخرى.");
    }
  };

  return (
    <main className="account-page">
      <section className="account-hero">
        <div className="account-hero-copy">
          <p>مساحتك في ميورا</p>
          <h1>أهلًا بك، خذ وقتك هنا</h1>
          <div>هذه مساحتك لمتابعة خطواتك الصغيرة والعودة إلى الأدوات التي تدعمك، بهدوء ومن دون مقارنة.</div>
          <div className="account-hero-actions">
            <Link to="/journal?new=1" className="account-button account-button-white"><img src={icon("6d96e")} alt="" /> اكتب ملاحظة</Link>
            <Link to="/relax" className="account-button account-button-glass">تمرين هادئ</Link>
          </div>
        </div>
        <div className="account-hero-art" aria-hidden="true"><div><img src={icon("leaf")} alt="" /></div></div>
      </section>
      <div className="account-layout">
        <aside className="account-panel account-sidebar">
          <div className="account-identity"><Icon name="a544b" /><div><h2>{name}</h2><p>مساحة محلية على هذا الجهاز</p></div></div>
          <div className="account-privacy"><img src={icon("01556")} alt="" /><div><strong>خصوصيتك أولًا</strong><p>المذكرات والنتائج محفوظة حاليًا في هذا المتصفح. تسجيل الخروج لا يمسحها، وقد يراها مستخدم آخر للمتصفح. حذف بيانات المتصفح قد يمسحها.</p></div></div>
          <button type="button" className="account-logout" onClick={() => { logout(); navigate("/", { replace: true }); }}>تسجيل الخروج <span aria-hidden="true">‹</span></button>
        </aside>
        <div className="account-main">
          <section className="account-panel account-overview">
            <div className="account-section-heading"><div><p>نظرة عامة</p><h2>خطواتك حتى الآن</h2></div><small>لا توجد أهداف إلزامية هنا</small></div>
            <div className="account-stats">
              <Link to="/journal" className="account-stat account-stat-wide">
                <div className="account-stat-top"><Icon name="02073" /><div><strong>{count || "—"}</strong><p>ملاحظة محفوظة</p></div></div>
                {count === 0 && <small>لم تكتب ملاحظة بعد</small>}
                <span className="account-stat-action">عرض المذكرات ←</span>
              </Link>
              <Link to="/relax" className="account-stat">
                <div className="account-stat-top"><Icon name="b2ba3" className="account-icon-green" /><div><strong>{breathingCount || "—"}</strong><p>جلسات تنفس</p></div></div>
                <small>{breathingCount ? `هادئ: ${breathing.calm || 0} · مربّع: ${breathing.box || 0} · 4-7-8: ${breathing["478"] || 0}` : "لم تبدأ بعد"}</small>
                <span className="account-stat-action">تمارين التنفس ←</span>
              </Link>
              <Link to="/assessments" className="account-stat">
                <div className="account-stat-top"><Icon name="96e53" className="account-icon-purple" /><div><strong>{assessmentCount || "—"}</strong><p>تقييمات ذاتية</p></div></div>
                <small>{assessmentCount ? "عدد مرات إكمال التقييمات على هذا الجهاز" : "لم تُجرِ تقييمًا بعد"}</small>
                <span className="account-stat-action">التقييمات الذاتية ←</span>
              </Link>
            </div>
          </section>
          <section className="account-prompt"><Icon name="9cdce" /><div><p>خطوة لطيفة مقترحة</p><h2>تحدّي الفكرة</h2><span>خذ لحظة لفحص فكرة تشغلك والوصول لجملة أهدى.</span></div><Link to="/relax?tab=challenge" className="account-button account-button-white">ابدأ التحدي</Link></section>
          <section className="account-panel account-recent">
            <div className="account-section-heading"><div><p>على هذا الجهاز</p><h2>آخر ما حفظته</h2></div></div>
            <div className="account-recent-box">
              <Icon name="28968" />
              <div><strong>{latestNote ? "آخر ملاحظة" : "لا توجد ملاحظات محفوظة"}</strong><p>{latestNote ? `آخر تعديل: ${formatDate(latestNote.updatedAt)}` : "ابدأ بأول ملاحظة عندما تكون مستعدًا."}</p></div>
              <Link to={latestNote ? `/journal?note=${encodeURIComponent(latestNote.id)}` : "/journal?new=1"} className="account-button account-button-outline">{latestNote ? "المذكرات" : "اكتب الآن"}</Link>
            </div>
            <div className="account-recent-box">
              <Icon name="96e53" />
              <div><strong>{thoughtResult?.savedAt && !Number.isNaN(Date.parse(thoughtResult.savedAt)) ? "آخر نتيجة لتحدّي الفكرة" : "لا توجد نتيجة محفوظة"}</strong><p>{thoughtResult?.savedAt && !Number.isNaN(Date.parse(thoughtResult.savedAt)) ? `حُفظت في ${formatDate(thoughtResult.savedAt)}` : "يمكنك اختيار حفظ النتيجة بعد إكمال التحدي."}</p></div>
              {thoughtResult?.savedAt && <button type="button" className="account-button account-button-outline" aria-expanded={showThought} aria-controls="thought-result" onClick={() => setShowThought((show) => !show)}>{showThought ? "إخفاء" : "عرض"}</button>}
            </div>
            {thoughtResult && (
              <div id="thought-result" hidden={!showThought} className="mt-4 rounded-xl bg-(--color-background) p-4">
                <p className="text-sm text-(--color-muted)">الفكرة</p><p className="mt-1 whitespace-pre-wrap wrap-break-word">{thoughtResult.thought}</p>
                <p className="mt-4 text-sm text-(--color-muted)">الجملة الأهدى</p><p className="mt-1 whitespace-pre-wrap wrap-break-word">{thoughtResult.reframe}</p>
                <button type="button" onClick={() => { setDeleteMessage(""); setConfirmDelete(true); }} className="mt-4 font-bold text-red-600 hover:underline">حذف النتيجة المحفوظة</button>
              </div>
            )}
            <p role="status" className="mt-3 text-sm text-(--color-muted)">{deleteMessage}</p>
          </section>
        </div>
      </div>
      <Modal open={confirmDelete} onClose={() => setConfirmDelete(false)} title="حذف النتيجة المحفوظة؟" maxWidth="max-w-md" labelledBy="delete-thought-title">
        <p className="leading-8 text-(--color-muted)">هتتحذف نتيجة تحدّي الفكرة من هذا المتصفح، ومش هتقدر ترجعها.</p>
        <div className="mt-6 flex flex-wrap gap-3">
          <button type="button" onClick={deleteThought} className="rounded-xl bg-red-600 px-5 py-3 font-bold text-white hover:bg-red-700">نعم، احذف</button>
          <button type="button" onClick={() => setConfirmDelete(false)} className="rounded-xl border border-(--color-border) px-5 py-3 font-bold">إلغاء</button>
        </div>
      </Modal>
      <section className="account-spaces"><div className="account-section-heading"><div><p>اختر ما يناسب لحظتك</p><h2>مساحات قد تساعدك الآن</h2></div></div><div className="account-spaces-grid">{spaces.map((space) => <Link key={space.to} to={space.to} className="account-space"><Icon name={space.icon} /><div><small>{space.label}</small><strong>{space.title}</strong></div><span aria-hidden="true">‹</span></Link>)}</div></section>
      <div className="account-disclaimer"><p>ميورا مساحة تعليمية داعمة، وليست بديلًا عن التشخيص أو العلاج المتخصص.</p><Link to="/help">المساعدة والدعم ←</Link></div>
    </main>
  );
}
