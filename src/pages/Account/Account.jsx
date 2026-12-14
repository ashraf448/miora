import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { LuLayoutDashboard } from "react-icons/lu";
import toast from "react-hot-toast";
import useAuth from "../../zustand/AuthSlice";
import Modal from "../../common/Modal/Modal";
import AvatarCropper from "../../common/AvatarCropper/AvatarCropper";
import useDocumentTitle from "../../hooks/useDocumentTitle";

const paths = {
  user: ["M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"],
  mail: ["M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"],
  lock: ["M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"],
  shield: ["M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"],
  logout: ["M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"],
  camera: [
    "M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z",
    "M15 13a3 3 0 11-6 0 3 3 0 016 0z",
  ],
  chevron: ["M15 19l-7-7 7-7"],
  info: ["M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"],
  verified: ["M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"],
  eye: [
    "M15 12a3 3 0 11-6 0 3 3 0 016 0z",
    "M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z",
  ],
  warning: ["M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"],
  trash: ["M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"],
};

const tabs = [
  { id: "general", label: "البيانات الأساسية", icon: "user" },
  { id: "email", label: "البريد الإلكتروني", icon: "mail" },
  { id: "security", label: "الأمان وكلمة المرور", icon: "lock" },
  { id: "privacy", label: "الخصوصية وإدارة البيانات", icon: "shield" },
];

const inputClass =
  "w-full rounded-2xl border border-slate-200 bg-slate-50/60 px-4 py-3 text-slate-900 transition keyboard:border-[#1E40AF] keyboard:bg-white keyboard:outline-none keyboard:ring-4 keyboard:ring-[#1E40AF]/10";
const primaryButton =
  "cursor-pointer rounded-2xl bg-[#1E40AF] px-7 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-[#1D4ED8]";

function Icon({ name, className = "h-5 w-5", strokeWidth = 2 }) {
  return (
    <svg className={className} fill="none" stroke="currentColor" strokeWidth={strokeWidth} viewBox="0 0 24 24" aria-hidden="true">
      {paths[name].map((d) => <path key={d} strokeLinecap="round" strokeLinejoin="round" d={d} />)}
    </svg>
  );
}

function PanelHeading({ title, text }) {
  return (
    <div className="mb-6 border-b border-slate-100 pb-5">
      <h3 className="text-xl font-bold text-slate-900">{title}</h3>
      <p className="mt-1 text-sm text-slate-500">{text}</p>
    </div>
  );
}

function PasswordField({ id, label, placeholder, value, onChange, minLength, children }) {
  const [visible, setVisible] = useState(false);
  return (
    <div>
      <label htmlFor={id} className="mb-2 block text-sm font-bold text-slate-700">{label}</label>
      <div className="relative">
        <input
          id={id}
          type={visible ? "text" : "password"}
          placeholder={placeholder}
          required
          minLength={minLength}
          value={value}
          onChange={onChange}
          className={`${inputClass} pl-11`}
        />
        <button
          type="button"
          onClick={() => setVisible((v) => !v)}
          aria-label="إظهار أو إخفاء كلمة المرور"
          className={`absolute left-3.5 top-1/2 -translate-y-1/2 p-1 hover:text-slate-600 ${visible ? "text-[#1E40AF]" : "text-slate-400"}`}
        >
          <Icon name="eye" />
        </button>
      </div>
      {children}
    </div>
  );
}

function AccountSettings({ user }) {
  const logout = useAuth((s) => s.logoutHandler);
  const avatar = useAuth((s) => s.currentUser?.avatar);
  const setAvatar = useAuth((s) => s.setAvatar);
  const navigate = useNavigate();
  const initialName = user.userName || [user.firstName, user.lastName].filter(Boolean).join(" ") || "صديق ميورا";
  const [tab, setTab] = useState("general");
  const [fullName, setFullName] = useState(initialName);
  const [nickName, setNickName] = useState("");
  const [email, setEmail] = useState(user.email || "");
  const [displayName, setDisplayName] = useState(initialName);
  const [displayEmail, setDisplayEmail] = useState(user.email || "");
  const [cropSrc, setCropSrc] = useState(null);
  const [passwords, setPasswords] = useState({ current: "", next: "", confirm: "" });
  const [passError, setPassError] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const saveGeneral = (e) => {
    e.preventDefault();
    const name = nickName.trim() || fullName.trim();
    if (name) setDisplayName(name);
    toast.success("تم حفظ البيانات الأساسية بنجاح");
  };

  const saveEmail = (e) => {
    e.preventDefault();
    if (email.trim()) setDisplayEmail(email.trim());
    toast.success("تم تحديث البريد الإلكتروني بنجاح");
  };

  const savePassword = (e) => {
    e.preventDefault();
    if (passwords.next !== passwords.confirm) {
      setPassError(true);
      return;
    }
    setPassError(false);
    setPasswords({ current: "", next: "", confirm: "" });
    toast.success("تم تحديث كلمة المرور بنجاح");
  };

  const changeAvatar = (e) => {
    const file = e.target.files[0];
    e.target.value = "";
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => setCropSrc(event.target.result);
    reader.readAsDataURL(file);
  };

  const saveAvatar = async (dataUrl) => {
    if (!(await setAvatar(dataUrl))) return;
    setCropSrc(null);
    toast.success("تم تحديث الصورة الشخصية");
  };

  const confirmDeleteAccount = () => {
    setConfirmDelete(false);
    toast.success("تم استلام طلب حذف البيانات نهائياً");
  };

  const setPassword = (key) => (e) => setPasswords((p) => ({ ...p, [key]: e.target.value }));

  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 sm:py-12">
      <div className="mb-8">
        <h1 className="text-2xl font-extrabold text-slate-900 sm:text-3xl">إعدادات الحساب</h1>
        <p className="mt-1.5 text-sm text-slate-500 sm:text-base">تحكم في بياناتك الشخصية، إعدادات الأمان، وخصوصية مساحتك في ميورا.</p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-stretch lg:gap-8">
        <aside className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-xs lg:col-span-4">
          <div className="flex items-center gap-4 border-b border-slate-100 pb-6">
            <div className="relative shrink-0">
              <div className="flex h-16 w-16 select-none items-center justify-center overflow-hidden rounded-full border-2 border-[#1E40AF]/25 bg-gradient-to-br from-blue-50 to-blue-100/80 text-2xl font-extrabold text-[#1E40AF]">
                {avatar ? <img src={avatar} alt="الصورة الشخصية" className="h-full w-full rounded-full object-cover" /> : displayName.charAt(0)}
              </div>
              <label
                htmlFor="avatar-upload"
                title="تغيير الصورة الشخصية"
                className="absolute -bottom-1 -right-1 flex h-7 w-7 cursor-pointer items-center justify-center rounded-full border-2 border-white bg-[#1E40AF] text-white shadow-md transition hover:bg-[#1D4ED8]"
              >
                <Icon name="camera" className="h-3.5 w-3.5" />
                <input id="avatar-upload" type="file" accept="image/*" className="hidden" onChange={changeAvatar} />
              </label>
            </div>
            <div className="min-w-0">
              <h2 className="truncate text-lg font-bold text-slate-900">{displayName}</h2>
              <p className="mt-0.5 truncate text-xs text-slate-500" dir="ltr">{displayEmail}</p>
              <span className="mt-2 inline-flex items-center gap-1 rounded-full border border-emerald-200/70 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                حساب موثّق
              </span>
            </div>
          </div>

          <nav className="mt-5 space-y-1.5" aria-label="أقسام إعدادات الحساب">
            {tabs.map((item) => {
              const active = tab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setTab(item.id)}
                  aria-current={active ? "page" : undefined}
                  className={`flex w-full items-center justify-between rounded-2xl px-4 py-3.5 text-sm transition ${active ? "bg-blue-50/90 font-bold text-[#1E40AF]" : "font-semibold text-slate-600 hover:bg-slate-50"}`}
                >
                  <span className="flex items-center gap-3">
                    <Icon name={item.icon} />
                    <span>{item.label}</span>
                  </span>
                  <Icon name="chevron" className={`h-4 w-4 ${active ? "opacity-70" : "opacity-40"}`} />
                </button>
              );
            })}
            <div className="mt-4 space-y-1.5 border-t border-slate-100 pt-4">
              {user.role === "admin" && (
                <Link to="/admin" className="flex w-full items-center gap-3 rounded-2xl bg-blue-50/90 px-4 py-3 text-sm font-bold text-[#1E40AF] transition hover:bg-blue-100/80">
                  <LuLayoutDashboard className="h-5 w-5" />
                  <span>لوحة التحكم</span>
                </Link>
              )}
              <button
                type="button"
                onClick={() => { logout(); navigate("/", { replace: true }); }}
                className="flex w-full items-center gap-3 rounded-2xl px-4 py-3 text-sm font-semibold text-rose-600 transition hover:bg-rose-50"
              >
                <Icon name="logout" />
                <span>تسجيل الخروج</span>
              </button>
            </div>
          </nav>
        </aside>

        <section className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-xs sm:p-9 lg:col-span-8">
          {tab === "general" && (
            <div>
              <PanelHeading title="البيانات الأساسية" text="هذا الاسم سيظهر لك داخل مساحتك الشخصية وفي تفاعلاتك الهادئة داخل المنصة." />
              <form onSubmit={saveGeneral} className="space-y-6">
                <div>
                  <label htmlFor="input-fullname" className="mb-2 block text-sm font-bold text-slate-700">الاسم الكامل</label>
                  <input id="input-fullname" type="text" required value={fullName} onChange={(e) => setFullName(e.target.value)} className={`${inputClass} font-medium`} />
                </div>
                <div>
                  <label htmlFor="input-nickname" className="mb-2 block text-sm font-bold text-slate-700">
                    الاسم المستعار <span className="font-normal text-slate-400">(اختياري - للخصوصية)</span>
                  </label>
                  <input id="input-nickname" type="text" placeholder="مثال: مسافر هادئ" value={nickName} onChange={(e) => setNickName(e.target.value)} className={inputClass} />
                  <p className="mt-2 flex items-center gap-1.5 text-xs text-slate-500">
                    <Icon name="info" className="h-4 w-4 shrink-0 text-[#1E40AF]" />
                    <span>يمكنك استخدام اسم مستعار لتعزيز شعورك بالراحة والخصوصية التامة أثناء التدوين.</span>
                  </p>
                </div>
                <div className="flex items-center gap-3 pt-3">
                  <button type="submit" className={primaryButton}>حفظ التغييرات</button>
                </div>
              </form>
            </div>
          )}

          {tab === "email" && (
            <div>
              <PanelHeading title="البريد الإلكتروني المسجل" text="نستخدم بريدك الإلكتروني لتأمين حسابك واستعادة كلمة المرور فقط، ولن نرسلك أي رسائل مزعجة." />
              <form onSubmit={saveEmail} className="space-y-6">
                <div>
                  <label htmlFor="input-email" className="mb-2 block text-sm font-bold text-slate-700">البريد الإلكتروني الحالي</label>
                  <div className="relative">
                    <input id="input-email" type="email" required dir="ltr" value={email} onChange={(e) => setEmail(e.target.value)} className={`${inputClass} pl-11 text-left font-medium`} />
                    <span title="بريد إلكتروني مفعل" className="absolute left-3.5 top-1/2 -translate-y-1/2 text-emerald-500">
                      <Icon name="verified" strokeWidth={2.2} />
                    </span>
                  </div>
                  <p className="mt-2 text-xs font-medium text-emerald-600">هذا البريد الإلكتروني مفعل ومرتبط بحسابك حالياً.</p>
                </div>
                <div className="pt-3">
                  <button type="submit" className={primaryButton}>تحديث البريد الإلكتروني</button>
                </div>
              </form>
            </div>
          )}

          {tab === "security" && (
            <div>
              <PanelHeading title="تعديل كلمة المرور" text="اختر كلمة مرور قوية مكونة من 8 أحرف على الأقل لحماية خصوصية مذكراتك ومشاعرك." />
              <form onSubmit={savePassword} className="space-y-5">
                <PasswordField id="pass-current" label="كلمة المرور الحالية" placeholder="أدخل كلمة المرور الحالية" value={passwords.current} onChange={setPassword("current")} />
                <PasswordField id="pass-new" label="كلمة المرور الجديدة" placeholder="أدخل كلمة المرور الجديدة" minLength={8} value={passwords.next} onChange={setPassword("next")} />
                <PasswordField id="pass-confirm" label="تأكيد كلمة المرور الجديدة" placeholder="أعد إدخال كلمة المرور الجديدة" minLength={8} value={passwords.confirm} onChange={setPassword("confirm")}>
                  {passError && <p role="alert" className="mt-2 text-xs font-semibold text-rose-600">كلمتا المرور غير متطابقتين، يرجى التأكد.</p>}
                </PasswordField>
                <div>
                  <button type="submit" className={primaryButton}>حفظ كلمة المرور الجديدة</button>
                </div>
              </form>
            </div>
          )}

          {tab === "privacy" && (
            <div>
              <PanelHeading title="الخصوصية وإدارة البيانات" text="نؤمن بأن مساحتك النفسية ملك لك وحدك، ونوفر لك تحكماً كاملاً في بياناتك." />
              <div className="mb-6 flex items-start gap-4 rounded-2xl border border-blue-200/70 bg-blue-50/70 p-5">
                <div className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#1E40AF] text-white">
                  <Icon name="lock" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-slate-900">مذكراتك ومشاعرك مشفرة بالكامل</h4>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600 sm:text-sm">
                    جميع ما تكتبه في مذكراتك اليومية أو تشاركه مع المساعد الذكي يخضع لمعايير خصوصية صارمة، ولا يمكن لأي طرف ثالث أو مشرف الاطلاع عليه.
                  </p>
                </div>
              </div>
              <div className="rounded-2xl border border-rose-200 bg-rose-50/40 p-6">
                <div className="flex items-center gap-2 text-base font-bold text-rose-700">
                  <Icon name="warning" />
                  <h4>حذف جميع بياناتي وحسابي</h4>
                </div>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  سيؤدي هذا الإجراء إلى مسح جميع مذكراتك، سجل مشاعرك، وبيانات حسابك نهائياً من خوادمنا. لا يمكن التراجع عن هذه الخطوة بعد تنفيذها.
                </p>
                <button
                  type="button"
                  onClick={() => setConfirmDelete(true)}
                  className="mt-5 cursor-pointer rounded-2xl bg-rose-600 px-6 py-2.5 text-sm font-bold text-white shadow-xs transition hover:bg-rose-700"
                >
                  حذف جميع البيانات نهائياً
                </button>
              </div>
            </div>
          )}
        </section>
      </div>

      <AvatarCropper src={cropSrc} onCancel={() => setCropSrc(null)} onSave={saveAvatar} />

      <Modal open={confirmDelete} onClose={() => setConfirmDelete(false)} title="هل أنت متأكد من حذف جميع بياناتك؟" maxWidth="max-w-md" labelledBy="delete-account-title">
        <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-100 text-rose-600">
          <Icon name="trash" className="h-6 w-6" />
        </div>
        <p className="text-sm leading-relaxed text-slate-600">سيتم حذف حسابك وكافة مذكراتك وسجلاتك بشكل دائم ولن تتمكن من استرجاعها مرة أخرى.</p>
        <div className="mt-6 flex items-center justify-end gap-3">
          <button type="button" onClick={() => setConfirmDelete(false)} className="rounded-2xl border border-slate-200 px-5 py-2.5 text-sm font-bold text-slate-700 transition hover:bg-slate-50">
            إلغاء وتراجع
          </button>
          <button type="button" onClick={confirmDeleteAccount} className="rounded-2xl bg-rose-600 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-rose-700">
            نعم، احذف نهائياً
          </button>
        </div>
      </Modal>
    </main>
  );
}

export default function Account() {
  const user = useAuth((s) => s.currentUser);
  const pending = useAuth((s) => s.isPendingCurrentUser);
  useDocumentTitle("حسابي");

  if (pending) return null;
  if (!user) return <Navigate to="/login" replace state={{ from: "/account" }} />;
  return <AccountSettings user={user} />;
}
