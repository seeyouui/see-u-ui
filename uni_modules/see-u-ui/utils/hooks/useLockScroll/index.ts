import { ref, watch, onScopeDispose, type Ref } from 'vue'

// 只保留当前页面上实际持有 DOM 锁的实例。SSR 和小程序不共享请求/页面状态。
const owners = new Set<Ref<boolean>>()
let restoreBody: ((restoreScroll: boolean) => void) | undefined

function lockBody() {
  const { body, documentElement } = document
  const { style } = body
  const scrollTop = documentElement.scrollTop || body.scrollTop
  const previous = ['overflow', 'position', 'top', 'width'].map((name) => ({
    name,
    value: style.getPropertyValue(name),
    priority: style.getPropertyPriority(name)
  }))
  style.overflow = 'hidden'
  style.position = 'fixed'
  style.top = `-${scrollTop}px`
  style.width = '100%'

  return (restoreScroll: boolean) => {
    for (const { name, value, priority } of previous) style.setProperty(name, value, priority)
    if (restoreScroll) {
      documentElement.scrollTop = scrollTop
      body.scrollTop = scrollTop
    }
  }
}

/** 多层弹出组件共享同一把滚动锁，最后一个实例释放时还原页面。 */
export function useLockScroll(isLocked: Ref<boolean>) {
  const locked = ref(false)

  const lock = () => {
    if (locked.value) return
    if (typeof document !== 'undefined' && document.body) {
      if (!owners.size) restoreBody = lockBody()
      owners.add(locked)
    }
    locked.value = true
  }

  const unlock = () => {
    if (owners.delete(locked) && !owners.size) {
      restoreBody?.(true)
      restoreBody = undefined
    }
    locked.value = false
  }

  watch(isLocked, (value) => (value ? lock() : unlock()), { immediate: true, flush: 'sync' })
  onScopeDispose(unlock)
  return { locked, lock, unlock }
}

/** 页面导航时释放所有锁，不把新页面滚回旧位置。旧组件之后卸载也不会释放新锁。 */
export function resetLockScroll() {
  restoreBody?.(false)
  restoreBody = undefined
  const previous = [...owners]
  owners.clear()
  for (const locked of previous) locked.value = false
}
