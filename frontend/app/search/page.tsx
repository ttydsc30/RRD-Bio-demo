import { EmptyState } from "@/components/empty-state";
import { Pagination } from "@/components/pagination";
import { ResourceCard } from "@/components/resource-card";
import { getSearch } from "@/lib/api";

type SearchParams = {
  q?: string;
  category?: string;
  discipline?: string;
  entity_type?: string;
  entity_value?: string;
  page?: string;
};

export default async function SearchPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const params = await searchParams;
  const response = await getSearch({
    q: params.q,
    category: params.category,
    discipline: params.discipline,
    entity_type: params.entity_type,
    entity_value: params.entity_value,
    page: Number(params.page || "1"),
    page_size: 12,
    facet: "category"
  });

  const current = Object.fromEntries(Object.entries(params).map(([key, value]) => [key, value || undefined]));
  const fields = [
    { name: "q", label: "Keyword", value: params.q },
    { name: "category", label: "Category", value: params.category },
    { name: "discipline", label: "Discipline", value: params.discipline },
    { name: "entity_type", label: "Entity type", value: params.entity_type },
    { name: "entity_value", label: "Entity value", value: params.entity_value }
  ];

  return (
    <div className="space-y-6">
      <section className="panel p-6">
        <div className="text-sm uppercase tracking-[0.2em] text-slate-500">Advanced search</div>
        <h1 className="mt-2 font-serif text-4xl">Combine keyword search with entity-aware discovery</h1>
        <form action="/search" className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-5">
          {fields.map(({ name, label, value }) => (
            <label key={name} className="space-y-2 text-sm font-medium text-slate-700">
              <span>{label}</span>
              <input
                name={name}
                defaultValue={value}
                placeholder={label}
                className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 font-normal outline-none placeholder:text-slate-400 focus:border-teal-600"
              />
            </label>
          ))}
          <button className="rounded-xl bg-ink px-5 py-3 text-white transition hover:bg-teal-900 md:justify-self-start xl:col-span-5">
            Search
          </button>
        </form>
      </section>

      {response.items.length ? (
        <>
          <div className="grid gap-4 lg:grid-cols-2 xl:grid-cols-3">
            {response.items.map((item) => (
              <ResourceCard key={item.id} item={item} />
            ))}
          </div>
          <Pagination page={response.page} pageSize={response.page_size} total={response.total} basePath="/search" current={current} />
        </>
      ) : (
        <EmptyState
          title="No matching records"
          body="Keyword search spans summaries, core function text, tags, and entity values. Try a broader query or remove one advanced filter."
        />
      )}
    </div>
  );
}
