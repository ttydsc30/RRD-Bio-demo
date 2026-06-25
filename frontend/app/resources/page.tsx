import { EmptyState } from "@/components/empty-state";
import { FilterSidebar } from "@/components/filter-sidebar";
import { Pagination } from "@/components/pagination";
import { ResourceCard } from "@/components/resource-card";
import { getFacet, getResources } from "@/lib/api";

type SearchParams = {
  q?: string | string[];
  page?: string | string[];
  category?: string | string[];
  subcategory?: string | string[];
  accessible?: string | string[];
  resource_format?: string | string[];
  discipline?: string | string[];
  tag?: string | string[];
  entity_type?: string | string[];
  entity_value?: string | string[];
  sort_by?: string | string[];
  sort_order?: string | string[];
};

function firstValue(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

function appendParam(params: URLSearchParams, key: string, value: string | string[] | undefined) {
  if (Array.isArray(value)) {
    value.forEach((item) => {
      if (item) {
        params.append(key, item);
      }
    });
  } else if (value) {
    params.set(key, value);
  }
}

function buildHref(current: Record<string, string | string[] | undefined>, next: Record<string, string | undefined>) {
  const params = new URLSearchParams();
  Object.entries({ ...current, ...next }).forEach(([key, value]) => appendParam(params, key, value));
  const query = params.toString();
  return `/resources${query ? `?${query}` : ""}`;
}

export default async function ResourcesPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const params = await searchParams;
  const page = Number(firstValue(params.page) || "1");
  const query = {
    q: firstValue(params.q),
    page,
    page_size: 12,
    category: params.category,
    subcategory: firstValue(params.subcategory),
    accessible: firstValue(params.accessible),
    resource_format: params.resource_format,
    discipline: params.discipline,
    tag: firstValue(params.tag),
    entity_type: firstValue(params.entity_type),
    entity_value: firstValue(params.entity_value),
    sort_by: firstValue(params.sort_by) || "mention_count",
    sort_order: firstValue(params.sort_order) || "desc"
  };

  const [results, categories, formats, disciplines] = await Promise.all([
    getResources(query),
    getFacet("category"),
    getFacet("format"),
    getFacet("discipline")
  ]);

  const current = Object.fromEntries(Object.entries(params).map(([key, value]) => [key, value || undefined]));
  const mentionCountHref = buildHref(current, { sort_by: "mention_count", sort_order: "desc" });
  const mentionRankHref = buildHref(current, { sort_by: "mention_rank", sort_order: "asc" });

  return (
    <div className="space-y-6">
      <section className="panel p-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <div className="text-sm uppercase tracking-[0.2em] text-slate-500">Browse resources</div>
            <h1 className="mt-2 font-serif text-4xl">Searchable biomedical resource catalog</h1>
          </div>
          <form action="/resources" className="flex flex-col gap-3 md:flex-row">
            <input
              type="text"
              name="q"
              defaultValue={firstValue(params.q)}
              placeholder="Search summaries, tags, and entities"
              className="min-h-12 min-w-[280px] rounded-xl border border-slate-300 bg-white px-4 outline-none focus:border-teal-600"
            />
            <button className="rounded-xl bg-ink px-5 text-white transition hover:bg-teal-900">Update results</button>
          </form>
        </div>
      </section>
      <div className="grid gap-6 xl:grid-cols-[240px_minmax(0,1fr)] 2xl:grid-cols-[250px_minmax(0,1fr)]">
        <FilterSidebar
          categories={categories.items}
          formats={formats.items}
          disciplines={disciplines.items}
          current={current}
        />
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-panel md:p-6">
          <div className="mb-5 flex flex-col gap-4 border-b border-slate-200 pb-5 md:flex-row md:items-end md:justify-between">
            <div>
              <div className="text-sm uppercase tracking-[0.22em] text-slate-500">Resource results</div>
              <h2 className="mt-2 font-serif text-3xl text-ink">{results.total} resources</h2>
            </div>
            <div className="flex flex-wrap gap-3">
              <a href={mentionCountHref} className="chip border-teal-200 bg-teal-50 text-teal-800">
                Sort by mention count
              </a>
              <a href={mentionRankHref} className="chip border-slate-200 bg-white text-slate-700">
                Sort by mention rank
              </a>
            </div>
          </div>
          {results.items.length ? (
            <>
              <div className="grid gap-5 lg:grid-cols-2">
                {results.items.map((item) => (
                  <ResourceCard key={item.id} item={item} />
                ))}
              </div>
              <Pagination page={results.page} pageSize={results.page_size} total={results.total} basePath="/resources" current={current} />
            </>
          ) : (
            <EmptyState
              title="No resources matched"
              body="Try broadening the keyword query or clearing one or more filters. The page stays functional even when the seeded dataset returns no rows."
            />
          )}
        </section>
      </div>
    </div>
  );
}
