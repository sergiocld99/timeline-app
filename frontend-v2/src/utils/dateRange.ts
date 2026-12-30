import { getArgentineCurrentTime } from "@/utils";

const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

/** Pages whose date range lives in the URL but must not change the app-wide one. */
export const hasOwnDateRange = (pathname: string): boolean => pathname.startsWith("/travels/between/");

const toDatePart = (date: Date): string => date.toISOString().slice(0, 10);

/** True for a YYYY-MM-DD that exists in the calendar. */
export const isValidDate = (value: string): boolean => {
  if (!DATE_PATTERN.test(value)) return false;

  const date = new Date(value);
  return !isNaN(date.getTime()) && toDatePart(date) === value;
};

export const addDays = (datePart: string, days: number): string => {
  const date = new Date(datePart);
  date.setUTCDate(date.getUTCDate() + days);
  return toDatePart(date);
};

/** The last `days` days up to today, by the Argentina calendar. */
export const getDefaultDateRange = (days: number): { dateFrom: string; dateTo: string } => {
  const today = toDatePart(getArgentineCurrentTime());
  return { dateFrom: addDays(today, -days), dateTo: today };
};

/** The fixed week of the month (1-7, 8-14, 15-21, 22-end) of the day, moved by `weekOffset` weeks. */
export const getMonthWeekRange = (datePart: string, weekOffset = 0): { dateFrom: string; dateTo: string } => {
  const [year, month, day] = datePart.split("-").map(Number);
  // Every month has 4 weeks, so counting them all makes the offset cross months and years.
  const week = (year * 12 + month - 1) * 4 + Math.min(Math.floor((day - 1) / 7), 3) + weekOffset;
  const targetYear = Math.floor(week / 48);
  const targetMonth = Math.floor(week / 4) % 12;
  const firstDay = (week % 4) * 7 + 1;
  const isLastWeek = week % 4 === 3;

  return {
    dateFrom: toDatePart(new Date(Date.UTC(targetYear, targetMonth, firstDay))),
    dateTo: toDatePart(new Date(isLastWeek ? Date.UTC(targetYear, targetMonth + 1, 0) : Date.UTC(targetYear, targetMonth, firstDay + 6))),
  };
};

/** Adds the range to a backend URL, from the first to the last minute of its days. */
export const appendDateRange = (url: URL, dateFrom?: string, dateTo?: string) => {
  if (dateFrom) url.searchParams.append("dateFrom", `${dateFrom}T00:00`);
  if (dateTo) url.searchParams.append("dateTo", `${dateTo}T23:59`);
};

/** Takes dates with or without a time: only the day goes in the link. */
export const buildDateRangeSearch = (dateFrom: string, dateTo: string): string => {
  const params = new URLSearchParams();
  params.set("dateFrom", dateFrom.slice(0, 10));
  params.set("dateTo", dateTo.slice(0, 10));
  return params.toString();
};

export const getMonthDateRangeSearch = (yearMonth: string): string => {
  const [yearStr, monthStr] = yearMonth.split("-");
  const year = Number(yearStr);
  const month = Number(monthStr);
  const lastDay = new Date(year, month, 0).getDate();
  const paddedMonth = monthStr.padStart(2, "0");

  return buildDateRangeSearch(
    `${yearStr}-${paddedMonth}-01`,
    `${yearStr}-${paddedMonth}-${String(lastDay).padStart(2, "0")}`
  );
};

export const parseDateRangeFromSearchParams = (
  searchParams: URLSearchParams | Readonly<URLSearchParams>
): { dateFrom: string; dateTo: string } | null => {
  // Only the date counts: a link that also brings a time still opens whole days.
  const dateFrom = searchParams.get("dateFrom")?.slice(0, 10) ?? "";
  const dateTo = searchParams.get("dateTo")?.slice(0, 10) ?? "";

  if (!isValidDate(dateFrom) || !isValidDate(dateTo) || dateFrom > dateTo) return null;

  return { dateFrom, dateTo };
};

export const replaceDateRangeInUrl = (dateFrom: string, dateTo: string) => {
  if (typeof window === "undefined") return;
  const search = buildDateRangeSearch(dateFrom, dateTo);
  window.history.replaceState(null, "", `${window.location.pathname}?${search}`);
};

export const clearDateRangeFromUrl = () => {
  if (typeof window === "undefined") return;
  window.history.replaceState(null, "", window.location.pathname);
};
