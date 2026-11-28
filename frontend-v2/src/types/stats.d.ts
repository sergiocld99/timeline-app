export type StatByMode = {
  modeOfTransport: string
  totalMinutes: number
  totalKm: number
  count: number
}

export type StatByModeChartData = StatByMode & {
  averageSpeed: number
  fill: string
}

export type StatByLine = {
  line: string
  count: number
  totalKm: number
  totalMinutes: number
  averageSpeed: number
}

export type StatsView = "bar" | "circular" | "line" | "calendar"

export type TopKeysResult = {
  topKeys: string[]
  otherKeys: string[]
  shouldShowOthers: boolean
}

type FilteringByZipcode = {
  type: 'zipcode'
  value: string[]
}

type FilteringByLocation = {
  type: 'location'
  value: string[]
}

type FilteringByTime = {
  type: 'day' | 'hour'
  value: string | undefined | null
}

type FilteringByCross = {
  type: 'cross'
  value: string
}

type FilteringByMode = {
  type: 'mode'
  value: string
}

type FilteringByLine = {
  type: 'line'
  value: string
}

type FilteringByDayHour = {
  type: 'dayHour'
  value: { day: string, hour: string }
}

type FilteringByCurrentTime = {
  type: 'currentTime'
  value: number
}

export type FilteringData = FilteringByZipcode | FilteringByLocation | FilteringByTime | FilteringByCross | FilteringByMode | FilteringByLine | FilteringByDayHour | FilteringByCurrentTime