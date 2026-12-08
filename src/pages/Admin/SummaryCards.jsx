import { cardClass } from "./adminStyles";

export default function SummaryCards({ summary, items }) {
  return (
    <div className="mb-5 grid grid-cols-2 gap-4 xl:grid-cols-4">
      {summary.map(({ label, value, note }) => (
        <div key={label} className={`${cardClass} p-4 sm:p-5`}>
          <p className="text-sm font-bold text-(--color-muted)">{label}</p>
          <p className="mt-2 text-3xl sm:text-[34px] font-extrabold leading-tight text-(--color-ink)">{value(items)}</p>
          {note && <p className="mt-1 text-[13px] text-(--color-muted)">{note(items)}</p>}
        </div>
      ))}
    </div>
  );
}
