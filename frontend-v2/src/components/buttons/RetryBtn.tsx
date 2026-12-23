import type { ButtonProps } from "@/types/props";

import { RotateCw } from "lucide-react";
import { useTranslations } from "next-intl";

import { Button } from "@/components/ui/button";

const RetryBtn = ({ handleClick, disabled }: ButtonProps) => {
  const t = useTranslations("Actions");

  return (
    <Button type="button" onClick={handleClick} disabled={disabled} variant="outline" size="sm" className="gap-2">
      <RotateCw className="h-4 w-4" />
      {t("retry")}
    </Button>
  );
};

export default RetryBtn;
