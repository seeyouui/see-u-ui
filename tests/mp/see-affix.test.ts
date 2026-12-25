/**
 * SeeAffix 微信小程序（MP-WEIXIN）专项测试
 * 验证小程序分支下 onPageScroll 联动、测量期间的最新滚动位置补测、offsetTop / offsetBottom 变更重测、
 * 关闭固钉时的状态通知、卸载时取消待执行的滚动帧（含无 requestAnimationFrame 的 setTimeout 回退）
 */
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { mount } from '@vue/test-utils'
import { nextTick } from 'vue'
import SeeAffix from '../../uni_modules/see-u-ui/components/see-affix/see-affix.vue'

const triggerPageScroll = (scrollTop: number) => (globalThis as any).__triggerPageScroll(scrollTop)

describe('SeeAffix (MP-WEIXIN)', () => {
  let placeholderTop = -10
  let placeholderBottom = 30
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
        const res = sels.map((sel) =>
          sel.startsWith('#')
            ? { top: -20, bottom: 200, left: 0, width: 375, height: 220 }
            : { top: placeholderTop, bottom: placeholderBottom, left: 12, width: 300, height: 40 }
        )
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

  const runDeferred = async () => {
    const list = deferred || []
    deferred = null
    list.forEach((fn) => fn())
    await Promise.resolve()
    await nextTick()
  }

  beforeEach(() => {
    vi.useFakeTimers()
    placeholderTop = -10
    placeholderBottom = 30
    deferred = null
    g.__pageScrollHandlers?.clear()
    vi.stubGlobal('uni', {
      createSelectorQuery: makeQuery,
      getSystemInfoSync: () => ({ windowWidth: 375, windowHeight: 667, screenHeight: 667 })
    })
  })

  afterEach(() => {
    g.requestAnimationFrame = nativeRaf
    g.cancelAnimationFrame = nativeCaf
    vi.unstubAllGlobals()
    vi.useRealTimers()
  })

  it('页面滚动后进入吸顶状态并上报 scrollTop', async () => {
    const w = mount(SeeAffix, { props: { offsetTop: 0 } })
    triggerPageScroll(120)
    await flush()
    expect(w.find('.see-affix--fixed').exists()).toBe(true)
    expect(w.emitted('onScroll')?.[0]?.[0]).toEqual({ isFixed: true, scrollTop: 120 })
    w.unmount()
  })

  it('offsetTop 变化后重新测量并更新 fixed top', async () => {
    const w = mount(SeeAffix, { props: { offsetTop: 0 } })
    triggerPageScroll(120)
    await flush()
    expect(w.find('.see-affix').attributes('style') || '').toContain('top: 0px')
    await w.setProps({ offsetTop: 16 })
    await flush()
    expect(w.find('.see-affix').attributes('style') || '').toContain('top: 16px')
    w.unmount()
  })

  it('吸底模式下 offsetBottom 变化后更新 fixed bottom', async () => {
    placeholderTop = 660
    placeholderBottom = 700
    const w = mount(SeeAffix, { props: { offsetBottom: 0 } })
    triggerPageScroll(10)
    await flush()
    expect(w.find('.see-affix--bottom').exists()).toBe(true)
    expect(w.find('.see-affix').attributes('style') || '').toContain('bottom: 0px')
    await w.setProps({ offsetBottom: 20 })
    await flush()
    expect(w.find('.see-affix').attributes('style') || '').toContain('bottom: 20px')
    w.unmount()
  })

  it('测量未返回期间的最新滚动位置会在测量结束后补测', async () => {
    deferred = []
    placeholderTop = 10
    placeholderBottom = 50
    const w = mount(SeeAffix, { props: { offsetTop: 0 } })
    triggerPageScroll(0)
    vi.advanceTimersByTime(20)
    expect(deferred.length).toBe(1)
    placeholderTop = -10
    placeholderBottom = 30
    triggerPageScroll(60)
    await runDeferred()
    deferred = []
    await flush()
    expect(deferred.length).toBe(1)
    await runDeferred()
    await flush()
    expect(w.find('.see-affix--fixed').exists()).toBe(true)
    expect(w.emitted('onScroll')?.at(-1)?.[0]).toEqual({ isFixed: true, scrollTop: 60 })
    w.unmount()
  })

  it('isEnabled=false 时页面滚动不会吸顶', async () => {
    const w = mount(SeeAffix, { props: { isEnabled: false } })
    triggerPageScroll(120)
    await flush()
    expect(w.find('.see-affix--fixed').exists()).toBe(false)
    w.unmount()
  })

  it('吸顶状态下关闭固钉会通知 onChange(false)', async () => {
    const w = mount(SeeAffix, { props: { offsetTop: 0 } })
    triggerPageScroll(120)
    await flush()
    expect(w.find('.see-affix--fixed').exists()).toBe(true)
    await w.setProps({ isEnabled: false })
    await nextTick()
    expect(w.find('.see-affix--fixed').exists()).toBe(false)
    expect(w.emitted('onChange')?.at(-1)).toEqual([false])
    w.unmount()
  })

  it('卸载后页面滚动不再触发测量', async () => {
    const w = mount(SeeAffix)
    w.unmount()
    triggerPageScroll(120)
    await flush()
    expect(w.emitted('onScroll')).toBeUndefined()
  })

  it('卸载时取消待执行的滚动帧', async () => {
    const w = mount(SeeAffix)
    triggerPageScroll(120)
    const cancel = vi.spyOn(globalThis, 'cancelAnimationFrame')
    w.unmount()
    expect(cancel).toHaveBeenCalled()
    cancel.mockRestore()
  })

  it('没有 requestAnimationFrame 时卸载会清除回退的 setTimeout 帧', async () => {
    g.requestAnimationFrame = undefined
    g.cancelAnimationFrame = undefined
    const onScroll = vi.fn()
    const parent = mount({
      components: { SeeAffix },
      data: () => ({ show: true }),
      methods: { onScroll },
      template: '<SeeAffix v-if="show" @on-scroll="onScroll" />'
    })
    triggerPageScroll(120)
    const clear = vi.spyOn(globalThis, 'clearTimeout')
    await parent.setData({ show: false })
    expect(clear).toHaveBeenCalled()
    clear.mockRestore()
    vi.advanceTimersByTime(20)
    await nextTick()
    expect(onScroll).not.toHaveBeenCalled()
    parent.unmount()
  })
})
