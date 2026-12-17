"use client";

import type { StatByLine } from "@/types/stats";

import { useTranslations } from "next-intl";

import SortSelector from "./SortSelector";

export type LineSortOption = "rides" | "speed" | "duration" | "km";

type NumericLineStatKey = "count" | "averageSpeed" | "totalMinutes" | "totalKm";

export const LINE_SORT_VALUE_KEYS: Record<LineSortOption, NumericLineStatKey> = {
  rides: "count",
  speed: "averageSpeed",
  duration: "totalMinutes",
  km: "totalKm",
};

export const getLineSortValue = (stat: StatByLine, option: LineSortOption): number =>
  stat[LINE_SORT_VALUE_KEYS[option]];

export const sortLines = (stats: readonly StatByLine[], option: LineSortOption): StatByLine[] => {
  // Array#sort is stable, so ties keep the backend's rides/minutes/line order.
  return [...stats].sort((a, b) => getLineSortValue(b, option) - getLineSortValue(a, option));
};

type Props = {
  value: LineSortOption;
  onValueChange: (value: LineSortOption) => void;
};

const LineSortSelector = ({ value, onValueChange }: Props) => {
  const t = useTranslations("Lines");

  return (
    <SortSelector
      value={value}
      onValueChange={onValueChange}
      triggerClassName="w-36"
      options={[
        { value: "rides", label: t("sort.rides") },
        { value: "speed", label: t("sort.speed") },
        { value: "duration", label: t("sort.duration") },
        { value: "km", label: t("sort.km") },
      ]}
    />
  );
};

export default LineSortSelector;
