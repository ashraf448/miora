import { Suspense, useEffect, useState } from "react";
import { Link, Navigate, NavLink, Outlet, useNavigate, useParams } from "react-router-dom";
import { LuLayoutDashboard, LuLogOut, LuMenu, LuUser, LuX } from "react-icons/lu";
import logo from "../../assets/images/miora.webp";
import PageLoader from "../../common/PageLoader";
import ErrorPage from "../../common/ErrorPage/ErrorPage";
import useAuth from "../../zustand/AuthSlice";
import { resourceList, resources } from "./resources";

const navLinks = [{ to: "/admin", label: "لوحة التحكم", icon: LuLayoutDashboard, end: true }, ...resourceList.map(({ path, title, icon }) => ({ to: `/admin/${path}`, label: title, icon }))];

function SidebarLink({ to, label, icon: Icon, end, onClick }) {
  return (
    <NavLink
      to={to}
      end={end}
      onClick={onClick}
      className={({ isActive }) =>
        `flex shrink-0 items-center gap-3 whitespace-nowrap rounded-xl px-4 py-3 text-[15px] transition ${isActive ? "bg-(--color-primary) font-bold text-white" : "text-white/70 hover:bg-white/10 hover:text-white"}`
      }
    >
      <Icon className="text-xl" />
      {label}
    </NavLink>
  );
}

export default function AdminLayout() {
  const { resource } = useParams();
  const navigate = useNavigate();
  const currentUser = useAuth((s) => s.currentUser);
  const avatar = useAuth((s) => s.currentUser?.avatar);
  const pending = useAuth((s) => s.isPendingCurrentUser);
  const logout = useAuth((s) => s.logoutHandler);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e) => e.key === "Escape" && setMenuOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [menuOpen]);

  if (pending) return null;
  if (!currentUser) return <Navigate to="/login" replace state={{ from: "/admin" }} />;
  if (currentUser.role !== "admin") return <Navigate to="/" replace />;
  if (resource && !resources[resource]) return <ErrorPage notFound />;

  const signOut = () => {
    logout();
    navigate("/", { replace: true });
  };

  return (
    <div className="flex min-h-screen flex-col lg:flex-row">
      <header className="flex items-center justify-between bg-(--color-sidebar) px-4 py-3 lg:hidden">
        <img src={logo} alt="ميورا" width="48" height="48" className="h-12 w-12 brightness-0 invert" />
        <button type="button" onClick={() => setMenuOpen(true)} aria-label="فتح القائمة" className="cursor-pointer rounded-xl p-2.5 text-2xl text-white transition hover:bg-white/10">
          <LuMenu />
        </button>
      </header>

      {menuOpen && <div onClick={() => setMenuOpen(false)} className="fixed inset-0 z-40 bg-black/50 lg:hidden" />}

      <aside
        className={`fixed inset-y-0 start-0 z-50 flex w-72 flex-col gap-2 overflow-y-auto bg-(--color-sidebar) px-5 py-7 transition-transform duration-300 lg:sticky lg:top-0 lg:h-screen lg:w-[280px] lg:shrink-0 ${
          menuOpen ? "translate-x-0" : "max-lg:ltr:-translate-x-full max-lg:rtl:translate-x-full"
        }`}
      >
        <div className="mb-3 flex items-start justify-between px-2">
          <div className="flex items-center gap-3">
            <img src={logo} alt="ميورا" width="56" height="56" className="h-14 w-14 brightness-0 invert opacity-80" />
            <p className="text-[15px] font-bold text-white/80">لوحة الإدارة</p>
          </div>
          <button type="button" onClick={() => setMenuOpen(false)} aria-label="إغلاق القائمة" className="cursor-pointer rounded-xl p-2 text-xl text-white/70 transition hover:bg-white/10 hover:text-white lg:hidden">
            <LuX />
          </button>
        </div>
        <nav aria-label="لوحة الإدارة" className="flex flex-col gap-2">
          {navLinks.map((link) => (
            <SidebarLink key={link.to} {...link} onClick={() => setMenuOpen(false)} />
          ))}
        </nav>
        <div className="mt-auto space-y-1 pt-6">
          <div className="flex items-center gap-3 rounded-[14px] bg-white/8 p-3">
            <span className="grid h-10 w-10 shrink-0 place-items-center overflow-hidden rounded-full bg-(--color-primary) text-sm font-bold text-white">
              {avatar ? <img src={avatar} alt="" className="h-full w-full object-cover" /> : currentUser.firstName?.[0]}
            </span>
            <div>
              <p className="text-sm font-bold text-white">
                {currentUser.firstName} {currentUser.lastName}
              </p>
              <p className="text-xs text-white/65">مدير النظام</p>
            </div>
          </div>
          <Link to="/account" className="flex w-full items-center gap-2 px-3 py-2 text-[13px] text-white/70 transition hover:text-white">
            <LuUser />
            العودة إلى صفحتي
          </Link>
          <button type="button" onClick={signOut} className="flex w-full cursor-pointer items-center gap-2 px-3 py-2 text-[13px] text-white/70 transition hover:text-white">
            <LuLogOut />
            تسجيل الخروج
          </button>
        </div>
      </aside>

      <main className="min-w-0 flex-1 bg-(--color-background) p-5 md:p-8">
        <Suspense fallback={<PageLoader compact />}>
          <Outlet context={resources[resource]} />
        </Suspense>
      </main>
    </div>
  );
}
