import { CircleCheck, CircleHelp, CircleX } from "lucide-react";
import type { Availability, Lang } from "@/lib/types";
import { getDict } from "@/lib/i18n";

const STYLES: Record<Availability, string> = {
  available: "border-herb-700 bg-herb-50 text-herb-900",
  "out-of-stock": "border-red-700 bg-red-50 text-red-900",
  enquire: "border-earth-600 bg-gold-300/30 text-earth-900",
};

/** Icon + text + border so meaning never depends on colour alone. */
export default function AvailabilityBadge({ availability, lang }: { availability: Availability; lang: Lang }) {
  const t = getDict(lang);
  const Icon = availability === "available" ? CircleCheck : availability === "out-of-stock" ? CircleX : CircleHelp;
  return (
    <span className={`badge ${STYLES[availability]}`}>
      <Icon aria-hidden className="h-3.5 w-3.5" />
      {t.availability[availability]}
    </span>
  );
}
