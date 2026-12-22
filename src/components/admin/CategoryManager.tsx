"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { deleteCategoryAction, saveCategoryAction } from "@/app/admin/actions";
import type { Category } from "@/lib/types";

function Row({ c }: { c: Category | null }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const id = c?.slug ?? "new";
  function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const fd = new FormData(form);
    start(async () => {
      const r = await saveCategoryAction(fd);
      setMsg({ ok: !!r.ok, text: r.message ?? "" });
      if (r.ok) { if (!c) form.reset(); router.refresh(); }
    });
  }
  return (
    <form onSubmit={submit} className="grid items-end gap-2 border-t border-earth-600/10 p-3 sm:grid-cols-[1fr_1fr_1fr_6rem_auto]">
      <input type="hidden" name="originalSlug" value={c?.slug ?? ""} />
      <div><label className="label" htmlFor={`en-${id}`}>English name</label><input id={`en-${id}`} name="nameEn" defaultValue={c?.nameEn} required className="input" /></div>
      <div><label className="label" htmlFor={`ha-${id}`}>Hausa name</label><input id={`ha-${id}`} name="nameHa" defaultValue={c?.nameHa} required className="input" /></div>
      <div><label className="label" htmlFor={`sl-${id}`}>Slug</label><input id={`sl-${id}`} name="slug" defaultValue={c?.slug} readOnly={!!c} placeholder="auto" className="input read-only:bg-cream-100" /></div>
      <div><label className="label" htmlFor={`so-${id}`}>Order</label><input id={`so-${id}`} name="sortOrder" type="number" min={0} defaultValue={c?.sortOrder ?? 0} className="input" /></div>
      <div className="flex gap-2">
        <button type="submit" disabled={pending} className="btn btn-primary btn-sm">{c ? "Save" : "Add"}</button>
        {c && <button type="button" disabled={pending} onClick={() => { if (confirm(`Delete category "${c.nameEn}"? Its products become uncategorised.`)) start(async () => { const r = await deleteCategoryAction(c.slug); setMsg({ ok: !!r.ok, text: r.message ?? "" }); router.refresh(); }); }} className="btn btn-danger btn-sm">Delete</button>}
      </div>
      {msg && <p role={msg.ok ? "status" : "alert"} className={`sm:col-span-5 text-sm font-semibold ${msg.ok ? "" : "text-red-800"}`}>{msg.text}</p>}
    </form>
  );
}

export default function CategoryManager({ categories }: { categories: Category[] }) {
  return (
    <div className="card">
      <div className="p-3 font-bold">Add category</div>
      <Row c={null} />
      <div className="border-t-2 border-herb-700 p-3 font-bold">Existing categories</div>
      {categories.map((c) => <Row key={c.slug} c={c} />)}
    </div>
  );
}
