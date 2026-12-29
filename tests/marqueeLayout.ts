import { vi } from 'vitest'

/** Both renderers measure the viewport first and then one item including its gap. */
export function mockMarqueeMeasure(measure: (respond: (width: number) => void) => void) {
  uni.createSelectorQuery = () => {
    const query = {
      in: () => query,
      select: () => query,
      boundingClientRect: () => query,
      exec: (done: (boxes: { width: number; height: number }[]) => void) =>
        measure((width) =>
          done([
            { width: 200, height: 40 },
            { width, height: 40 }
          ])
        )
    }
    return query as unknown as ReturnType<typeof uni.createSelectorQuery>
  }
}

export function marqueeLayout() {
  vi.useFakeTimers()
  const original = uni.createSelectorQuery
  mockMarqueeMeasure((respond) => respond(400))
  return () => {
    uni.createSelectorQuery = original
    vi.useRealTimers()
  }
}
