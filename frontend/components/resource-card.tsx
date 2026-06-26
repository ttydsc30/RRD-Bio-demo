import Link from "next/link";

import { ResourceListItem } from "@/lib/types";

export function ResourceCard({ item }: { item: ResourceListItem }) {
  const category = item.resource_category || "Uncategorized";
  const subcategory = item.resource_subcategory || "General";
  const accessLabel = item.url_accessible ? "Accessible" : "Check access";
  const visibleTags = item.tags.slice(0, 5);
  const hiddenTagCount = Math.max(0, item.tags.length - visibleTags.length);

  return (
    <article className="panel flex h-full flex-col p-5 transition hover:-translate-y-0.5 hover:border-teal-300 hover:shadow-[0_16px_36px_rgba(17,33,45,0.1)]">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0 flex-1 space-y-2">
          <div className="flex flex-wrap gap-2 text-xs uppercase tracking-[0.18em] text-slate-500">
            <span>{category}</span>
            <span className="text-slate-300">/</span>
            <span>{subcategory}</span>
          </div>
          <Link
            href={`/resources/${item.id}`}
            className="block break-words font-serif text-2xl leading-tight text-ink hover:text-teal-700"
          >
            {item.title}
          </Link>
          <div className="truncate text-sm text-slate-500" title={item.domain || item.resource_url}>
            {item.domain || item.resource_url}
          </div>
        </div>
        <div
          className={`inline-flex shrink-0 items-center gap-2 rounded-full border px-3 py-1 text-sm ${
            item.url_accessible
              ? "border-emerald-200 bg-emerald-50 text-emerald-700"
              : "border-amber-200 bg-amber-50 text-amber-700"
          }`}
        >
          <span className={`h-2 w-2 rounded-full ${item.url_accessible ? "bg-emerald-500" : "bg-amber-500"}`} />
          {accessLabel}
        </div>
      </div>
      <p className="mt-4 line-clamp-3 text-sm leading-6 text-slate-600">
        {item.resource_core_function || "No core function summary available."}
      </p>
      <div className="mt-5 flex flex-wrap gap-2">
        {visibleTags.map((tag) => (
          <span key={tag} className="chip">{tag}</span>
        ))}
        {hiddenTagCount ? <span className="chip">+{hiddenTagCount}</span> : null}
      </div>
      <div className="mt-6 grid grid-cols-2 gap-3 border-t border-slate-100 pt-4 text-sm text-slate-500">
        <span>Mention count: <strong className="font-medium text-slate-700">{item.mention_count ?? "N/A"}</strong></span>
        <span>Rank: <strong className="font-medium text-slate-700">{item.mention_rank ?? "N/A"}</strong></span>
      </div>
      <div className="mt-auto flex flex-wrap gap-3 pt-5">
        <Link href={`/resources/${item.id}`} className="button-primary min-h-10">
          View details <span aria-hidden="true" className="ml-2">-&gt;</span>
        </Link>
        <a href={item.resource_url} target="_blank" rel="noreferrer" className="button-secondary">
          Open resource
        </a>
      </div>
    </article>
  );
}
