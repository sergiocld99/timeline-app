const OBJECT_ID_PATTERN = /^[0-9a-f]{24}$/i;

/** Parses "<idA>,<idB>". Returns null unless it holds exactly two valid IDs. */
export const parseLocBetween = (value) => {
  if (typeof value !== 'string') return null;
  const ids = value.split(',');
  return ids.length === 2 && ids.every(id => OBJECT_ID_PATTERN.test(id)) ? ids : null;
}

// Kept inside $and: guests already filter with a top-level $or, and spreading
// another one would replace it and return other users' travels.
export const buildBetweenFilter = ([idA, idB]) => ({
  $and: [{
    $or: [
      { origin: idA, destination: idB },
      { origin: idB, destination: idA }
    ]
  }]
});
