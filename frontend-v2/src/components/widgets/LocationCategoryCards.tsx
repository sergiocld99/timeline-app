"use client";

import type { Jurisdiction } from "@/constants/jurisdictions";
import type { Location } from "@/types/location";

import { useMemo } from "react";
import Image from "next/image";
import { MapPinned, Building2, Flag } from "lucide-react";
import { useTranslations } from "next-intl";

import { JURISDICTIONS, getJurisdiction } from "@/constants/jurisdictions";
import { SUBDIVISION_FILTER_PREFIX, getPrefixForSubdivisionName } from "@/constants/subdivisions";

type LocationCategoryCardsProps = {
  locations: Location[];
  selectedValue: string | null;
  onSelect: (value: string | null) => void;
}

type CategoryStyle = {
  icon: typeof MapPinned;
  gradient: string;
  // Silhouette used as a watermark motif over the gradient
  image: string;
};

// In display order. Typed as a Record so a new jurisdiction cannot be left without its card.
const CATEGORY_STYLES: Record<Jurisdiction["key"], CategoryStyle> = {
  buenosAires: { icon: MapPinned, gradient: "from-emerald-500 to-green-700", image: "/categories/pba.png" },
  capital: { icon: Building2, gradient: "from-indigo-500 to-blue-700", image: "/categories/caba.png" },
  uruguay: { icon: Flag, gradient: "from-sky-400 to-cyan-600", image: "/categories/uy.png" },
};

const DISPLAY_ORDER = Object.keys(CATEGORY_STYLES);

const CATEGORIES = JURISDICTIONS
  .map(({ key, prefix }) => ({ titleKey: key, value: prefix, ...CATEGORY_STYLES[key] }))
  .sort((a, b) => DISPLAY_ORDER.indexOf(a.titleKey) - DISPLAY_ORDER.indexOf(b.titleKey));

const LocationCategoryCards = ({ locations, selectedValue, onSelect }: LocationCategoryCardsProps) => {
  const t = useTranslations("Locations.categories");

  const counts = useMemo(() => {
    const acc: Record<Jurisdiction["key"], number> = { buenosAires: 0, capital: 0, uruguay: 0 };
    for (const loc of locations) {
      const jurisdiction = getJurisdiction(loc.zipcode);
      if (jurisdiction) acc[jurisdiction.key] += 1;
    }
    return acc;
  }, [locations]);

  const hasSelection = !!selectedValue;
  // When a subdivision quick-filter is active (e.g. a partido or barrio), resolve
  // which category prefix it belongs to so that card stays selected too.
  const activeSubdivisionPrefix = selectedValue?.startsWith(SUBDIVISION_FILTER_PREFIX)
    ? getPrefixForSubdivisionName(selectedValue.slice(SUBDIVISION_FILTER_PREFIX.length))
    : undefined;

  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
      {CATEGORIES.map(({ value, titleKey, icon: Icon, gradient, image }) => {
        const isSelected = selectedValue === value || activeSubdivisionPrefix === value;
        // Dim the other cards only while some card is active; none is dimmed by default.
        const isDimmed = hasSelection && !isSelected;
        return (
          <button
            key={value}
            onClick={() => onSelect(isSelected ? null : value)}
            aria-pressed={isSelected}
            className={`group relative flex cursor-pointer flex-col justify-between gap-6 overflow-hidden rounded-2xl bg-gradient-to-br ${gradient}
              min-h-36 sm:min-h-44 p-5 text-left text-white shadow-md transition-all
              hover:shadow-xl hover:-translate-y-0.5 focus:outline-none focus-visible:ring-4 focus-visible:ring-white/40
              ${isSelected ? "ring-4 ring-white/70 shadow-xl" : ""}
              ${isDimmed ? "opacity-50 saturate-75 hover:opacity-100" : ""}`}
          >
            {/* Map silhouette as a decorative watermark motif */}
            <Image
              src={image}
              alt=""
              aria-hidden
              width={200}
              height={200}
              className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 h-32 w-auto object-contain opacity-20
                mix-blend-overlay transition-transform duration-300 group-hover:scale-105"
            />

            <Icon className="relative h-9 w-9 opacity-90 drop-shadow-sm" strokeWidth={1.75} />
            <div className="relative flex flex-col justify-end">
              <span className="text-xl font-semibold drop-shadow-sm">{t(titleKey)}</span>
              <span className="text-sm text-white/85">
                {t("count", { count: counts[titleKey] })}
              </span>
            </div>
          </button>
        );
      })}
    </div>
  );
};

export default LocationCategoryCards;
