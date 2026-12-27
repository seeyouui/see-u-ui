/**
 * useTableSelection
 * @description 表格行选择逻辑：多选、全选、受控/非受控、半选状态
 */
import { computed, isReactive, isShallow, ref, toRaw, type Ref } from 'vue'
import { toggleRowKey, useTableRowKey } from './useTableRowKey'

export interface UseTableSelectionOptions<T = unknown> {
  /** 当前展示数据（可能经过排序/分页） */
  data: Ref<T[]>
  /** 行唯一标识字段或函数 */
  rowKey: Ref<string | ((row: T, index: number) => string | number)>
  /** 受控选中 key 列表 */
  selectedKeys: Ref<Array<string | number>>
  /** 默认选中 key 列表（非受控） */
  defaultSelectedKeys: Ref<Array<string | number>>
  /** 是否显式传入了 selectedKeys（区分未传和传了空数组） */
  selectedKeysProvided?: Ref<boolean>
  /** 选中变更事件 */
  onSelectionChange: (selectedKeys: Array<string | number>, selectedRows: T[]) => void
}

export interface UseTableSelectionReturn<T = unknown> {
  /** 当前选中的 key 集合（便于快速查找） */
  selectedKeySet: Ref<Set<string | number>>
  /** 是否全选 */
  isAllSelected: Ref<boolean>
  /** 是否半选（部分选中） */
  isIndeterminate: Ref<boolean>
  /** 切换某行选中状态 */
  toggleRow: (row: T, rowIndex: number) => void
  /** 切换全选 */
  toggleAll: () => void
  /** 判断某行是否选中 */
  isRowSelected: (row: T, rowIndex: number) => boolean
}

export function useTableSelection<T = unknown>(options: UseTableSelectionOptions<T>): UseTableSelectionReturn<T> {
  // 非受控内部状态
  const innerSelectedKeys = ref<Array<string | number>>([...options.defaultSelectedKeys.value])

  // 受控判断：通过 options 中的 provided 标记区分"未传"和"传了空数组"
  const isControlled = computed(() => options.selectedKeysProvided?.value ?? false)

  // 当前选中的 key 列表
  const currentKeys = computed(() => (isControlled.value ? options.selectedKeys.value : innerSelectedKeys.value))

  // 选中 key 集合
  const selectedKeySet = computed(() => new Set(currentKeys.value))

  const getRowKey = useTableRowKey(options.rowKey)

  type Key = string | number
  const minIndexedRows = 128

  // 当前数据的所有 key
  const dataKeys = computed(() => {
    const data = options.data.value
    const field = options.rowKey.value
    const indexable = field && typeof field === 'string' && data.length >= minIndexedRows && isReactive(data) && !isShallow(data)
    // 在生成主键时记录行引用，以识别第一次勾选之前绕过代理的替换。
    const order = indexable ? new Array<T>(data.length) : null
    const keys = data.map((row, i) => {
      if (order) order[i] = toRaw(row)
      return getRowKey(row, i)
    })
    return { keys, order }
  })

  // 仅在大表稀疏选择时按需建立索引。稀疏数组和重复 key 保留逐行选择语义。
  const positions = computed(() => {
    const { keys, order } = dataKeys.value
    const field = options.rowKey.value
    const data = options.data.value
    const raw = toRaw(data)
    // 默认键就是行下标，无需为整张表建 Map 或读取未选中的行。
    if (!field) {
      const find = (key: Key) => (typeof key === 'number' && keys[key] === key ? key : undefined)
      const current = (selected: Set<Key>) => {
        if (raw.length !== keys.length) return false
        try {
          for (const key of selected) {
            if (typeof key !== 'number' || !Number.isInteger(key) || key < 0 || key >= raw.length) continue
            // 自定义代理可能按接收者返回不同的行。此时用和展示列表一致的 filter 读取。
            const slot = Object.getOwnPropertyDescriptor(raw, key)
            if (!slot || !('value' in slot) || find(key) === undefined || raw[key] !== Reflect.get(raw, key, data)) return false
          }
        } catch {
          return false
        }
        return true
      }
      return { find, current }
    }
    if (!order || typeof field === 'function') return null
    const index = new Map<Key, number>()
    for (let i = 0; i < keys.length; i++) {
      if (!(i in keys)) return null
      index.set(keys[i], i)
      if (index.size !== i + 1) return null
    }
    // 外部可能保留原始数组并绕过 Vue 调换行、增删或修改主键。
    const current = () => {
      if (raw.length !== keys.length) return false
      try {
        for (let i = 0; i < raw.length; i++) {
          // 数组槽位或行字段可在索引建立后变成访问器。接收者或行引用变化时交还 Vue 逐行求值。
          const row = raw[i]
          if (row !== order[i] || Reflect.get(raw, i, data) !== row) return false
          if (row == null || Object.getOwnPropertyDescriptor(row, field)?.value !== keys[i]) return false
        }
      } catch {
        // 访问器可能只接受特定的 this。回到原 filter 路径，由它决定是否应抛错。
        return false
      }
      return true
    }
    return { find: (key: Key) => index.get(key), current }
  })

  const sparseIndex = (size: number) => {
    const length = options.data.value.length
    return (length >= minIndexedRows || !options.rowKey.value) && size > 0 && size * 4 < length ? positions.value : null
  }

  // 是否全选
  const isAllSelected = computed(() => {
    const { keys } = dataKeys.value
    if (keys.length === 0) return false
    const set = selectedKeySet.value
    return keys.every((k) => set.has(k))
  })

  // 是否半选
  const isIndeterminate = computed(() => {
    const { keys } = dataKeys.value
    if (keys.length === 0) return false
    const set = selectedKeySet.value
    if (!set.size) return false
    const find = sparseIndex(set.size)?.find
    if (find) {
      for (const key of set) if (find(key) !== undefined) return true
      return false
    }
    const selectedCount = keys.filter((k) => set.has(k)).length
    return selectedCount > 0 && selectedCount < keys.length
  })

  /** 判断某行是否选中 */
  const isRowSelected = (row: T, rowIndex: number): boolean => {
    return selectedKeySet.value.has(getRowKey(row, rowIndex))
  }

  const updateSelection = (keys: Array<string | number>, rows: T[]) => {
    if (!isControlled.value) innerSelectedKeys.value = keys
    options.onSelectionChange(keys, rows)
  }

  /** 切换某行选中状态 */
  const toggleRow = (row: T, rowIndex: number) => {
    const key = getRowKey(row, rowIndex)
    const set = toggleRowKey(currentKeys.value, key)

    const data = options.data.value
    const cache = sparseIndex(set.size)
    if (cache?.current(set)) {
      // key 保持选择顺序，事件中的行按当前显示顺序返回，不包含跨页 key。
      const matches: number[] = []
      for (const k of set) {
        const i = cache.find(k)
        if (i !== undefined) matches.push(i)
      }
      updateSelection(
        Array.from(set),
        matches.sort((a, b) => a - b).map((i) => data[i])
      )
      return
    }
    const rows = set.size ? data.filter((r, i) => set.has(getRowKey(r, i))) : []
    updateSelection(Array.from(set), rows)
  }

  /** 切换全选 */
  const toggleAll = () => {
    const { keys } = dataKeys.value
    if (isAllSelected.value) {
      // 取消全选：移除当前数据页的所有 key
      const removeSet = new Set(keys)
      const retainedKeys = currentKeys.value.filter((k) => !removeSet.has(k))
      updateSelection(retainedKeys, [])
      return
    }

    // key 保留跨页选择，行按当前页顺序返回。forEach 与原先的 filter 一样跳过稀疏数组的空位。
    const data = options.data.value
    const rows: T[] = []
    const merged = new Set(currentKeys.value)
    keys.forEach((key, index) => {
      merged.add(key)
      rows.push(data[index])
    })
    updateSelection(Array.from(merged), rows)
  }

  return {
    selectedKeySet,
    isAllSelected,
    isIndeterminate,
    toggleRow,
    toggleAll,
    isRowSelected
  }
}
