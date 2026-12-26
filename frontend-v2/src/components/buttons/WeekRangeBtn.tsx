import type { ButtonProps } from "@/types/props";

import { useTranslations } from "next-intl";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const WeekRangeBtn = ({ handleClick, isActive = false, disabled }: ButtonProps) => {
  const t = useTranslations("DateRange");

  return (
    <Button
      type="button"
      onClick={handleClick}
      disabled={disabled}
      variant={isActive ? "default" : "outline"}
      className={cn(isActive && "bg-green-600 hover:bg-green-700 text-white")}
      aria-label={t("week")}
      aria-pressed={isActive}
      title={t("week")}
    >
      W
    </Button>
  );
};

export default WeekRangeBtn;
