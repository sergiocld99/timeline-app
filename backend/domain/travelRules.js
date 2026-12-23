import { BusinessRuleError } from "../error/businessRuleError.js";

const ONE_DAY_MS = 24 * 60 * 60 * 1000;

const toCrossId = (cross) => {
  if (cross === null || cross === undefined) return null;
  const id = typeof cross === 'object' ? cross._id : cross;
  return id === null || id === undefined ? null : id.toString();
};

export class TravelRules {
  static validateDuration(startTime, endTime) {
    if (!startTime || !endTime) {
      throw new BusinessRuleError('Start and end time are required');
    }

    const start = new Date(startTime);
    const end = new Date(endTime);
    const durationMs = end - start;

    if (durationMs > ONE_DAY_MS) {
      throw new BusinessRuleError('Travel duration cannot exceed 24 hours');
    }

    if (durationMs < 0) {
      throw new BusinessRuleError('Travel duration cannot be negative');
    }

    if (durationMs === 0) {
      throw new BusinessRuleError('Travel duration cannot be zero');
    }
  }

  static normalizeCrosses(crosses) {
    if (!Array.isArray(crosses)) return crosses;
    return crosses.map(toCrossId);
  }

  static validateCrosses(crosses) {
    if (!Array.isArray(crosses)) return;

    const seen = new Set();
    const duplicates = new Set();

    for (const cross of crosses) {
      const id = toCrossId(cross);
      if (seen.has(id)) duplicates.add(id);
      seen.add(id);
    }

    if (duplicates.size > 0) {
      throw new BusinessRuleError(
        'Travel crosses cannot contain duplicates',
        'travel_duplicate_crosses',
        { crossIds: [...duplicates] }
      );
    }
  }
}