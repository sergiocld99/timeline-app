import type { TopRoute } from "@/types/travel";

/** Percentage of all travels made on the top routes, or null when there are no travels. */
export const calculateTopRoutesWeight = (topRoutes: TopRoute[], totalCount: number): number | null =>
  totalCount > 0 ? 100 * topRoutes.reduce((sum, { count }) => sum + count, 0) / totalCount : null;

/** Distance between two percentages in whole percentage points, and its direction. */
export const comparePercentages = (current: number, previous: number) => {
  const diff = Math.round(current - previous);
  const trend = diff === 0 ? "same" : diff > 0 ? "more" : "less";

  return { points: Math.abs(diff), trend };
};
