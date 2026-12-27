import type { Ref } from 'vue'
import type { SeeTableProps } from '../type'

/** 渲染、勾选和展开共用行键，仅树节点的无键展开状态使用序列化回退。 */
export function useTableRowKey<T>(rowKey: Ref<SeeTableProps<T>['rowKey']>, tree = false, receiver?: Readonly<SeeTableProps<T>>) {
  return (row: T, index: number): string | number => {
    const key = rowKey.value
    if (typeof key === 'function') return key.call(receiver, row, index)
    if (typeof row !== 'object' || row === null) return index
    if (key) return ((row as Record<string, unknown>)[key] as string | number) ?? index
    return tree ? JSON.stringify(row) : index
  }
}

/** 不修改受控数组或上一次对外返回的集合。 */
export function toggleRowKey(keys: Iterable<string | number>, key: string | number) {
  const next = new Set(keys)
  if (!next.delete(key)) next.add(key)
  return next
}
