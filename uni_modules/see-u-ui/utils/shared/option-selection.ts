type Key = string | number

/** 只索引当前选项。全部命中后，剩余的跨页选择不会改变本次渲染。 */
export function unselectedValues<T extends { value: Key }>(rows: T[], selected: Key[], skip?: (row: T) => boolean | undefined) {
  const missing = new Set<Key>()
  for (const row of rows) if (!skip?.(row)) missing.add(row.value)
  for (let i = 0, n = selected.length; i < n && missing.size; i++) missing.delete(selected[i])
  return missing
}
