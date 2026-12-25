/**
 * SeeTour 微信小程序（MP-WEIXIN）专项测试
 * 验证小程序非 H5 分支下的测量、上下滚动入视、缺失策略、切步/关闭/卸载竞态与定时器清理
 */
import { describe, it, expect, vi, afterEach } from 'vitest'
import { mount } from '@vue/test-utils'
import { nextTick } from 'vue'
import SeeTour from '../../uni_modules/see-u-ui/components/see-tour/see-tour.vue'

const steps = [
  { element: '#a', content: '步骤一' },
  { element: '#b', content: '步骤二' },
  { element: '#c', content: '步骤三' }
]

const flush = async () => {
  await nextTick()
  await Promise.resolve()
  await Promise.resolve()
  await nextTick()
}

type Rect = { left: number; top: number; width: number; height: number }

const makeMpUni = (opts: { rects: Record<string, Rect | null>; scrollTop?: number; autoCompleteScroll?: boolean; deferExec?: boolean }) => {
  const pendingExecs: Array<() => void> = []
  const pendingScrolls: Array<() => void> = []
  const pageScrollTo = vi.fn((args: { scrollTop: number; duration?: number; complete?: () => void }) => {
    if (opts.autoCompleteScroll !== false) {
      args.complete?.()
    } else {
      pendingScrolls.push(() => args.complete?.())
    }
  })
  const uniApi = {
    getSystemInfoSync: () => ({ windowWidth: 375, windowHeight: 667 }),
    pageScrollTo,
    createSelectorQuery: () => {
      let selector = ''
      const api = {
        in: () => api,
        select: (s: string) => {
          selector = s
          return api
        },
        selectViewport: () => api,
        boundingClientRect: () => api,
        scrollOffset: (cb: (res: { scrollTop: number }) => void) => {
          cb({ scrollTop: opts.scrollTop ?? 0 })
          return api
        },
        exec: (cb?: (res: unknown) => void) => {
          if (!cb) return
          const run = () => cb([opts.rects[selector] ?? null])
          if (opts.deferExec) {
            pendingExecs.push(run)
          } else {
            run()
          }
        }
      }
      return api
    }
  }
  return { uniApi, pageScrollTo, pendingExecs, pendingScrolls }
}

describe('SeeTour (MP-WEIXIN)', () => {
  afterEach(() => {
    vi.useRealTimers()
    vi.unstubAllGlobals()
  })

  it('通过 SelectorQuery 测量目标并支持步骤导航与无障碍属性', async () => {
    const { uniApi } = makeMpUni({
      rects: {
        '#a': { left: 20, top: 80, width: 100, height: 40 },
        '#b': { left: 60, top: 180, width: 120, height: 50 },
        '#c': { left: 40, top: 240, width: 90, height: 36 }
      }
    })
    vi.stubGlobal('uni', uniApi)

    const wrapper = mount(SeeTour, { props: { modelValue: true, steps, ariaLabel: '新手引导' } })
    await flush()

    expect(wrapper.find('.see-tour').attributes('role')).toBe('dialog')
    expect(wrapper.find('.see-tour').attributes('aria-label')).toBe('新手引导')
    expect(wrapper.find('.see-tour__highlight').attributes('style')).toContain('left: 12px')
    expect(wrapper.find('.see-tour__indicator').text()).toBe('1 / 3')

    await wrapper.find('.see-tour__btn--primary').trigger('tap')
    await flush()
    expect(wrapper.find('.see-tour__indicator').text()).toBe('2 / 3')
    expect(wrapper.find('.see-tour__highlight').attributes('style')).toContain('left: 52px')
    expect(wrapper.emitted('onNext')?.[0]?.[0]).toEqual({ current: 1, total: 3 })

    await wrapper.find('.see-tour__btn--ghost').trigger('tap')
    expect(wrapper.emitted('onSkip')?.[0]?.[0]).toEqual({ current: 1, total: 3 })
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([false])
    wrapper.unmount()
  })

  it('目标在视口下方或上方时均调用 uni.pageScrollTo 滚动入视', async () => {
    const below = makeMpUni({
      rects: { '#a': { left: 20, top: 900, width: 100, height: 40 } },
      scrollTop: 100
    })
    vi.stubGlobal('uni', below.uniApi)
    const w1 = mount(SeeTour, { props: { modelValue: true, steps, scrollDuration: 100 } })
    await flush()
    expect(below.pageScrollTo).toHaveBeenCalledTimes(1)
    expect(below.pageScrollTo.mock.calls[0][0].scrollTop).toBeGreaterThan(100)
    w1.unmount()

    const above = makeMpUni({
      rects: { '#a': { left: 20, top: -250, width: 100, height: 40 } },
      scrollTop: 800
    })
    vi.stubGlobal('uni', above.uniApi)
    const w2 = mount(SeeTour, { props: { modelValue: true, steps, scrollDuration: 100 } })
    await flush()
    expect(above.pageScrollTo).toHaveBeenCalledTimes(1)
    expect(above.pageScrollTo.mock.calls[0][0].scrollTop).toBeLessThan(800)
    w2.unmount()
  })

  it('pageScrollTo 无回调时关闭或卸载会清理兜底定时器', async () => {
    vi.useFakeTimers()
    const { uniApi, pageScrollTo } = makeMpUni({
      rects: { '#a': { left: 20, top: 900, width: 100, height: 40 } },
      autoCompleteScroll: false
    })
    vi.stubGlobal('uni', uniApi)

    const wrapper = mount(SeeTour, { props: { modelValue: true, steps, scrollDuration: 200 } })
    await flush()
    expect(pageScrollTo).toHaveBeenCalledTimes(1)
    expect(vi.getTimerCount()).toBe(1)

    await wrapper.setProps({ modelValue: false })
    await flush()
    expect(vi.getTimerCount()).toBe(0)

    await wrapper.setProps({ modelValue: true })
    await flush()
    expect(vi.getTimerCount()).toBe(1)
    wrapper.unmount()
    expect(vi.getTimerCount()).toBe(0)
  })

  it('异步 SelectorQuery 返回前卸载不会触发 onMissing 或 finish', async () => {
    const { uniApi, pendingExecs } = makeMpUni({
      rects: { '#a': null },
      deferExec: true
    })
    vi.stubGlobal('uni', uniApi)

    const wrapper = mount(SeeTour, {
      props: { modelValue: true, steps, missingStrategy: 'finish' }
    })
    await flush()
    expect(pendingExecs).toHaveLength(1)

    wrapper.unmount()
    pendingExecs[0]()
    await flush()
    expect(wrapper.emitted('onMissing')).toBeUndefined()
    expect(wrapper.emitted('onFinish')).toBeUndefined()
  })
})
