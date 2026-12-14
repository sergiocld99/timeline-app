import type { AnimationSegment } from "@/types/animated-timeline"
import type { Travel } from "@/types/travel"

import { useMemo } from "react"

import { getTravelLegs } from "@/utils/travelWaypoints"

import { COLOR_LIGHT_BLUE, MS_PER_TRAVEL_MINUTE, WEIGHT_COLOR_MAP } from "./constants"
import { useTick } from "./useTick"

type Props = {
  travels: Travel[]
  isAnimating: boolean
  zoom?: number
}

const buildSegments = (travels: Travel[]): AnimationSegment[] => {
  const segments: AnimationSegment[] = []
  let index = 0

  for (const travel of travels.toReversed()) {
    const legs = getTravelLegs(travel)
    const totalMs = Math.max(200, travel.duration * MS_PER_TRAVEL_MINUTE)
    const color = WEIGHT_COLOR_MAP[travel.weight.color] ?? COLOR_LIGHT_BLUE
    const totalLength = legs.reduce((sum, leg) => sum + leg.length, 0)

    for (const leg of legs) {
      segments.push({
        index,
        from: leg.from,
        to: leg.to,
        travel,
        durationMs: totalMs * (leg.length / totalLength),
        color,
      })
      index += 1
    }
  }

  return segments
}

export const useSegments = ({ travels, isAnimating, zoom }: Props) => {
  const segments = useMemo(() => (isAnimating ? buildSegments(travels) : []), [travels, isAnimating])
  const totalDuration = useMemo(
    () => segments.reduce((sum, s) => sum + s.durationMs, 0),
    [segments],
  )

  const { animPosition, animState, pendingZoom } = useTick({ segments, totalDuration, isAnimating, zoom })

  return { segments, animPosition, animState, pendingZoom }
}
