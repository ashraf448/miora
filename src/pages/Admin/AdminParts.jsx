import { Children, useState } from "react";
import { LuEye, LuPencil, LuPlay, LuTrash2 } from "react-icons/lu";
import { Link } from "react-router-dom";
import Modal from "../../common/Modal/Modal";
import Dropdown from "../../common/Dropdown/Dropdown";
import { buttonClass, cardClass, inputClass } from "./adminStyles";

const tones = {
  green: "bg-(--color-accent-green) text-emerald-700",
  orange: "bg-(--color-accent-orange) text-amber-700",
  blue: "bg-(--color-primary-soft) text-(--color-primary)",
};

export function Badge({ tone, children }) {
  return <span className={`inline-block rounded-full px-3 py-1 text-xs font-bold ${tones[tone]}`}>{children}</span>;
}

export function PageHeader({ title, subtitle, children }) {
  return (
    <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
      <div>
        <h1 className="text-2xl font-extrabold text-(--color-ink) md:text-[28px]">{title}</h1>
        <p className="mt-1 text-sm text-(--color-muted)">{subtitle}</p>
      </div>
      <div className="flex flex-wrap items-center gap-2.5">{children}</div>
    </div>
  );
}

// نفس شكل الـ <select> القديم (children = <option>) بس بقائمة بتصميم الموقع.
// onChange بيستلم { target: { value, name } } عشان يفضل متوافق مع الاستخدام القديم.
export function Select({ error, children, value, onChange, name, id, "aria-label": label }) {
  const options = Children.toArray(children).map((c) => ({ value: String(c.props.value), label: c.props.children }));
  return <Dropdown id={id} label={label} value={String(value ?? "")} options={options} onChange={(v) => onChange?.({ target: { value: v, name } })} buttonClassName={inputClass(error)} />;
}

export function RowActions({ editTo, onView, onRemove }) {
  return (
    <span className="flex items-center gap-3.5 text-lg">
      {onView && (
        <button type="button" aria-label="عرض" onClick={onView} className="cursor-pointer text-(--color-primary) transition hover:opacity-70">
          <LuEye />
        </button>
      )}
      {editTo && (
        <Link to={editTo} aria-label="تعديل" className="text-(--color-primary) transition hover:opacity-70">
          <LuPencil />
        </Link>
      )}
      {onRemove && (
        <button type="button" aria-label="حذف" onClick={onRemove} className="cursor-pointer text-red-600 transition hover:opacity-70">
          <LuTrash2 />
        </button>
      )}
    </span>
  );
}

export function Pager({ page, pages, total, size, onChange }) {
  const from = Math.min(total, (page - 1) * size + 1);
  const to = Math.min(total, page * size);

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 text-sm text-(--color-muted)">
      <span>{total ? `عرض ${from}–${to} من ${total}` : "لا توجد نتائج"}</span>
      <div className="flex items-center gap-1.5">
        {Array.from({ length: pages }, (_, i) => i + 1).map((n) => (
          <button
            key={n}
            type="button"
            aria-current={n === page}
            onClick={() => onChange(n)}
            className={`grid h-[34px] w-[34px] cursor-pointer place-items-center rounded-[10px] border text-[13px] font-bold transition ${
              n === page ? "border-(--color-primary) bg-(--color-primary) text-white hover:border-(--color-primary-dark) hover:bg-(--color-primary-dark)" : "border-(--color-border) bg-(--color-surface) text-(--color-ink) hover:bg-(--color-primary-soft)"
            }`}
          >
            {n}
          </button>
        ))}
      </div>
    </div>
  );
}

export function EmptyState({ icon: Icon, title, text }) {
  return (
    <div className={`${cardClass} grid place-items-center gap-3 px-6 py-14 text-center`}>
      {Icon && (
        <span className="grid h-14 w-14 place-items-center rounded-2xl bg-(--color-primary-soft) text-2xl text-(--color-primary)">
          <Icon aria-hidden="true" />
        </span>
      )}
      <p className="text-base font-extrabold text-(--color-ink)">{title}</p>
      {text && <p className="max-w-sm text-sm text-(--color-muted)">{text}</p>}
    </div>
  );
}

export function ConfirmDelete({ open, onCancel, onConfirm }) {
  return (
    <Modal open={open} onClose={onCancel} title="تأكيد الحذف" maxWidth="max-w-md" labelledBy="confirm-delete-title">
      <p className="text-(--color-muted)">سيتم حذف هذا العنصر نهائيًا ولا يمكن التراجع عن ذلك.</p>
      <div className="mt-6 flex justify-end gap-3">
        <button type="button" onClick={onCancel} className={buttonClass.secondary}>
          إلغاء
        </button>
        <button type="button" onClick={onConfirm} className={buttonClass.danger}>
          حذف
        </button>
      </div>
    </Modal>
  );
}

export function VideoThumb({ src, className = "h-40" }) {
  return (
    <div className={`bg-(--color-primary-soft) bg-cover bg-center ${className}`} style={src ? { backgroundImage: `url(${src})` } : undefined} />
  );
}

// نفس زر التشغيل بتاع الموقع؛ لما تدوس عليه الفيديو بيشتغل فعلًا في المعاينة.
export function VideoPreview({ videoId, thumb, title }) {
  const [playing, setPlaying] = useState(false);
  const box = "relative aspect-video overflow-hidden rounded-[14px] bg-[linear-gradient(135deg,var(--color-sidebar),var(--color-primary))]";

  if (playing && videoId)
    return (
      <div className={box}>
        <iframe
          src={`https://www.youtube-nocookie.com/embed/${videoId}?autoplay=1&rel=0`}
          title={title || "معاينة الفيديو"}
          allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
          allowFullScreen
          className="h-full w-full"
        />
      </div>
    );

  return (
    <button
      type="button"
      disabled={!videoId}
      onClick={() => setPlaying(true)}
      aria-label="تشغيل المعاينة"
      className={`group grid w-full cursor-pointer place-items-center bg-cover bg-center disabled:cursor-default ${box}`}
      style={thumb ? { backgroundImage: `url(${thumb})` } : undefined}
    >
      <span className="grid h-16 w-16 place-items-center rounded-full bg-white text-2xl text-(--color-primary) shadow-[0_10px_30px_rgba(0,0,0,0.25)] transition-transform group-hover:scale-[1.08]">
        <LuPlay className="translate-x-0.5 fill-current" aria-hidden="true" />
      </span>
    </button>
  );
}

export function DetailModal({ item, detail, onClose }) {
  return (
    <Modal open={!!item} onClose={onClose} title={item?.[detail.title]} maxWidth="max-w-lg" labelledBy="detail-title">
      <dl className="space-y-4">
        {item &&
          detail.fields.map(([key, label]) => (
            <div key={key}>
              <dt className="text-[13px] font-bold text-(--color-muted)">{label}</dt>
              <dd className="mt-1 whitespace-pre-line text-(--color-ink)">{item[key]}</dd>
            </div>
          ))}
      </dl>
    </Modal>
  );
}
