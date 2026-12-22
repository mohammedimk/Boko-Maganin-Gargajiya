"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { Languages } from "lucide-react";
import { LANG_COOKIE } from "@/config/site";
import type { Lang } from "@/lib/types";
import { getDict } from "@/lib/i18n";

export default function LanguageSwitch({ lang }: { lang: Lang }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const t = getDict(lang);

  function choose(next: Lang) {
    if (next === lang) return;
    document.cookie = `${LANG_COOKIE}=${next}; Path=/; Max-Age=31536000; SameSite=Lax`;
    document.documentElement.lang = next;
    start(() => router.refresh());
  }

  return (
    <div role="group" aria-label={t.lang.switchTo} className="flex items-center gap-1 rounded-xl border-2 border-herb-700 bg-white p-0.5" aria-busy={pending}>
      <Languages aria-hidden className="ml-1.5 hidden h-4 w-4 text-herb-800 sm:block" />
      {(["ha", "en"] as Lang[]).map((l) => (
        <button
          key={l}
          type="button"
          lang={l}
          onClick={() => choose(l)}
          aria-pressed={lang === l}
          className={`min-h-[40px] min-w-[44px] rounded-lg px-2.5 text-sm font-bold ${lang === l ? "bg-herb-700 text-white" : "text-herb-800 hover:bg-herb-50"}`}
        >
          <span aria-hidden className="sm:hidden">{l === "ha" ? "HA" : "EN"}</span>
          <span className="hidden sm:inline">{l === "ha" ? "Hausa" : "English"}</span>
          <span className="sr-only sm:hidden">{l === "ha" ? "Hausa" : "English"}</span>
        </button>
      ))}
    </div>
  );
}
