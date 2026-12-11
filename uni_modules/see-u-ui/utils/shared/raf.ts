/**
 * 跨端安全的 requestAnimationFrame / cancelAnimationFrame
 *
 * H5 直接使用浏览器原生实现；小程序 / App 的逻辑层没有 requestAnimationFrame，
 * 直接调用会抛出 ReferenceError，因此回退到约 16ms（一帧）的 setTimeout。
 */
export type RafHandle = number

export function raf(callback: (time: number) => void): RafHandle {
  if (typeof requestAnimationFrame === 'function') {
    return requestAnimationFrame(callback)
  }
  return +setTimeout(() => callback(Date.now()), 16)
}

export function cancelRaf(handle: RafHandle): void {
  if (!handle) return
  if (typeof cancelAnimationFrame === 'function') {
    cancelAnimationFrame(handle)
    return
  }
  clearTimeout(handle as any)
}
