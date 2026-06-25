import Link from "next/link";

import { SimilarResource } from "@/lib/types";

export function SimilarResources({ items }: { items: SimilarResource[] }) {
  if (!items.length) {
    return (
      <div className="panel p-5 text-sm text-slate-500">
        No similar resources were resolved from the current dataset.
      </div>
    );
  }

  return (
    <div className="grid gap-4">
      {items.map((item) => (
        <div key={`${item.rank_order}-${item.resource_url}`} className="panel p-5">
          <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
            <div>
              <div className="text-xs uppercase tracking-[0.2em] text-slate-500">Recommendation #{item.rank_order || "-"}</div>
              {item.resource_id ? (
                <Link href={`/resources/${item.resource_id}`} className="mt-1 block font-serif text-2xl hover:text-teal-700">
                  {item.title || item.resource_url}
                </Link>
              ) : (
                <div className="mt-1 font-serif text-2xl">{item.title || item.resource_url}</div>
              )}
              <a href={item.resource_url} className="mt-1 block text-sm text-slate-500 underline" target="_blank" rel="noreferrer">
                {item.resource_url}
              </a>
            </div>
            <div className="chip">
              Similarity: {item.similarity_score ?? "N/A"}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
