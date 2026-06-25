import { SummaryStats } from "@/lib/types";

const items = [
  { key: "total_resources", label: "Total resources" },
  { key: "accessible_resources", label: "Accessible resources" },
  { key: "category_count", label: "Categories" },
  { key: "discipline_count", label: "Disciplines" }
] as const;

export function StatsGrid({ stats }: { stats: SummaryStats }) {
  return (
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
      {items.map((item) => (
        <div key={item.key} className="panel px-5 py-6">
          <div className="text-sm uppercase tracking-[0.2em] text-slate-500">{item.label}</div>
          <div className="mt-3 font-serif text-4xl">{stats[item.key].toLocaleString()}</div>
        </div>
      ))}
    </div>
  );
}
