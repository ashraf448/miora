import { RowActions } from "./AdminParts";
import { idOf } from "./useResource";

const ACTIONS_WIDTH = "90px";

export default function DataTable({ columns, rows, editPath, onView, onRemove }) {
  const hasActions = !!(editPath || onView || onRemove);
  const template = [...columns.map((c) => c.width ?? "1fr"), ...(hasActions ? [ACTIONS_WIDTH] : [])].join(" ");

  return (
    <div role="table" className="overflow-x-auto px-5">
      <div className="md:min-w-[640px]">
        <div
          role="row"
          style={{ gridTemplateColumns: template }}
          className="hidden items-center gap-4 rounded-xl bg-(--color-primary-soft) px-4 py-3 text-[13px] font-bold text-(--color-primary) md:grid"
        >
          {columns.map((c, i) => (
            <span key={c.key} role="columnheader" className={i > 0 ? "text-center" : undefined}>
              {c.label}
            </span>
          ))}
          {hasActions && (
            <span role="columnheader" className="text-center">
              إجراءات
            </span>
          )}
        </div>

        {rows.map((row) => (
          <div
            key={idOf(row)}
            role="row"
            style={{ gridTemplateColumns: template }}
            className="mb-3 flex flex-col gap-2.5 rounded-xl border border-(--color-border) px-4 py-4 text-sm md:mb-0 md:grid md:items-center md:gap-4 md:rounded-none md:border-0 md:border-b md:py-3.5"
          >
            {columns.map((c, i) => (
              <span key={c.key} role="cell" className={`flex items-center justify-between gap-3 md:block ${i > 0 ? "md:text-center" : ""} ${c.bold ? "font-bold text-(--color-ink)" : "text-(--color-muted)"}`}>
                <span className="text-xs font-bold text-(--color-primary) md:hidden">{c.label}</span>
                <span>{c.render ? c.render(row) : row[c.key]}</span>
              </span>
            ))}
            {hasActions && (
              <span role="cell" className="flex justify-end border-t border-(--color-border) pt-3 md:flex md:justify-center md:border-0 md:pt-0">
                <RowActions editTo={editPath && `${editPath}/${idOf(row)}`} onView={onView && (() => onView(row))} onRemove={onRemove && (() => onRemove(idOf(row)))} />
              </span>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
