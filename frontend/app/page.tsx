import Link from "next/link";

import { ResourceCard } from "@/components/resource-card";
import { SearchHero } from "@/components/search-hero";
import { StatsGrid } from "@/components/stats-grid";
import { getFacet, getResources, getSummaryStats } from "@/lib/api";

export default async function HomePage() {
  const [stats, categoryFacet, tagFacet, popular] = await Promise.all([
    getSummaryStats(),
    getFacet("category"),
    getFacet("tag"),
    getResources({ page: 1, page_size: 6, sort_by: "mention_count", sort_order: "desc" })
  ]);

  return (
    <div className="space-y-8">
      <SearchHero />
      <StatsGrid stats={stats} />
      <section className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
        <div className="panel p-6">
          <div className="flex items-center justify-between">
            <h2 className="section-title">Category Highlights</h2>
            <Link href="/stats" className="text-sm text-teal-700">View statistics</Link>
          </div>
          <div className="mt-6 grid gap-3">
            {categoryFacet.items.slice(0, 8).map((item) => (
              <Link
                key={item.value}
                href={`/resources?category=${encodeURIComponent(item.value)}`}
                className="flex items-center justify-between rounded-2xl border border-black/5 bg-slate-50 px-4 py-4"
              >
                <span className="font-medium capitalize">{item.value.replaceAll("_", " ")}</span>
                <span className="text-sm text-slate-500">{item.count}</span>
              </Link>
            ))}
          </div>
        </div>
        <div className="panel p-6">
          <h2 className="section-title">Top Tags</h2>
          <div className="mt-6 flex flex-wrap gap-2">
            {tagFacet.items.slice(0, 20).map((item) => (
              <Link key={item.value} href={`/resources?tag=${encodeURIComponent(item.value)}`} className="chip">
                {item.value} / {item.count}
              </Link>
            ))}
          </div>
        </div>
      </section>
      <section className="space-y-5">
        <div className="flex items-center justify-between">
          <h2 className="section-title">Most Popular Resources</h2>
          <Link href="/resources" className="text-sm text-teal-700">Browse all resources</Link>
        </div>
        <div className="grid gap-4 lg:grid-cols-2 xl:grid-cols-3">
          {popular.items.map((item) => (
            <ResourceCard key={item.id} item={item} />
          ))}
        </div>
      </section>
    </div>
  );
}
