export type ChartSource = Record<string, Record<string, number>>

export type ChartData<T extends string> = Array<{
  red: number,
  orange: number,
  yellow: number,
  green: number,
  blue: number,
  others: number,
  empty: boolean
} & Record<T, string>>

export type HourPart = {
  hour: string;
  totalMinutes: number;
}

export type HourAndMinutes = {
  hour: number;
  minutes: number;
}

export type ColorKey = 'red' | 'orange' | 'yellow' | 'green' | 'blue' | 'others'

export type CalendarCell = {
  day: string
  hour: string
  colorKey: ColorKey | null
  totalMinutes: number
}

/** `label` is the hour or the day of the bar; the rest are minutes by weekday ("Sun", "Mon"...). */
export type WeekdayChartRow = { label: string; empty: boolean } & Record<string, number | string | boolean>
