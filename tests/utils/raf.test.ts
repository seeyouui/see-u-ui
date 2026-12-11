import { describe, it, expect, vi, afterEach } from 'vitest'
import { raf, cancelRaf } from '../../uni_modules/see-u-ui/utils/shared/raf'

describe('shared/raf', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
    vi.useRealTimers()
  })

  it('存在原生 requestAnimationFrame 时直接使用（H5）', () => {
    const native = vi.fn(() => 7)
    vi.stubGlobal('requestAnimationFrame', native)
    const cb = vi.fn()
    expect(raf(cb)).toBe(7)
    expect(native).toHaveBeenCalledWith(cb)
  })

  it('没有 requestAnimationFrame 时回退到 setTimeout（小程序 / App 逻辑层）', () => {
    vi.useFakeTimers()
    vi.stubGlobal('requestAnimationFrame', undefined)
    vi.stubGlobal('cancelAnimationFrame', undefined)
    const cb = vi.fn()
    raf(cb)
    expect(cb).not.toHaveBeenCalled()
    vi.advanceTimersByTime(16)
    expect(cb).toHaveBeenCalledTimes(1)
  })

  it('回退模式下 cancelRaf 可以取消回调', () => {
    vi.useFakeTimers()
    vi.stubGlobal('requestAnimationFrame', undefined)
    vi.stubGlobal('cancelAnimationFrame', undefined)
    const cb = vi.fn()
    const id = raf(cb)
    cancelRaf(id)
    vi.advanceTimersByTime(32)
    expect(cb).not.toHaveBeenCalled()
  })
})
