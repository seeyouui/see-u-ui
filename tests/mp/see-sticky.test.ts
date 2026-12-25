/**
 * SeeSticky 微信小程序（MP-WEIXIN）专项测试
 * 验证小程序分支下 onPageScroll 联动、测量期间的最新滚动位置补测、offsetTop 变更重测、
 * 卸载时取消待执行的滚动帧（含无 requestAnimationFrame 的 setTimeout 回退）
 */
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { mount } from '@vue/test-utils'
import { nextTick } from 'vue'
import SeeSticky from '../../uni_modules/see-u-ui/components/see-sticky/see-sticky.vue'

const triggerPageScroll = (scrollTop: number) => (globalThis as any).__triggerPageScroll(scrollTop)

describe('SeeSticky (MP-WEIXIN)', () => {
  let placeholderTop = -10
  let deferred: Array<() => void> | null = null
  const g = globalThis as any
  const nativeRaf = g.requestAnimationFrame
  const nativeCaf = g.cancelAnimationFrame

  const makeQuery = () => {
    const sels: string[] = []
    const q: any = {
      in() {
        return q
      },
      select(sel: string) {
        sels.push(sel)
        return q
      },
      boundingClientRect() {
        return q
      },
      exec(cb: (res: any) => void) {
        const res = sels.map(() => ({ top: placeholderTop, bottom: placeholderTop + 40, left: 12, width: 300, height: 40 }))
        sels.length = 0
        if (deferred) deferred.push(() => cb(res))
        else cb(res)
      }
    }
    return q
  }

  const flush = async () => {
    vi.advanceTimersByTime(20)
    await Promise.resolve()
    await nextTick()
    await Promise.resolve()
    await nextTick()
  }

  beforeEach(() => {
    vi.useFakeTimers()
    placeholderTop = -10
    deferred = null
    g.__pageScrollHandlers?.clear()
    vi.stubGlobal('uni', { createSelectorQuery: makeQuery, getSystemInfoSync: () => ({ windowWidth: 375, windowHeight: 667 }) })
  })

  afterEach(() => {
    g.requestAnimationFrame = nativeRaf
    g.cancelAnimationFrame = nativeCaf
    vi.unstubAllGlobals()
    vi.useRealTimers()
  })

  it('页面滚动后进入吸顶状态并上报 scrollTop', async () => {
    const w = mount(SeeSticky, { props: { offsetTop: 0 } })
    triggerPageScroll(120)
    await flush()
    expect(w.find('.see-sticky--fixed').exists()).toBe(true)
    expect(w.emitted('onScroll')?.[0]?.[0]).toEqual({ isFixed: true, scrollTop: 120 })
    w.unmount()
  })

  it('offsetTop 变化后重新测量并更新 fixed top', async () => {
    const w = mount(SeeSticky, { props: { offsetTop: 0 } })
    triggerPageScroll(120)
    await flush()
    expect(w.find('.see-sticky').attributes('style') || '').toContain('top: 0px')
    await w.setProps({ offsetTop: 16 })
    await flush()
    expect(w.find('.see-sticky').attributes('style') || '').toContain('top: 16px')
    w.unmount()
  })

  it('测量未返回期间的最新滚动位置会在测量结束后补测', async () => {
    deferred = []
    placeholderTop = 10
    const w = mount(SeeSticky, { props: { offsetTop: 0 } })
    triggerPageScroll(0)
    vi.advanceTimersByTime(20)
    expect(deferred.length).toBe(1)
    placeholderTop = -10
    triggerPageScroll(60)
    deferred.shift()!()
    await flush()
    expect(deferred.length).toBe(1)
    deferred.shift()!()
    await flush()
    expect(w.find('.see-sticky--fixed').exists()).toBe(true)
    expect(w.emitted('onScroll')?.at(-1)?.[0]).toEqual({ isFixed: true, scrollTop: 60 })
    w.unmount()
  })

  it('isEnabled=false 时页面滚动不会吸顶', async () => {
    const w = mount(SeeSticky, { props: { isEnabled: false } })
    triggerPageScroll(120)
    await flush()
    expect(w.find('.see-sticky--fixed').exists()).toBe(false)
    w.unmount()
  })

  it('卸载时取消待执行的滚动帧', async () => {
    const w = mount(SeeSticky)
    triggerPageScroll(120)
    const cancel = vi.spyOn(globalThis, 'cancelAnimationFrame')
    w.unmount()
    expect(cancel).toHaveBeenCalled()
    cancel.mockRestore()
  })

  it('没有 requestAnimationFrame 时卸载会清除回退的 setTimeout 帧', async () => {
    g.requestAnimationFrame = undefined
    g.cancelAnimationFrame = undefined
    const w = mount(SeeSticky)
    triggerPageScroll(120)
    const clear = vi.spyOn(globalThis, 'clearTimeout')
    w.unmount()
    expect(clear).toHaveBeenCalled()
    clear.mockRestore()
    vi.advanceTimersByTime(20)
    await nextTick()
    expect(w.emitted('onScroll')).toBeUndefined()
  })
})
