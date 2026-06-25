type Props = {
  page: number;
  pageSize: number;
  total: number;
  basePath: string;
  current: Record<string, string | string[] | undefined>;
};

function toHref(basePath: string, current: Record<string, string | string[] | undefined>, page: number) {
  const params = new URLSearchParams();
  Object.entries({ ...current, page: String(page) }).forEach(([key, value]) => {
    if (Array.isArray(value)) {
      value.forEach((item) => {
        if (item) {
          params.append(key, item);
        }
      });
    } else if (value) {
      params.set(key, value);
    }
  });
  return `${basePath}?${params.toString()}`;
}

export function Pagination({ page, pageSize, total, basePath, current }: Props) {
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3">
      <div className="text-sm text-slate-500">
        Page {page} of {totalPages} / {total.toLocaleString()} results
      </div>
      <div className="flex gap-2">
        <a
          href={toHref(basePath, current, Math.max(1, page - 1))}
          className="rounded-full border border-slate-200 bg-white px-4 py-2 text-sm text-slate-700 transition hover:border-teal-500 hover:text-teal-800"
        >
          Previous
        </a>
        <a
          href={toHref(basePath, current, Math.min(totalPages, page + 1))}
          className="rounded-full border border-slate-200 bg-white px-4 py-2 text-sm text-slate-700 transition hover:border-teal-500 hover:text-teal-800"
        >
          Next
        </a>
      </div>
    </div>
  );
}
