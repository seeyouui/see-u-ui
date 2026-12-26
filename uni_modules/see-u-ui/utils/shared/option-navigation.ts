import { resolveElement } from './element'

/** 返回原列表的下标。方向键循环移动，Home / End 从对应端点开始查找。 */
export function navigationIndex<T>(
  key: string,
  items: readonly T[],
  current: number,
  disabled: (item: T, index: number) => boolean | undefined,
  axis: 'both' | 'vertical' = 'both'
): number | undefined {
  const forward = key === 'ArrowDown' || (axis === 'both' && key === 'ArrowRight')
  const backward = key === 'ArrowUp' || (axis === 'both' && key === 'ArrowLeft')
  if (!forward && !backward && key !== 'Home' && key !== 'End') return

  const size = items.length
  const available = (i: number) => i in items && !disabled(items[i], i)
  if (key === 'Home') current = -1
  else if (key === 'End') current = 0
  else if (!available(current)) {
    // 兼容原逻辑：当前项不可用时，从第一个可用项开始移动。
    current = 0
    while (current < size && !available(current)) current++
    if (current === size) return
  }
  const step = forward || key === 'Home' ? 1 : -1
  for (let i = 0; i < size; i++) {
    current = (current + step + size) % size
    if (available(current)) return current
  }
}

/** 限定到本组件的根节点，避免为一次按键构造整组选项的节点数组。 */
export function focusIndexed(root: unknown, className: string, index: number, column?: number) {
  const el = resolveElement(root)
  if (!el) return
  // 占位项会被隐藏，多列选择器也会复用下标。直接命中后仍要核对目标。
  const candidate = el.getElementsByClassName(className)[index] as HTMLElement | undefined
  if (candidate?.dataset.index === String(index) && (column === undefined || candidate.dataset.col === String(column))) {
    candidate.focus()
    return
  }
  const col = column === undefined ? '' : `[data-col="${column}"]`
  el.querySelector<HTMLElement>(`.${className}${col}[data-index="${index}"]`)?.focus()
}
