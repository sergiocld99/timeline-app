/** Distance between two percentages in whole percentage points, and its direction. */
export const comparePercentages = (current: number, previous: number) => {
  const diff = Math.round(current - previous);
  const trend = diff === 0 ? "same" : diff > 0 ? "more" : "less";

  return { points: Math.abs(diff), trend };
};
