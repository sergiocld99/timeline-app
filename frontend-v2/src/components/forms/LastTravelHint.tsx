"use client";

import type { Travel } from "@/types/travel";

import { useLocale, useTranslations } from "next-intl";

import { extractTime } from "@/utils";
import { formatRecentDay } from "@/utils/date";

type Props = {
  lastTravel: Travel;
  origin: string;
};

const LastTravelHint = ({ lastTravel: { endTime, destination }, origin }: Props) => {
  const t = useTranslations("Creator");
  const locale = useLocale();
  const values = { date: formatRecentDay(endTime, locale), time: extractTime(endTime) };
  // Without the place, the line would read as the arrival at the chosen origin.
  const isElsewhere = destination && destination._id !== origin;

  return (
    <p className="text-sm text-gray-500 dark:text-gray-400">
      {isElsewhere ? t("lastTravelElsewhere", { ...values, place: destination.name }) : t("lastTravel", values)}
    </p>
  );
};

export default LastTravelHint;
