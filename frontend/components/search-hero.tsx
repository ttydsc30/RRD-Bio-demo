import Link from "next/link";

export function SearchHero() {
  return (
    <section className="panel overflow-hidden">
      <div className="grid gap-8 px-6 py-8 md:grid-cols-[1.35fr_0.85fr] md:px-10 md:py-12">
        <div className="space-y-5">
          <div className="inline-flex rounded-full border border-teal-200 bg-teal-50 px-4 py-1 text-sm text-teal-800">
            Dataset-driven biomedical discovery
          </div>
          <div className="max-w-3xl space-y-3">
            <h1 className="font-serif text-4xl leading-tight md:text-5xl">
              Find biomedical tools, portals, registries, and databases from one structured catalog.
            </h1>
            <p className="max-w-2xl text-base leading-7 text-slate-600 md:text-lg">
              Query summaries, core functions, MeSH themes, disciplines, tags, and biomedical entities from a structured
              URL resource dataset.
            </p>
          </div>
          <form action="/resources" className="flex flex-col gap-3 md:flex-row">
            <input
              type="text"
              name="q"
              placeholder="Search disease, gene, protein, pathway, function, or keyword"
              className="min-h-14 flex-1 rounded-xl border border-slate-300 bg-white px-5 text-base outline-none ring-0 placeholder:text-slate-400 focus:border-teal-600"
            />
            <button className="min-h-14 rounded-xl bg-ink px-6 text-base font-medium text-white transition hover:bg-teal-900">
              Search resources
            </button>
          </form>
          <div className="flex flex-wrap gap-3 text-sm text-slate-500">
            <span>Quick search:</span>
            <Link href="/resources?q=BRCA1" className="chip">BRCA1</Link>
            <Link href="/resources?q=protein%20structure" className="chip">protein structure</Link>
            <Link href="/resources?q=COPD" className="chip">COPD</Link>
          </div>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-slate-950 p-5 text-white shadow-panel">
          <div className="flex items-center justify-between gap-4 border-b border-white/10 pb-4">
            <div>
              <div className="text-sm uppercase tracking-[0.22em] text-white/55">Catalog preview</div>
              <div className="mt-1 font-serif text-2xl">Entity-aware records</div>
            </div>
            <div className="rounded-full border border-emerald-300/40 bg-emerald-400/10 px-3 py-1 text-sm text-emerald-100">
              Live dataset
            </div>
          </div>
          <div className="mt-5 grid gap-3">
            {[
              ["Genes", "BRCA1, EGFR, TP53"],
              ["Diseases", "COPD, cancer, diabetes"],
              ["Resource types", "Tools, databases, registries"],
              ["Discovery paths", "Tags, MeSH terms, similarity"]
            ].map(([label, value]) => (
              <div key={label} className="rounded-xl border border-white/10 bg-white/[0.06] px-4 py-3">
                <div className="text-xs uppercase tracking-[0.18em] text-white/45">{label}</div>
                <div className="mt-1 text-base text-white/90">{value}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
