/** H5 的模板 ref 可能是 DOM 节点，也可能是 uni-app 组件实例。 */
export function resolveElement(value: unknown): HTMLElement | null {
  if (!value || typeof value !== 'object') return null
  const element = ('$el' in value ? value.$el : value) as HTMLElement | null
  return typeof element?.getBoundingClientRect === 'function' ? element : null
}
