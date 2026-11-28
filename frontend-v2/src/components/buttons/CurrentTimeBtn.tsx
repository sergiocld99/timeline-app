import type { ButtonProps } from "@/types/props"

import { Clock } from "lucide-react"

import { Button } from "@/components/ui/button"

const CurrentTimeBtn = ({ handleClick, isActive }: ButtonProps) => {
  return (
    <Button
      variant={isActive ? "default" : "ghost"}
      size="icon"
      onClick={handleClick}
      aria-label="Show travels at current time"
    >
      <Clock className="h-4 w-4" />
    </Button>
  )
}

export default CurrentTimeBtn
