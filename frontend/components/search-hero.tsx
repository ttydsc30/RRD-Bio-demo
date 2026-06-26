import Link from "next/link";

const featureLinks = [
  {
    href: "/resources",
    label: "Browse Catalog",
    body: "Scan all records, sort by mentions, and filter by access, category, format, or discipline.",
    mark: "01"
  },
  {
    href: "/search",
    label: "Advanced Search",
    body: "Combine keywords with entity type, entity value, category, and discipline fields.",
    mark: "02"
  },
  {
    href: "/stats",
    label: "Dataset Statistics",
    body: "Review coverage across resources, categories, disciplines, and accessibility.",
    mark: "03"
  }
];

export function SearchHero() {
  return (
    <section className="panel overflow-hidden border-teal-100/80 bg-white/95">
      <div className="grid gap-8 px-6 py-8 md:grid-cols-[1.2fr_0.8fr] md:px-10 md:py-12">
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
            <button className="button-primary min-h-14 px-6 text-base">
              Search resources <span aria-hidden="true" className="ml-2">-&gt;</span>
            </button>
          </form>
          <div className="flex flex-wrap gap-3 text-sm text-slate-500">
            <span>Quick search:</span>
            <Link href="/resources?q=BRCA1" className="chip">BRCA1</Link>
            <Link href="/resources?q=protein%20structure" className="chip">protein structure</Link>
            <Link href="/resources?q=COPD" className="chip">COPD</Link>
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 shadow-inner">
          <div className="rounded-lg border border-slate-200 bg-white p-4">
            <div className="flex items-center justify-between gap-4 border-b border-slate-100 pb-4">
              <div>
                <div className="text-xs uppercase tracking-[0.22em] text-slate-500">Start from a task</div>
                <div className="mt-1 font-serif text-2xl">Choose a discovery path</div>
              </div>
              <div className="rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-sm text-emerald-700">
                Live dataset
              </div>
            </div>
            <div className="mt-4 grid gap-3">
              {featureLinks.map((item) => (
                <Link key={item.href} href={item.href} className="action-card group p-4">
                  <div className="flex items-start gap-4">
                    <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-teal-50 text-sm font-semibold text-teal-800">
                      {item.mark}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="flex items-center justify-between gap-3 font-semibold text-ink">
                        {item.label}
                        <span aria-hidden="true" className="text-teal-700 transition group-hover:translate-x-1">-&gt;</span>
                      </span>
                      <span className="mt-1 block text-sm leading-5 text-slate-600">{item.body}</span>
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </div>
          <div className="mt-3 grid grid-cols-2 gap-3 text-sm">
            <div>
              <div className="rounded-lg border border-slate-200 bg-white px-4 py-3">
                <div className="text-xs uppercase tracking-[0.18em] text-slate-500">Entities</div>
                <div className="mt-1 font-medium text-slate-800">Genes, diseases, proteins</div>
              </div>
            </div>
            <div className="rounded-lg border border-slate-200 bg-white px-4 py-3">
              <div className="text-xs uppercase tracking-[0.18em] text-slate-500">Paths</div>
              <div className="mt-1 font-medium text-slate-800">Tags, MeSH, similarity</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
