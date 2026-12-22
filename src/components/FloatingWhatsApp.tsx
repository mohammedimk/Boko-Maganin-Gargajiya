import { MessageCircle } from "lucide-react";
import type { Lang } from "@/lib/types";
import { getDict } from "@/lib/i18n";

/** Site-wide general WhatsApp button. Rendered only when a valid number is configured. */
export default function FloatingWhatsApp({ href, lang }: { href: string | null; lang: Lang }) {
  if (!href) return null;
  const t = getDict(lang);
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className="btn btn-primary fixed bottom-4 right-4 z-30 rounded-full shadow-lg no-underline">
      <MessageCircle aria-hidden className="h-5 w-5" />
      <span className="hidden sm:inline">{t.wa.general}</span>
      <span className="sr-only sm:hidden">{t.wa.general} {t.wa.opensNew}</span>
    </a>
  );
}
