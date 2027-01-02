import type { HourPart } from "./chart"
import type { StatByLine } from "./stats"
import type { Weighted } from "./commons"
import type { Cross } from "./cross"
import type { Location } from "./location"

export type TimeWindow = {
  startMinutes: number
  endMinutes: number
  spanMinutes: number
  wrapsMidnight: boolean
}

export type Travel = Weighted & {
  _id: string
  startTime: string
  endTime: string
  origin: Location
  destination: Location
  modeOfTransport: string
  line?: string
  distance: number
  shortDate: string
  extractedDate: string
  duration: number
  speed: number
  crosses: Cross[]
  price?: number,
  notes?: string
  hourParts: {
    completeParts: HourPart[],
    firstHalf: HourPart[],
    secondHalf: HourPart[],
  }
  timeWindow: TimeWindow
}

export type TravelWithFarthestPoint = Travel & {
  farthestPoint?: Location
}

export type TravelDTO = {
  id: string
  origin: string
  destination: string
}

export type MonthlyStatItem = {
  km: number;
  minutes: number;
  count: number;
  zipcodes: string[];
}

export type MonthlyStats = Record<string, MonthlyStatItem>;

export type VisitedPlaceData = {
  id: string,
  name: string,
  months: string[],
  latitude: number,
  longitude: number
}

export type PlacesVisited = {
  count: number,
  zipcodes: string[],
  data?: Record<string, VisitedPlaceData>
}

export type TravelRecordItem = {
  value: number;
  date: string;
  origin: Location;
  destination: Location;
}

export type TravelRecords = {
  maxDistance: TravelRecordItem | null;
  maxDuration: TravelRecordItem | null;
  maxSpeed: TravelRecordItem | null;
}

export type TopRoute = {
  route: string;
  count: number;
  // Same order as the names in `route`. Missing on older stats service versions.
  locationIds?: [string, string];
}

export type RouteDirection = 'all' | 'forward' | 'backward'

export type RouteSummary = {
  count: number;
  averageDuration: number;
  averageDistance: number;
}

export type TopPlace = {
  zipcode: string;
  name: string;
  id: string | null;
  // Months where this place was visited, and the km credited to it in each.
  monthKeys: string[];
  kmByMonth: Record<string, number>;
}

export type TravelStats = {
  count: number
  totalDistance: number
  totalHours: number
  totalMinutes: number
  averageLatitude: number
  averageLongitude: number
  averageSpeed: number
  averageDistance: number
  averageDuration: number
  uniqueDays?: number
  uniqueRoutes?: number
  placesVisited: PlacesVisited
  mapConfig?: {
    center: [number, number],
    zoom: number
  }
  monthlyStats?: MonthlyStats
  topRoutes?: TopRoute[]
  topPlaces?: TopPlace[]
  // Share of all travels and of the total km, in percentage. Null when there is nothing to divide by.
  topRoutesWeight?: number | null
  topPlacesWeight?: number | null
  home?: string
  byLine?: StatByLine[]
  records?: TravelRecords
}

export type TravelFindResult = {
  count: number,
  travels: Travel[]
}

export type DestinationSuggestion = {
  destination: string
  count: number
  /** Typical (median) duration of the matched travels, used to estimate an endTime */
  durationMinutes: number | null
}

export type TravelsData = {
  travels: Travel[]
  stats?: TravelStats
  dateFrom?: string
  dateTo?: string
}

export type TravelEditValues = {
  date: string;
  origin: string;
  destination: string;
  distance: string;
  duration: string;
  modeOfTransport: string;
  line?: string;
}

export type TravelFormData = {
  origin: string;
  destination: string;
  startTime: string;
  endTime: string;
  modeOfTransport: string;
  line: string;
  distance: string;
  price: string;
  crosses: string[];
}

export type TravelChangeFn = (field: keyof TravelEditValues, value: string) => void

export type TravelEditProps = {
  travel: Travel,
  editingId: string | null,
  editValues: TravelEditValues,
  handleChange: TravelChangeFn
}