"use client";

import type { Travel } from "@/types/travel";

import { useTranslations } from "next-intl";

import SortSelector from "./SortSelector";

export type TravelSortOption = "date" | "duration" | "distance";

export const sortTravels = (travels: Travel[], option: TravelSortOption): Travel[] => {
  if (option === "duration") {
    return [...travels].sort((a, b) => b.duration - a.duration);
  }
  if (option === "distance") {
    return [...travels].sort((a, b) => b.distance - a.distance);
  }
  return [...travels].sort((a, b) => b.startTime.localeCompare(a.startTime));
};

type Props = {
  value: TravelSortOption;
  onValueChange: (value: TravelSortOption) => void;
};

const TravelSortSelector = ({ value, onValueChange }: Props) => {
  const t = useTranslations("Travels");

  return (
    <SortSelector
      value={value}
      onValueChange={onValueChange}
      triggerClassName="w-44"
      options={[
        { value: "date", label: t("sort.date") },
        { value: "duration", label: t("sort.duration") },
        { value: "distance", label: t("sort.distance") },
      ]}
    />
  );
};

export default TravelSortSelector;
