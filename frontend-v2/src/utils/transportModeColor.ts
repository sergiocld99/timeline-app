// Shared mapping between a travel's mode of transport and the chart colour
// slot used by the circular stats (see TravelPieStats). Colors are CSS vars so
// they follow the active light/dark theme in both the charts and the map.
export const getRecommendedChartIndex = (modeOfTransport: string): number => {
  switch (modeOfTransport) {
    case 'ferry':
    case 'subway':
    case 'train':
      return 1
    case 'walking':
      return 2
    case 'bus':
      return 3
    case 'mixed':
      return 6
    case 'car':
      return 5
    default:
      return 4
  }
}

export const getTransportModeColor = (modeOfTransport: string): string =>
  `var(--chart-${getRecommendedChartIndex(modeOfTransport)})`
