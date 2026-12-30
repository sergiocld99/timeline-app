type Item = { value?: unknown }

export const excludeZeros = <T extends Item>(items: ReadonlyArray<T>): T[] => {
  return items.filter(({ value }) => Number(value) !== 0)
}
