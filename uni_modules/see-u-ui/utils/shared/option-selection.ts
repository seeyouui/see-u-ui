type Key = string | number

type Row<T> = { item: T; value: Key; selected: boolean }

function hasDataKey(item: object, key: string) {
  try {
    const field = Object.getOwnPropertyDescriptor(item, key)
    // 自定义键为空时会回退到 item.value，该字段可能是访问器。
    return field && 'value' in field && (key === 'value' || field.value != null)
  } catch {
    // 代理可以拒绝属性描述符查询，按正常读取处理。
    return false
  }
}

/** 普通字段复用一次查找。访问器和继承字段在各个模板绑定处按需求值。 */
export function selectionRows<T extends { value: Key }>(
  options: T[],
  matches: (value: Key) => boolean,
  indexed?: Key[],
  key = 'value',
  read: (item: T) => Key = (item) => item.value,
  skip?: (item: T) => boolean | undefined
) {
  const rows: Row<T>[] = []
  const pending: Row<T>[] = []
  const missing = new Set<Key>()
  // 与 v-for 一样按下标访问，不依赖数组子类的迭代器。
  for (let i = 0; i < options.length; i++) {
    const item = options[i]
    if (!hasDataKey(item, key)) {
      rows.push({
        item,
        get value() {
          return read(item)
        },
        get selected() {
          return !skip?.(item) && matches(read(item))
        }
      })
      continue
    }
    const row = { item, value: read(item), selected: false }
    rows.push(row)
    if (skip?.(item)) continue
    if (indexed) {
      missing.add(row.value)
      pending.push(row)
    } else row.selected = matches(row.value)
  }
  // 全部命中后，无需再扫描剩余的跨页选择。
  if (indexed) {
    for (let i = 0; i < indexed.length && missing.size; i++) missing.delete(indexed[i])
    for (const row of pending) row.selected = !missing.has(row.value)
  }
  return rows
}
