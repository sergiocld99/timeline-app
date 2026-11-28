import type { TravelMapPosition } from "@/types/map"

import { Marker } from "react-leaflet"

import { currentTimeIcon } from "./icons"

const CurrentTimeMarkers = ({ positions }: { positions: TravelMapPosition[] }) => {
  return (
    <>
      {positions.map(({ travel, position }) => (
        <Marker key={`current-time-${travel._id}`} position={position} icon={currentTimeIcon} />
      ))}
    </>
  )
}

export default CurrentTimeMarkers
