import { EmptyState } from "@/components/empty-state";
import { StatsGrid } from "@/components/stats-grid";
import { getFacet, getSummaryStats } from "@/lib/api";

export default async function StatsPage() {
  const [summary, categories, disciplines] = await Promise.all([
    getSummaryStats(),
    getFacet("category"),
    getFacet("discipline")
  ]);

  const hasData = summary.total_resources > 0;

  return (
    <div className="space-y-8">
      <section className="space-y-3">
        <div className="text-sm uppercase tracking-[0.2em] text-slate-500">Statistics</div>
        <h1 className="font-serif text-4xl">Dataset coverage and aggregation views</h1>
      </section>
      <StatsGrid stats={summary} />
      {!hasData ? (
        <EmptyState
          title="No imported data yet"
          body="Statistics will appear after your CSV has been imported."
        />
      ) : (
        <div className="grid gap-6 lg:grid-cols-2">
          <section className="panel p-6">
            <h2 className="section-title">Top Categories</h2>
            <div className="mt-6 space-y-3">
              {categories.items.map((item) => (
                <div key={item.value} className="space-y-2">
                  <div className="flex justify-between text-sm text-slate-700">
                    <span className="capitalize">{item.value.split("_").join(" ")}</span>
                    <span>{item.count}</span>
                  </div>
                  <div className="h-2 rounded-full bg-slate-100">
                    <div className="h-2 rounded-full bg-teal-600" style={{ width: `${Math.min(100, item.count)}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </section>
          <section className="panel p-6">
            <h2 className="section-title">Top Disciplines</h2>
            <div className="mt-6 space-y-3">
              {disciplines.items.map((item) => (
                <div key={item.value} className="rounded-2xl border border-black/5 bg-slate-50 px-4 py-3">
                  <div className="flex justify-between gap-4">
                    <span>{item.value}</span>
                    <span className="text-slate-500">{item.count}</span>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
