type Series = { dataKey?: unknown }

// Recharts 3 sorts legends by label and tooltips by mount order; the chart config order is stable.
export const sortByConfigOrder = <T extends Series>(items: ReadonlyArray<T>, config: Record<string, unknown>): T[] => {
  const keys = Object.keys(config)
  const position = ({ dataKey }: T) => {
    const index = keys.indexOf(String(dataKey))
    return index < 0 ? keys.length : index
  }

  return [...items].sort((a, b) => position(a) - position(b))
}
