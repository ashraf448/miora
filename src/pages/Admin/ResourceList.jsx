import { useState } from "react";
import { Link, useOutletContext } from "react-router-dom";
import { LuPlus, LuSearch } from "react-icons/lu";
import PageLoader from "../../common/PageLoader";
import useDocumentTitle from "../../hooks/useDocumentTitle";
import DataTable from "./DataTable";
import VideoGrid from "./VideoGrid";
import SummaryCards from "./SummaryCards";
import MuiRtlProvider from "../Auth/MuiRtlProvider";
import { AuthDateInput } from "../Auth/AuthParts";
import { ConfirmDelete, DetailModal, EmptyState, PageHeader, Pager, Select } from "./AdminParts";
import { buttonClass, cardClass, inputClass } from "./adminStyles";
import { useResource } from "./useResource";

const DEFAULT_PAGE_SIZE = 7;
const EMPTY_RANGE = { from: "", to: "" };
const RANGE_FIELDS = [
  ["from", "من تاريخ"],
  ["to", "إلى تاريخ"],
];
const dayOf = ({ createdAt }) => String(createdAt ?? "").slice(0, 10);

function Table({ config }) {
  const { items, isPending, remove, bulk } = useResource(config.path);
  const [query, setQuery] = useState("");
  const [filters, setFilters] = useState({});
  const [range, setRange] = useState(EMPTY_RANGE);
  const [page, setPage] = useState(1);
  const [target, setTarget] = useState(null);
  const [viewed, setViewed] = useState(null);
  const basePath = `/admin/${config.path}`;
  const pageSize = config.pageSize ?? DEFAULT_PAGE_SIZE;
  const isGrid = config.view === "grid";
  useDocumentTitle(config.title);

  const term = query.trim().toLowerCase();
  const filtered = items.filter(
    (item) =>
      (!term || config.searchKeys.some((key) => String(item[key] ?? "").toLowerCase().includes(term))) &&
      Object.entries(filters).every(([key, value]) => !value || item[key] === value) &&
      (!range.from || dayOf(item) >= range.from) &&
      (!range.to || dayOf(item) <= range.to),
  );
  const hasFilters = !!(term || range.from || range.to || Object.values(filters).some(Boolean));
  const pages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const current = Math.min(page, pages);
  const rows = filtered.slice((current - 1) * pageSize, current * pageSize);
  const editPath = config.fields && basePath;

  const update = (setter) => (e) => {
    setter(e.target.value);
    setPage(1);
  };

  const reset = () => {
    setQuery("");
    setFilters({});
    setRange(EMPTY_RANGE);
    setPage(1);
  };

  const confirmRemove = async () => {
    await remove(target);
    setTarget(null);
  };

  return (
    <>
      <PageHeader title={config.title} subtitle={config.subtitle}>
        {config.bulk && (
          <button type="button" onClick={() => bulk(config.bulk)} className={buttonClass.secondary}>
            {config.bulk.label}
          </button>
        )}
        {config.fields && !config.noCreate && (
          <Link to={`${basePath}/new`} className={buttonClass.primary}>
            <LuPlus />
            {config.singular} جديد
          </Link>
        )}
      </PageHeader>

      {config.summary && <SummaryCards summary={config.summary} items={items} />}

      <div className="mb-5 flex flex-wrap items-end gap-3">
        <div className="relative min-w-60 flex-1">
          <LuSearch className="pointer-events-none absolute end-3.5 top-1/2 -translate-y-1/2 text-lg text-(--color-muted)" />
          <input type="search" value={query} onChange={update(setQuery)} placeholder={`ابحث في ${config.title}...`} aria-label={`ابحث في ${config.title}`} className={`${inputClass(false)} pe-10`} />
        </div>
        {config.filters?.map(({ key, label, all, options }) => (
          <div key={key} className="w-full sm:w-auto sm:min-w-44">
            <Select aria-label={label} value={filters[key] ?? ""} onChange={update((value) => setFilters((f) => ({ ...f, [key]: value })))}>
              <option value="">{all ?? `${label}: الكل`}</option>
              {(options ?? [...new Set(items.map((item) => item[key]))].map((value) => [value, value])).map(([value, text]) => (
                <option key={value} value={value}>
                  {text}
                </option>
              ))}
            </Select>
          </div>
        ))}
        {config.dateRange && (
          <MuiRtlProvider>
            {RANGE_FIELDS.map(([key, label]) => (
              <AuthDateInput
                key={key}
                label={label}
                value={range[key]}
                onChange={(value) => {
                  setRange((r) => ({ ...r, [key]: value }));
                  setPage(1);
                }}
                openTo="day"
                compact
                className="w-[calc(50%-0.375rem)] sm:w-44"
              />
            ))}
          </MuiRtlProvider>
        )}
        {config.dateRange && (
          <button type="button" onClick={reset} className={`${buttonClass.secondary} h-[46px]`}>
            إعادة ضبط
          </button>
        )}
      </div>

      {isPending ? (
        <PageLoader compact />
      ) : filtered.length === 0 ? (
        <EmptyState icon={config.icon} title="لا توجد نتائج" text={hasFilters ? "جرّب تغيير كلمات البحث أو الفلاتر." : `لا توجد ${config.title} حتى الآن.`} />
      ) : (
        <>
          {isGrid ? (
            <VideoGrid rows={rows} editPath={editPath} onRemove={setTarget} />
          ) : (
            <div className={`${cardClass} pt-5`}>
              <DataTable columns={config.columns} rows={rows} editPath={editPath} onView={config.detail && setViewed} onRemove={setTarget} />
              <Pager page={current} pages={pages} total={filtered.length} size={pageSize} onChange={setPage} />
            </div>
          )}
          {isGrid && (
            <div className={`${cardClass} mt-4`}>
              <Pager page={current} pages={pages} total={filtered.length} size={pageSize} onChange={setPage} />
            </div>
          )}
        </>
      )}

      {config.detail && <DetailModal item={viewed} detail={config.detail} onClose={() => setViewed(null)} />}
      <ConfirmDelete open={!!target} onCancel={() => setTarget(null)} onConfirm={confirmRemove} />
    </>
  );
}

export default function ResourceList() {
  const config = useOutletContext();
  return <Table key={config.path} config={config} />;
}
