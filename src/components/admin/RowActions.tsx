"use client";

import { useRouter } from "next/navigation";
import { useRef, useState, useTransition } from "react";
import { deleteProductAction, setAvailabilityAction, setPublishedAction } from "@/app/admin/actions";

export default function RowActions({ id, name, published, availability }: { id: string; name: string; published: boolean; availability: string }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [msg, setMsg] = useState<string | null>(null);
  const dlg = useRef<HTMLDialogElement>(null);

  function run(fn: () => Promise<{ ok?: boolean; message?: string }>) {
    setMsg(null);
    start(async () => {
      const r = await fn();
      if (!r.ok) setMsg(r.message ?? "Failed");
      router.refresh();
    });
  }

  return (
    <div className="flex flex-col gap-2" aria-busy={pending}>
      <div className="flex flex-wrap gap-2">
        <button type="button" disabled={pending} onClick={() => run(() => setPublishedAction(id, !published))} className="btn btn-secondary btn-sm">{published ? "Unpublish" : "Publish"}</button>
        <button type="button" disabled={pending} onClick={() => run(() => setAvailabilityAction(id, availability === "out-of-stock" ? "available" : "out-of-stock"))} className="btn btn-secondary btn-sm">
          {availability === "out-of-stock" ? "Mark in stock" : "Mark out of stock"}
        </button>
        <button type="button" disabled={pending} onClick={() => dlg.current?.showModal()} className="btn btn-danger btn-sm">Delete</button>
      </div>
      {msg && <p role="alert" className="text-xs font-semibold text-red-800">{msg}</p>}
      <dialog ref={dlg} aria-labelledby={`del-${id}`} className="max-w-md rounded-2xl p-6 backdrop:bg-black/50">
        <h2 id={`del-${id}`} className="text-lg font-bold">Delete this product?</h2>
        <p className="mt-2"><b>{name}</b> will be permanently deleted, together with its photograph. This cannot be undone. Consider unpublishing instead.</p>
        <div className="mt-5 flex justify-end gap-3">
          <button type="button" autoFocus onClick={() => dlg.current?.close()} className="btn btn-secondary btn-sm">Cancel</button>
          <button type="button" onClick={() => { dlg.current?.close(); run(() => deleteProductAction(id)); }} className="btn btn-danger btn-sm">Yes, delete</button>
        </div>
      </dialog>
    </div>
  );
}
