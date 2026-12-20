"use client";

import type { Visit } from "@/types/visit";

import { useTranslations } from "next-intl";

import SortSelector from "./SortSelector";

export type SortOption = "date" | "duration";

export const sortVisits = (visits: Visit[], option: SortOption): Visit[] => {
  if (option === "duration") {
    return [...visits].sort((a, b) => b.durationMinutes - a.durationMinutes);
  }
  return [...visits].sort((a, b) => b.arrivalTime.localeCompare(a.arrivalTime));
};

type Props = {
  value: SortOption;
  onValueChange: (value: SortOption) => void;
};

const VisitSortSelector = ({ value, onValueChange }: Props) => {
  const t = useTranslations("Visits");

  return (
    <SortSelector
      value={value}
      onValueChange={onValueChange}
      triggerClassName="w-44"
      options={[
        { value: "date", label: t("sort.date") },
        { value: "duration", label: t("sort.duration") },
      ]}
    />
  );
};

export default VisitSortSelector;
