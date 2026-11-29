import type { TravelMapPosition } from "@/types/map"

import { Marker } from "react-leaflet"

import { getHeadingForPosition } from "@/utils/travelDirection"

import { currentTimeArrow } from "./icons"

const CurrentTimeMarkers = ({ positions }: { positions: TravelMapPosition[] }) => {
  return (
    <>
      {positions.map(({ travel, position }) => (
        <Marker
          key={`current-time-${travel._id}`}
          position={position}
          icon={currentTimeArrow(getHeadingForPosition(travel, position), travel.modeOfTransport)}
          zIndexOffset={1000}
        />
      ))}
    </>
  )
}

export default CurrentTimeMarkers
