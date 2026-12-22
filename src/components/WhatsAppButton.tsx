import { MessageCircle } from "lucide-react";
import type { Lang } from "@/lib/types";
import { getDict } from "@/lib/i18n";

interface Props {
  href: string | null;
  label: string;
  lang: Lang;
  variant?: "primary" | "secondary";
  size?: "md" | "sm";
  fullWidth?: boolean;
}

/**
 * Opens WhatsApp click-to-chat in a new tab. rel="noopener noreferrer" protects the opener.
 * No valid number => the action is disabled (never a broken link). In development a setup warning is shown.
 */
export default function WhatsAppButton({ href, label, lang, variant = "primary", size = "md", fullWidth = true }: Props) {
  const t = getDict(lang);
  const cls = `btn ${variant === "primary" ? "btn-primary" : "btn-secondary"} ${size === "sm" ? "btn-sm" : ""} ${fullWidth ? "w-full" : ""}`;
  if (!href) {
    const isDev = process.env.NODE_ENV !== "production";
    return (
      <div className={fullWidth ? "w-full" : ""}>
        <button type="button" disabled className={cls} aria-disabled="true">
          <MessageCircle aria-hidden className="h-5 w-5" />
          {label}
        </button>
        <p role={isDev ? "alert" : undefined} className="mt-1 text-xs font-medium text-earth-700">
          {isDev ? t.wa.devWarning : t.wa.unavailable}
        </p>
      </div>
    );
  }
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className={`${cls} no-underline`}>
      <MessageCircle aria-hidden className="h-5 w-5" />
      {label}
      <span className="sr-only"> {t.wa.opensNew}</span>
    </a>
  );
}
