export function TagGroup({ title, values }: { title: string; values: string[] }) {
  if (!values.length) {
    return null;
  }
  return (
    <section className="space-y-3">
      <h3 className="text-sm uppercase tracking-[0.2em] text-slate-500">{title}</h3>
      <div className="flex flex-wrap gap-2">
        {values.map((value) => (
          <span key={value} className="chip">{value}</span>
        ))}
      </div>
    </section>
  );
}
