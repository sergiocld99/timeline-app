const ZONELESS_DATE_TIME = /T\d{2}:\d{2}(:\d{2}(\.\d+)?)?$/;
const ARGENTINA_OFFSET_MS = 3 * 60 * 60 * 1000;

// Stored dates are Argentina wall-clock digits marked as UTC, so a value without
// a time zone is read the same way instead of in the server's time zone.
const parseWallClock = (value) => new Date(ZONELESS_DATE_TIME.test(value) ? `${value}Z` : value);

const getArgentinaNow = () => new Date(Date.now() - ARGENTINA_OFFSET_MS);

export const getDateFrom = (req, daysFallback = 30) => {
  if (req.query.dateFrom) {
    return parseWallClock(req.query.dateFrom);
  }

  const dateFrom = getArgentinaNow();
  dateFrom.setUTCDate(dateFrom.getUTCDate() - daysFallback)
  dateFrom.setUTCHours(0, 0, 0, 0);

  return dateFrom;
}

export const getDateTo = (req) => {
  const { dateTo } = req.query

  if (dateTo) {
    return parseWallClock(dateTo)
  }

  const result = getArgentinaNow();
  result.setUTCHours(23, 59, 59, 0);

  return result;
}

export const isEven = (num) => num % 2 === 0

export const getMedian = (sortedArr) => {
  const len = sortedArr.length

  if (isEven(len)) {
    return (sortedArr[len / 2 - 1] + sortedArr[len / 2]) / 2
  }

  return sortedArr[(len - 1) / 2]
}

const getColorByRatio = (ratio) => {
  if (ratio >= 3) return '🔴'
  if (ratio >= 2) return '🟠'
  if (ratio > 0.5) return '🟡'
  return '🟢'
}

export const withWeight = (sourceArr, sortingField) => {
  const len = sourceArr.length
  let values = []

  if (len === 0) {
    return sourceArr
  }

  sourceArr.forEach(v => values.push(v.get(sortingField)))
  values = values.sort((a, b) => a - b)

  const median = getMedian(values)
  const sum = values.reduce((total, curr) => total + curr, 0)

  return sourceArr.map(v => {
    const ratio = v.get(sortingField) / median

    // '?' because visits do not have crosses
    const hasCrosses = v.get('crosses')?.length > 0

    v.set('weight', {
      color: hasCrosses ? '🟣' : getColorByRatio(ratio),
      percentage: 100 * v.get(sortingField) / sum
    }, { strict: false });

    return v
  })
}