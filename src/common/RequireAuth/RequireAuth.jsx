import { Link, useLocation, useNavigate } from "react-router-dom";
import Modal from "../Modal/Modal";
import useAuth from "../../zustand/AuthSlice";

export default function RequireAuth({ children }) {
  const currentUser = useAuth((s) => s.currentUser);
  const pending = useAuth((s) => s.isPendingCurrentUser);
  const { pathname } = useLocation();
  const navigate = useNavigate();

  if (pending) return null;
  if (currentUser) return children;

  return (
    <>
      {children}
      <Modal open onClose={() => navigate("/")} title="سجّل دخولك للمتابعة" maxWidth="max-w-md" labelledBy="require-auth-title">
        <p className="text-(--color-muted)">هذه المساحة متاحة لأصحاب الحسابات. سجّل دخولك أو أنشئ حسابًا جديدًا للاستفادة منها.</p>
        <div className="mt-6 flex flex-col gap-3 sm:flex-row-reverse">
          <Link
            to="/login"
            state={{ from: pathname }}
            className="flex-1 rounded-xl bg-(--color-primary) px-6 py-3 text-center font-bold text-white shadow-(--shadow-lift) transition hover:bg-(--color-primary-dark)"
          >
            تسجيل الدخول
          </Link>
          <Link
            to="/register"
            state={{ from: pathname }}
            className="flex-1 rounded-xl border border-(--color-border) px-6 py-3 text-center font-bold text-(--color-ink) transition hover:bg-(--color-primary-soft)"
          >
            حساب جديد
          </Link>
        </div>
      </Modal>
    </>
  );
}
