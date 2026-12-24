import { getArgentineCurrentTime } from "@/utils";

// Distinct calendar months a range may touch. The dashboard charts are tuned to 11.
export const DASHBOARD_MAX_MONTHS = 11;
export const PLACES_MAX_MONTHS = 12;

const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

const toDatePart = (year: number, month: number, day: number) =>
  new Date(Date.UTC(year, month, day)).toISOString().slice(0, 10);

// Falls back to the last day of the month when it is shorter than `day`.
const toClampedDatePart = (year: number, month: number, day: number) => {
  const lastDay = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
  return toDatePart(year, month, Math.min(day, lastDay));
};

const toStartOfDay = (datePart: string) => `${datePart}T00:00:00.000Z`;
const toEndOfDay = (datePart: string) => `${datePart}T23:59:59.999Z`;

const shiftYearBack = (isoString: string) => {
  const date = new Date(isoString);
  const datePart = toClampedDatePart(date.getUTCFullYear() - 1, date.getUTCMonth(), date.getUTCDate());
  return `${datePart}${isoString.slice(10)}`;
};

const withPreviousYear = (currentFrom: string, currentTo: string) => ({
  currentFrom,
  currentTo,
  prevFrom: shiftYearBack(currentFrom),
  prevTo: shiftYearBack(currentTo),
});

/** Last YYYY-MM-DD a range starting at `from` can reach without touching more than `maxMonths` months. */
export const getMaxDateTo = (from: string, maxMonths: number) => {
  if (!DATE_PATTERN.test(from)) return "";

  const [year, month] = from.split("-").map(Number);
  return toDatePart(year, month - 1 + maxMonths, 0);
};

/** Dashboard link that keeps a page's range, or its default range when the dashboard cannot show it whole. */
export const buildDashboardHref = (dateFrom: string, dateTo: string) => {
  const from = dateFrom.slice(0, 10);
  const to = dateTo.slice(0, 10);
  if (to > getMaxDateTo(from, DASHBOARD_MAX_MONTHS)) return "/";

  return `/?${new URLSearchParams({ from, to })}`;
};

/** Explicit range, capped at `maxMonths` distinct months. */
export const getExplicitRange = (from: Date, to: Date, maxMonths: number) => {
  const currentFrom = from.toISOString();
  const maxTo = toEndOfDay(getMaxDateTo(currentFrom.slice(0, 10), maxMonths));
  const requestedTo = to.toISOString();

  return withPreviousYear(currentFrom, requestedTo > maxTo ? maxTo : requestedTo);
};

/** Whole Argentina days over `maxMonths` distinct months, ending today shifted by `offset` months. */
export const getRollingRange = (offset: number, maxMonths: number) => {
  const now = getArgentineCurrentTime();
  const year = now.getUTCFullYear();
  const toMonth = now.getUTCMonth() + offset;

  return withPreviousYear(
    toStartOfDay(toDatePart(year, toMonth - maxMonths + 1, 1)),
    toEndOfDay(toClampedDatePart(year, toMonth, now.getUTCDate()))
  );
};
