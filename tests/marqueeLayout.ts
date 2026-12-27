import { vi } from 'vitest'

/** Both renderers measure the viewport first and then one item including its gap. */
export function marqueeLayout() {
  vi.useFakeTimers()
  const original = uni.createSelectorQuery
  uni.createSelectorQuery = () => {
    const query = {
      in: () => query,
      select: () => query,
      boundingClientRect: () => query,
      exec: (done: (boxes: { width: number; height: number }[]) => void) =>
        done([
          { width: 200, height: 40 },
          { width: 400, height: 40 }
        ])
    }
    return query as unknown as ReturnType<typeof uni.createSelectorQuery>
  }
  return () => {
    uni.createSelectorQuery = original
    vi.useRealTimers()
  }
}
