"use client";

import type { RouteDirection, Travel } from "@/types/travel";
import type { LucideIcon } from "lucide-react";

import { ArrowLeftRight, PlaneLandingIcon, PlaneTakeoffIcon } from "lucide-react";
import { useTranslations } from "next-intl";

import { cn } from "@/lib/utils";
import { getHoursAndMinutes } from "@/utils";
import { roundDecimals } from "@/utils/numbers";
import { filterByDirection, summarizeTravels } from "@/utils/travelRoute";

type Props = {
  travels: Travel[];
  locationAId: string;
  names: [string, string];
  value: RouteDirection;
  onValueChange: (value: RouteDirection) => void;
};

const RouteDirectionSelector = ({ travels, locationAId, names: [nameA, nameB], value, onValueChange }: Props) => {
  const t = useTranslations("RouteViewer");
  // The dashboard puts the user's home first in the route, so A → B is the outbound trip.
  const options: { direction: RouteDirection; label: string; Icon: LucideIcon }[] = [
    { direction: "all", label: t("bothDirections"), Icon: ArrowLeftRight },
    { direction: "forward", label: t("outbound", { place: nameB }), Icon: PlaneTakeoffIcon },
    { direction: "backward", label: t("return", { place: nameA }), Icon: PlaneLandingIcon },
  ];

  return (
    <div role="group" aria-label={t("direction")} className="flex flex-col gap-3 lg:w-96 lg:shrink-0">
      {options.map(({ direction, label, Icon }) => {
        const { count, averageDuration, averageDistance } = summarizeTravels(filterByDirection(travels, locationAId, direction));

        return (
          <button
            key={direction}
            type="button"
            aria-pressed={value === direction}
            onClick={() => onValueChange(direction)}
            className={cn(
              "flex flex-1 items-center justify-between gap-4 rounded-xl border p-4 text-left cursor-pointer transition-colors bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 hover:border-blue-400",
              value === direction && "border-blue-500 dark:border-blue-500 ring-1 ring-blue-500"
            )}
          >
            <span className="min-w-0">
              <span className="block text-sm text-gray-500 dark:text-gray-400">{label}</span>
              <span className="block text-xl font-bold text-gray-900 dark:text-white">{t("travelsCount", { count })}</span>
              {count > 0 && (
                <span className="block text-sm text-gray-700 dark:text-gray-300">
                  {t("averages", {
                    duration: getHoursAndMinutes(Math.round(averageDuration)),
                    distance: roundDecimals(averageDistance, 1),
                  })}
                </span>
              )}
            </span>
            <Icon
              aria-hidden="true"
              className={cn("h-7 w-7 shrink-0 text-gray-400 dark:text-gray-500", value === direction && "text-blue-500 dark:text-blue-500")}
            />
          </button>
        );
      })}
    </div>
  );
};

export default RouteDirectionSelector;
