"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const navItems = [
  { href: "/", label: "Overview" },
  { href: "/resources", label: "Browse" },
  { href: "/search", label: "Search" },
  { href: "/stats", label: "Statistics" },
  { href: "/admin/import", label: "Feedback" }
];

export function Header() {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-20 border-b border-slate-200/80 bg-white/90 backdrop-blur">
      <div className="container-shell flex flex-col gap-4 py-5 md:flex-row md:items-center md:justify-between">
        <Link href="/" className="space-y-1">
          <div className="text-xs uppercase tracking-[0.28em] text-teal-700">Biomedical Resource Registry</div>
          <div className="font-serif text-2xl text-ink">Resource Discovery Platform</div>
        </Link>
        <nav className="flex flex-wrap gap-2">
          {navItems.map((item) => {
            const isActive = item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={isActive ? "page" : undefined}
                className={`rounded-full border px-4 py-2 text-sm transition ${
                  isActive
                    ? "border-teal-200 bg-teal-50 text-teal-900"
                    : "border-slate-200 bg-white text-slate-700 hover:border-teal-500 hover:text-teal-800"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
