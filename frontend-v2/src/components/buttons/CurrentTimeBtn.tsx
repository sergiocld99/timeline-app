import type { ButtonProps } from "@/types/props"

import { useTranslations } from "next-intl"
import { Clock } from "lucide-react"

import { Button } from "@/components/ui/button"

const CurrentTimeBtn = ({ handleClick, isActive }: ButtonProps) => {
  const t = useTranslations("Actions")
  const label = t("showTravelsAtCurrentTime")

  return (
    <Button
      variant={isActive ? "default" : "ghost"}
      size="icon"
      onClick={handleClick}
      aria-label={label}
      title={label}
      aria-pressed={isActive}
    >
      <Clock className="h-4 w-4" />
    </Button>
  )
}

export default CurrentTimeBtn
