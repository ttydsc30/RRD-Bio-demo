import type { ReactNode } from "react";

import type { FacetItem } from "@/lib/types";

type SidebarProps = {
  categories: FacetItem[];
  formats: FacetItem[];
  disciplines: FacetItem[];
  current: Record<string, string | string[] | undefined>;
};

function appendParam(params: URLSearchParams, key: string, value: string | string[] | undefined) {
  if (Array.isArray(value)) {
    value.forEach((item) => {
      if (item) {
        params.append(key, item);
      }
    });
  } else if (value) {
    params.set(key, value);
  }
}

function buildHref(
  current: Record<string, string | string[] | undefined>,
  next: Record<string, string | string[] | undefined>
) {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries({ ...current, ...next })) {
    appendParam(params, key, value);
  }
  const query = params.toString();
  return `/resources${query ? `?${query}` : ""}`;
}

function getValues(current: Record<string, string | string[] | undefined>, key: string) {
  const value = current[key];
  if (!value) {
    return [];
  }
  return Array.isArray(value) ? value : [value];
}

function toggleValue(current: Record<string, string | string[] | undefined>, key: string, value: string) {
  const values = getValues(current, key);
  const nextValues = values.includes(value) ? values.filter((item) => item !== value) : [...values, value];
  return nextValues.length ? nextValues : undefined;
}

function FilterOption({
  label,
  count,
  href,
  selected
}: {
  label: string;
  count?: number;
  href: string;
  selected: boolean;
}) {
  return (
    <a
      href={href}
      aria-current={selected ? "true" : undefined}
      className={`group flex min-h-9 items-start gap-3 rounded-lg border px-2 py-1.5 text-sm leading-5 transition ${
        selected
          ? "border-teal-200 bg-teal-50 text-teal-950 shadow-sm"
          : "border-transparent text-slate-700 hover:bg-slate-50 hover:text-ink"
      }`}
    >
      <span
        aria-hidden="true"
        className={`mt-0.5 grid h-4 w-4 shrink-0 place-items-center rounded border transition ${
          selected
            ? "border-teal-700 bg-white text-black shadow-[0_0_0_2px_rgba(20,184,166,0.18)]"
            : "border-slate-300 bg-white text-transparent group-hover:border-teal-500"
        }`}
      >
        <svg viewBox="0 0 12 12" className="h-3 w-3" fill="none" stroke="currentColor" strokeWidth="2.2">
          <path d="M2.2 6.1 4.9 8.7 9.9 3.3" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </span>
      <span className="min-w-0 flex-1 truncate" title={label}>
        {label}
      </span>
      {typeof count === "number" ? <span className="shrink-0 tabular-nums text-slate-500">({count})</span> : null}
    </a>
  );
}

function FilterGroup({
  title,
  children,
  scroll = false
}: {
  title: string;
  children: ReactNode;
  scroll?: boolean;
}) {
  return (
    <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
      <div className="border-b border-slate-100 bg-slate-100/80 px-4 py-3 text-sm font-semibold text-ink">
        {title}
      </div>
      <div className={`space-y-1 p-2 ${scroll ? "max-h-72 overflow-y-auto pr-1" : ""}`}>{children}</div>
    </section>
  );
}

export function FilterSidebar({ categories, formats, disciplines, current }: SidebarProps) {
  return (
    <aside className="h-fit space-y-4">
      <div className="flex items-center justify-between px-1">
        <div className="text-sm uppercase tracking-[0.25em] text-slate-500">Filters</div>
        <a href="/resources" className="text-xs font-medium text-teal-700 hover:text-teal-900">
          Clear all
        </a>
      </div>
      <FilterGroup title="Accessibility">
        <FilterOption
          label="Accessible only"
          href={buildHref(current, { accessible: current.accessible === "true" ? undefined : "true", page: undefined })}
          selected={current.accessible === "true"}
        />
      </FilterGroup>
      <FilterGroup title="Category" scroll={categories.length > 7}>
        {categories.map((item) => (
          <FilterOption
            key={item.value}
            label={item.value}
            count={item.count}
            href={buildHref(current, { category: toggleValue(current, "category", item.value), page: undefined })}
            selected={getValues(current, "category").includes(item.value)}
          />
        ))}
      </FilterGroup>
      <FilterGroup title="Format" scroll={formats.length > 7}>
        {formats.map((item) => (
          <FilterOption
            key={item.value}
            label={item.value}
            count={item.count}
            href={buildHref(current, {
              resource_format: toggleValue(current, "resource_format", item.value),
              page: undefined
            })}
            selected={getValues(current, "resource_format").includes(item.value)}
          />
        ))}
      </FilterGroup>
      <FilterGroup title="Discipline" scroll={disciplines.length > 7}>
        {disciplines.map((item) => (
          <FilterOption
            key={item.value}
            label={item.value}
            count={item.count}
            href={buildHref(current, { discipline: toggleValue(current, "discipline", item.value), page: undefined })}
            selected={getValues(current, "discipline").includes(item.value)}
          />
        ))}
      </FilterGroup>
    </aside>
  );
}
