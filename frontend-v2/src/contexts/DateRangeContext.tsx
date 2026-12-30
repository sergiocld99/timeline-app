"use client";

import type { ReactNode } from "react";

import { createContext, Suspense, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";

import { usePathname } from "@/i18n/routing";
import { getDefaultDateRange, getMonthWeekRange, hasOwnDateRange, parseDateRangeFromSearchParams } from "@/utils/dateRange";
import { getDaysRange } from "@/utils/date";

type DateRangeContextType = {
  /** Both are YYYY-MM-DD, and the range includes the whole day of each. */
  dateFrom: string;
  dateTo: string;
  daysRange: number;
  /** True while the range is a fixed week of the month chosen with the week toggle. */
  isWeekMode: boolean;
  /** Turns the week mode off unless `weekMode` is true. */
  updateDateRange: (dateFrom: string, dateTo: string, weekMode?: boolean) => void;
  resetDateRange: () => void;
}

const DateRangeContext = createContext<DateRangeContextType | undefined>(undefined);

type DateRangeProviderProps = {
  children: ReactNode;
  initialDays?: number;
};

const DateRangeProviderInner = ({ children, initialDays = 30 }: DateRangeProviderProps) => {
  const searchParams = useSearchParams();
  const pathname = usePathname();
  // The app-wide provider has no parent. It skips pages that own their range, so
  // visiting them does not change the dates of the Travels page.
  const isAppWide = useContext(DateRangeContext) === undefined;
  const ignoresUrl = isAppWide && hasOwnDateRange(pathname);
  const urlRange = useMemo(
    () => (ignoresUrl ? null : parseDateRangeFromSearchParams(searchParams)),
    [ignoresUrl, searchParams]
  );

  // Lazy init reads the URL on the very first render (SSR included, since these
  // routes are already dynamic), so the first fetch already uses the right range
  // instead of defaults-then-correct via a post-mount effect (which caused a
  // double fetch + double map/stats animation when dateFrom/dateTo were in the URL).
  const [dateFrom, setDateFrom] = useState(
    () => urlRange?.dateFrom ?? getDefaultDateRange(initialDays).dateFrom
  );
  const [dateTo, setDateTo] = useState(
    () => urlRange?.dateTo ?? getDefaultDateRange(initialDays).dateTo
  );

  const [isWeekToggleOn, setIsWeekToggleOn] = useState(false);

  const updateDateRange = useCallback((newDateFrom: string, newDateTo: string, weekMode = false) => {
    setDateFrom(newDateFrom);
    setDateTo(newDateTo);
    setIsWeekToggleOn(weekMode);
  }, []);

  const resetDateRange = useCallback(() => {
    const defaultRange = getDefaultDateRange(initialDays);
    setDateFrom(defaultRange.dateFrom);
    setDateTo(defaultRange.dateTo);
    setIsWeekToggleOn(false);
  }, [initialDays]);

  // Only reacts to subsequent client-side navigations that change the URL's
  // dateFrom/dateTo without remounting the provider (e.g. dashboard chart links).
  useEffect(() => {
    if (!urlRange) return;

    setDateFrom(urlRange.dateFrom);
    setDateTo(urlRange.dateTo);
  }, [urlRange]);

  const daysRange = useMemo(() => getDaysRange(dateFrom, dateTo), [dateFrom, dateTo]);

  // A link can change the range without the toggle, so the range must still be a week.
  const week = getMonthWeekRange(dateTo);
  const isWeekMode = isWeekToggleOn && week.dateFrom === dateFrom && week.dateTo === dateTo;

  return (
    <DateRangeContext.Provider value={{ dateFrom, dateTo, daysRange, isWeekMode, updateDateRange, resetDateRange }}>
      {children}
    </DateRangeContext.Provider>
  );
};

export const DateRangeProvider = (props: DateRangeProviderProps) => (
  <Suspense fallback={null}>
    <DateRangeProviderInner {...props} />
  </Suspense>
);

export const useDateRange = () => {
  const context = useContext(DateRangeContext);
  if (context === undefined) {
    throw new Error("useDateRange must be used within a DateRangeProvider");
  }
  return context;
};
