import { cardClass } from "./adminStyles";

// نفس شكل وحجم كروت نظرة عامة في لوحة التحكم (الأيقونة + العنوان + الرقم).
export default function SummaryCards({ summary, items }) {
  return (
    <div className="mb-5 grid grid-cols-2 gap-4 xl:grid-cols-4">
      {summary.map(({ label, icon: Icon, value, note }) => (
        <div key={label} className={`${cardClass} p-4 sm:p-5`}>
          <div className="flex items-center justify-between">
            <span className="text-sm font-bold text-(--color-muted)">{label}</span>
            {Icon && (
              <span className="grid h-10 w-10 place-items-center rounded-xl bg-(--color-primary-soft) text-xl text-(--color-primary)">
                <Icon />
              </span>
            )}
          </div>
          <p className="mt-2.5 text-3xl sm:text-[34px] font-extrabold leading-tight text-(--color-ink)">{value(items)}</p>
          {note && <p className="mt-1 text-[13px] text-(--color-muted)">{note(items)}</p>}
        </div>
      ))}
    </div>
  );
}
