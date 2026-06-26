import Link from "next/link";

import { SummaryStats } from "@/lib/types";

const items = [
  { key: "total_resources", label: "Total resources", href: "/resources", action: "Browse all" },
  { key: "accessible_resources", label: "Accessible resources", href: "/resources?accessible=true", action: "Accessible only" },
  { key: "category_count", label: "Categories", href: "/stats", action: "View breakdown" },
  { key: "discipline_count", label: "Disciplines", href: "/stats", action: "View disciplines" }
] as const;

export function StatsGrid({ stats }: { stats: SummaryStats }) {
  return (
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
      {items.map((item) => (
        <Link key={item.key} href={item.href} className="panel group block px-5 py-6 transition hover:-translate-y-0.5 hover:border-teal-300 hover:shadow-panel">
          <div className="text-sm uppercase tracking-[0.2em] text-slate-500">{item.label}</div>
          <div className="mt-3 font-serif text-4xl">{stats[item.key].toLocaleString()}</div>
          <div className="mt-5 inline-flex items-center text-sm font-semibold text-teal-800">
            {item.action}
            <span aria-hidden="true" className="ml-2 transition group-hover:translate-x-1">-&gt;</span>
          </div>
        </Link>
      ))}
    </div>
  );
}
