"use client";

import { useState, useTransition } from "react";
import { saveSettingsAction, type ActionState } from "@/app/admin/actions";
import type { SiteSettings } from "@/lib/types";
import { DEFAULT_TEMPLATES, buildMessage, buildWhatsAppUrl, normalizePhone } from "@/lib/whatsapp";

export default function SettingsForm({ initial }: { initial: SiteSettings }) {
  const [v, setV] = useState(initial);
  const [state, setState] = useState<ActionState | null>(null);
  const [pending, start] = useTransition();
  const errors = state?.errors ?? {};
  const set = <K extends keyof SiteSettings>(k: K, val: SiteSettings[K]) => setV((p) => ({ ...p, [k]: val }));
  const phone = normalizePhone(v.whatsappNumber);
  const sample = (l: "ha" | "en") => buildMessage({ lang: l, template: l === "ha" ? v.waTemplateHa : v.waTemplateEn, vars: { product: "Samfurin Gwaji", ref: "demo-sample-1", url: "https://example.com/products/demo-sample-1" } });
  const testUrl = buildWhatsAppUrl(phone, sample("en"));

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const fd = new FormData();
    Object.entries(v).forEach(([k, val]) => fd.set(k, String(val)));
    setState(null);
    start(async () => setState(await saveSettingsAction(fd)));
  }
  const err = (k: string) => (errors[k] ? <p className="mt-1 text-sm font-semibold text-red-800">{errors[k]}</p> : null);

  return (
    <form onSubmit={submit} className="space-y-6" noValidate>
      {state?.message && <p role={state.ok ? "status" : "alert"} className={`rounded-xl border-2 p-3 font-semibold ${state.ok ? "border-herb-700 bg-herb-50" : "border-red-700 bg-red-50"}`}>{state.message}</p>}
      <fieldset className="card space-y-4 p-4"><legend className="px-1 text-lg font-bold">General</legend>
        <div><label className="label" htmlFor="siteName">Site name</label><input id="siteName" className="input" value={v.siteName} onChange={(e) => set("siteName", e.target.value)} maxLength={80} />{err("siteName")}</div>
        <div><label className="label" htmlFor="defaultLanguage">Default language (first visit)</label>
          <select id="defaultLanguage" className="input" value={v.defaultLanguage} onChange={(e) => set("defaultLanguage", e.target.value as "ha" | "en")}><option value="ha">Hausa</option><option value="en">English</option></select></div>
      </fieldset>
      <fieldset className="card space-y-4 p-4"><legend className="px-1 text-lg font-bold">WhatsApp</legend>
        <div>
          <label className="label" htmlFor="whatsappNumber">Business WhatsApp number</label>
          <input id="whatsappNumber" className="input" inputMode="numeric" value={v.whatsappNumber} onChange={(e) => set("whatsappNumber", e.target.value)} placeholder="Example format only: 2348012345678" />
          <p className="mt-1 text-xs text-earth-700">International format, digits only: country code first, no +, no spaces, no leading 0. Nigeria example format: 234 followed by the number without its first 0.</p>
          {err("whatsappNumber")}
          {v.whatsappNumber && !phone && <p className="mt-1 text-sm font-semibold text-red-800">This does not look like a valid number yet.</p>}
        </div>
        <div><label className="label" htmlFor="waTemplateEn">Message template (English) — optional</label>
          <textarea id="waTemplateEn" className="input min-h-[110px]" value={v.waTemplateEn} onChange={(e) => set("waTemplateEn", e.target.value)} placeholder={DEFAULT_TEMPLATES.en} />{err("waTemplateEn")}</div>
        <div><label className="label" htmlFor="waTemplateHa">Message template (Hausa) — optional</label>
          <textarea id="waTemplateHa" className="input min-h-[110px]" value={v.waTemplateHa} onChange={(e) => set("waTemplateHa", e.target.value)} placeholder={DEFAULT_TEMPLATES.ha} />{err("waTemplateHa")}</div>
        <p className="text-xs text-earth-700">Placeholders: <code>{"{product}"}</code> (Hausa product name), <code>{"{ref}"}</code> (product reference), <code>{"{url}"}</code> (product page link). Leave a template empty to use the built-in default. Do not ask visitors for health details.</p>
        <div className="rounded-xl bg-cream-100 p-3 text-sm"><b>Preview (English):</b><pre className="mt-1 whitespace-pre-wrap font-sans">{sample("en")}</pre>
          {testUrl ? <a className="mt-2 inline-block font-bold underline" href={testUrl} target="_blank" rel="noopener noreferrer">Test this link in WhatsApp</a> : <p className="mt-2 font-semibold">Enter a valid number to test the link.</p>}</div>
      </fieldset>
      <fieldset className="card space-y-4 p-4"><legend className="px-1 text-lg font-bold">Public contact details (optional)</legend>
        <div><label className="label" htmlFor="contactPhoneDisplay">Phone (as displayed)</label><input id="contactPhoneDisplay" className="input" value={v.contactPhoneDisplay} onChange={(e) => set("contactPhoneDisplay", e.target.value)} maxLength={40} /></div>
        <div><label className="label" htmlFor="contactEmail">Email</label><input id="contactEmail" type="email" className="input" value={v.contactEmail} onChange={(e) => set("contactEmail", e.target.value)} maxLength={120} />{err("contactEmail")}</div>
        <div><label className="label" htmlFor="contactLocation">Location (broad area)</label><input id="contactLocation" className="input" value={v.contactLocation} onChange={(e) => set("contactLocation", e.target.value)} maxLength={160} /></div>
      </fieldset>
      <button type="submit" disabled={pending} className="btn btn-primary">{pending ? "Saving…" : "Save settings"}</button>
    </form>
  );
}
