import type { ComponentInternalInstance } from 'vue'

/**
 * 创建限定到当前组件作用域的 SelectorQuery
 *
 * uni-app 小程序端必须 `query.in(proxy)`：
 * - 传入 ComponentInternalInstance（getCurrentInstance()）无效，查不到自定义组件内部节点
 * - 同页多个同类组件不限定作用域会互相串位
 *
 * 统一取 `instance.proxy`，避免各组件有的传 instance、有的传 proxy。
 */
export function createScopedSelectorQuery(instance?: ComponentInternalInstance | null) {
  const query = uni.createSelectorQuery()
  const proxy = instance?.proxy
  if (proxy) {
    query.in(proxy as any)
  }
  return query
}
