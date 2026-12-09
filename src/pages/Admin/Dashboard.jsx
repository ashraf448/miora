import { Link } from "react-router-dom";
import useDocumentTitle from "../../hooks/useDocumentTitle";
import DataTable from "./DataTable";
import { PageHeader } from "./AdminParts";
import { cardClass } from "./adminStyles";
import { resources } from "./resources";
import { idOf, useActivity, useResource, useStats } from "./useResource";

const RECENT = 5;
const STATS = ["users", "articles", "videos", "messages"];
const TIME_UNITS = [
  ["day", 1440],
  ["hour", 60],
  ["minute", 1],
];
const relativeTime = new Intl.RelativeTimeFormat("ar", { numeric: "auto" });

const timeAgo = (date) => {
  const minutes = Math.round((new Date(date) - Date.now()) / 60000);
  const [unit, size] = TIME_UNITS.find(([, s]) => Math.abs(minutes) >= s) ?? TIME_UNITS.at(-1);
  return relativeTime.format(Math.round(minutes / size), unit);
};

export default function Dashboard() {
  useDocumentTitle("لوحة التحكم");
  const { data: stats } = useStats();
  const { data: activity } = useActivity();
  const { items, isPending } = useResource("articles");
  const columns = resources.articles.columns.filter((c) => c.key !== "category");

  return (
    <>
      <PageHeader title="نظرة عامة" subtitle="ملخص سريع لما يحدث في الموقع اليوم" />

      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        {STATS.map((path) => {
          const { title, icon: Icon, statNote } = resources[path];
          const stat = stats[path];
          return (
            <Link key={path} to={`/admin/${path}`} className={`${cardClass} p-4 transition sm:p-5 hover:shadow-(--shadow-lift)`}>
              <div className="flex items-center justify-between">
                <span className="text-sm font-bold text-(--color-muted)">{title}</span>
                <span className="grid h-10 w-10 place-items-center rounded-xl bg-(--color-primary-soft) text-xl text-(--color-primary)">
                  <Icon />
                </span>
              </div>
              <p className="mt-2.5 text-3xl sm:text-[34px] font-extrabold leading-tight text-(--color-ink)">{stat?.total ?? "—"}</p>
              {stat && statNote && <p className="mt-1 text-[13px] text-emerald-700">{statNote(stat)}</p>}
            </Link>
          );
        })}
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-4">
        <div className={`${cardClass} py-5 xl:col-span-3`}>
          <div className="mb-3 flex items-center justify-between px-5">
            <h2 className="text-lg font-extrabold text-(--color-ink)">آخر المقالات</h2>
            <Link to="/admin/articles" className="text-[13px] font-bold text-(--color-primary)">
              عرض الكل
            </Link>
          </div>
          {items.length > 0 ? (
            <DataTable columns={columns} rows={items.slice(0, RECENT)} />
          ) : (
            <p className="px-5 py-6 text-center text-sm text-(--color-muted)">{isPending ? "جاري التحميل…" : "لا توجد مقالات بعد"}</p>
          )}
        </div>

        <div className={`${cardClass} space-y-4 self-start p-5 max-xl:self-stretch`}>
          <h2 className="text-lg font-extrabold text-(--color-ink)">آخر النشاطات</h2>
          {activity.map((entry) => (
            <div key={idOf(entry)}>
              <p className="text-sm font-bold text-(--color-ink)">{entry.text}</p>
              <p className="text-xs text-(--color-muted)">{timeAgo(entry.createdAt)}</p>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
