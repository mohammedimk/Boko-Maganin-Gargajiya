"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Menu, X } from "lucide-react";

export interface NavLink { href: string; label: string }

export default function MobileNav({ links, categories, menuLabel, closeLabel, categoriesLabel, children }: {
  links: NavLink[]; categories: NavLink[]; menuLabel: string; closeLabel: string; categoriesLabel: string; children?: React.ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const btn = useRef<HTMLButtonElement>(null);

  useEffect(() => { setOpen(false); }, [pathname]);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") { setOpen(false); btn.current?.focus(); } };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <div className="lg:hidden">
      <button ref={btn} type="button" onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-controls="mobile-nav" className="btn btn-secondary btn-sm min-w-[48px]">
        {open ? <X aria-hidden className="h-5 w-5" /> : <Menu aria-hidden className="h-5 w-5" />}
        <span className="sr-only">{open ? closeLabel : menuLabel}</span>
      </button>
      {open && (
        <nav id="mobile-nav" aria-label={menuLabel} className="absolute inset-x-0 top-full z-40 max-h-[80vh] overflow-y-auto border-b-2 border-herb-700 bg-cream-50 p-4 shadow-lg">
          {children}
          <ul className="mt-4 space-y-1">
            {links.map((l) => (
              <li key={l.href}><Link href={l.href} className="block rounded-lg px-3 py-3 text-lg font-semibold hover:bg-herb-50">{l.label}</Link></li>
            ))}
          </ul>
          <p className="mt-4 px-3 text-sm font-bold uppercase tracking-wide text-earth-700">{categoriesLabel}</p>
          <ul className="mt-1 grid grid-cols-2 gap-1">
            {categories.map((c) => (
              <li key={c.href}><Link href={c.href} className="block rounded-lg px-3 py-2.5 hover:bg-herb-50">{c.label}</Link></li>
            ))}
          </ul>
        </nav>
      )}
    </div>
  );
}
