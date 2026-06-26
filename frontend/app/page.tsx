import Link from "next/link";

import { ResourceCard } from "@/components/resource-card";
import { SearchHero } from "@/components/search-hero";
import { StatsGrid } from "@/components/stats-grid";
import { getFacet, getResources, getSummaryStats } from "@/lib/api";

const workflowCards = [
  {
    href: "/resources",
    title: "Browse by filters",
    body: "Use category, format, discipline, and access filters to narrow the catalog.",
    action: "Open catalog"
  },
  {
    href: "/search",
    title: "Search entities",
    body: "Combine keywords with entity type and entity value for targeted discovery.",
    action: "Advanced search"
  },
  {
    href: "/stats",
    title: "Review coverage",
    body: "Check how resources are distributed across categories and disciplines.",
    action: "View statistics"
  }
];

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
      <section className="grid gap-4 md:grid-cols-3">
        {workflowCards.map((card) => (
          <Link key={card.href} href={card.href} className="action-card group">
            <div className="flex min-h-full flex-col justify-between gap-5">
              <div>
                <div className="mb-3 inline-flex h-10 w-10 items-center justify-center rounded-lg bg-teal-50 text-teal-800">
                  <span aria-hidden="true" className="text-lg">-&gt;</span>
                </div>
                <h2 className="font-serif text-2xl text-ink">{card.title}</h2>
                <p className="mt-2 text-sm leading-6 text-slate-600">{card.body}</p>
              </div>
              <div className="inline-flex items-center text-sm font-semibold text-teal-800">
                {card.action}
                <span aria-hidden="true" className="ml-2 transition group-hover:translate-x-1">-&gt;</span>
              </div>
            </div>
          </Link>
        ))}
      </section>
      <section className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
        <div className="panel p-6">
          <div className="flex items-center justify-between">
            <h2 className="section-title">Category Highlights</h2>
            <Link href="/stats" className="button-secondary">View statistics</Link>
          </div>
          <div className="mt-6 grid gap-3">
            {categoryFacet.items.slice(0, 8).map((item) => (
              <Link
                key={item.value}
                href={`/resources?category=${encodeURIComponent(item.value)}`}
                className="interactive-row group"
              >
                <span className="font-medium capitalize">{item.value.split("_").join(" ")}</span>
                <span className="flex items-center gap-3 text-sm text-slate-500">
                  {item.count}
                  <span aria-hidden="true" className="text-teal-700 transition group-hover:translate-x-1">-&gt;</span>
                </span>
              </Link>
            ))}
          </div>
        </div>
        <div className="panel p-6">
          <div className="flex items-center justify-between">
            <h2 className="section-title">Top Tags</h2>
            <Link href="/resources" className="button-secondary">Browse tags</Link>
          </div>
          <div className="mt-6 flex flex-wrap gap-2">
            {tagFacet.items.slice(0, 20).map((item) => (
              <Link key={item.value} href={`/resources?tag=${encodeURIComponent(item.value)}`} className="chip">
                {item.value}
                <span className="ml-2 rounded-full bg-slate-100 px-2 py-0.5 text-xs text-slate-500">{item.count}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>
      <section className="space-y-5">
        <div className="flex items-center justify-between">
          <h2 className="section-title">Most Popular Resources</h2>
          <Link href="/resources" className="button-secondary">Browse all resources</Link>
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
