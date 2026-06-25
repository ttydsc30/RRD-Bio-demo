import { ImportForm } from "@/components/import-form";

export default function ImportPage() {
  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_0.8fr]">
      <ImportForm />
      <section className="panel p-6">
        <div className="text-sm uppercase tracking-[0.2em] text-slate-500">Feedback notes</div>
        <h1 className="mt-2 font-serif text-4xl">Product feedback workflow</h1>
        <div className="mt-6 space-y-4 text-slate-600">
          <p>This page no longer accepts CSV imports. It is now used to collect suggestions, error reports, and data correction requests from users.</p>
          <p>Each submission is stored locally with a timestamp so you can review feedback later and decide which changes should be applied to the site or dataset.</p>
        </div>
      </section>
    </div>
  );
}
