import { SimilarResources } from "@/components/similar-resources";
import { TagGroup } from "@/components/tag-group";
import { getResource } from "@/lib/api";

export default async function ResourceDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const resource = await getResource(id);

  return (
    <div className="space-y-6">
      <section className="panel p-6 md:p-8">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
          <div className="space-y-4">
            <div className="text-sm uppercase tracking-[0.2em] text-slate-500">
              {resource.resource_category || "Uncategorized"} / {resource.resource_subcategory || "General"}
            </div>
            <div>
              <h1 className="font-serif text-4xl md:text-5xl">{resource.title}</h1>
              <a href={resource.resource_url} target="_blank" rel="noreferrer" className="mt-3 block text-base text-teal-700 underline">
                {resource.resource_url}
              </a>
            </div>
            <p className="max-w-3xl text-base leading-7 text-slate-600">
              {resource.resource_summary || "No summary is available for this resource."}
            </p>
          </div>
          <div className="grid min-w-[240px] gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-3">
            <div className="rounded-xl bg-white p-4">
              <div className="text-sm text-slate-500">Accessible</div>
              <div className="mt-1 text-xl">{resource.url_accessible ? "Yes" : "Unknown / No"}</div>
            </div>
            <div className="rounded-xl bg-white p-4">
              <div className="text-sm text-slate-500">Mention count</div>
              <div className="mt-1 text-xl">{resource.mention_count ?? "N/A"}</div>
            </div>
            <div className="rounded-xl bg-white p-4">
              <div className="text-sm text-slate-500">Mention rank</div>
              <div className="mt-1 text-xl">{resource.mention_rank ?? "N/A"}</div>
            </div>
          </div>
        </div>
      </section>

      <section className="grid gap-6 xl:grid-cols-[1.25fr_0.75fr]">
        <div className="panel space-y-6 p-6">
          <div>
            <h2 className="section-title">Structured Metadata</h2>
            <p className="mt-2 text-slate-600">{resource.resource_core_function || "No core function summary is available."}</p>
          </div>
          <div className="grid gap-5 md:grid-cols-2">
            <TagGroup title="Capability tags" values={resource.tags.capability || []} />
            <TagGroup title="Keywords" values={resource.tags.keyword || []} />
            <TagGroup title="Disciplines" values={resource.tags.discipline || []} />
            <TagGroup title="MeSH terms" values={resource.tags.mesh || []} />
          </div>
          <div className="grid gap-5 md:grid-cols-2">
            <TagGroup title="Diseases" values={resource.entities.disease || []} />
            <TagGroup title="Genes" values={resource.entities.gene || []} />
            <TagGroup title="Proteins" values={resource.entities.protein || []} />
            <TagGroup title="Pathways" values={resource.entities.pathway || []} />
          </div>
        </div>

        <div>
          <div className="panel p-6">
            <div className="text-sm uppercase tracking-[0.2em] text-slate-500">Technical fields</div>
            <dl className="mt-4 divide-y divide-slate-100 text-sm text-slate-700">
              <div className="flex justify-between gap-4 py-3">
                <dt>Domain</dt>
                <dd>{resource.domain || "N/A"}</dd>
              </div>
              <div className="flex justify-between gap-4 py-3">
                <dt>Format</dt>
                <dd>{resource.resource_format || "N/A"}</dd>
              </div>
              <div className="flex justify-between gap-4 py-3">
                <dt>Content type</dt>
                <dd>{resource.http_content_type || "N/A"}</dd>
              </div>
              <div className="flex justify-between gap-4 py-3">
                <dt>Mention share</dt>
                <dd>{resource.mention_share || "N/A"}</dd>
              </div>
            </dl>
          </div>
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="section-title">Similar Resources</h2>
        <SimilarResources items={resource.similar_resources} />
      </section>
    </div>
  );
}
