import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { mount } from '@vue/test-utils'
import { nextTick } from 'vue'
import SeeTour from '../../uni_modules/see-u-ui/components/see-tour/see-tour.vue'
import type { SeeTourExpose } from '../../uni_modules/see-u-ui/components/see-tour/type'

const steps = [
  { element: '#a', content: 'one' },
  { element: '#b', content: 'two' },
  { element: '#c', content: 'three' }
]

const flush = async () => {
  await nextTick()
  await Promise.resolve()
  await Promise.resolve()
  await nextTick()
}

const makeUni = (rect: { left: number; top: number; width: number; height: number } | null) => {
  const pageScrollTo = vi.fn((opts: { success?: () => void; complete?: () => void }) => {
    opts.success?.()
    opts.complete?.()
  })
  return {
    getSystemInfoSync: () => ({ windowWidth: 375, windowHeight: 667 }),
    pageScrollTo,
    createSelectorQuery: () => {
      const api = {
        in: () => api,
        select: () => api,
        selectViewport: () => api,
        boundingClientRect: () => api,
        scrollOffset: () => api,
        exec: (cb: (res: unknown) => void) => {
          if (rect) {
            cb([rect, { scrollTop: 0 }])
          } else {
            cb([null])
          }
        }
      }
      return api
    }
  }
}

describe('SeeTour', () => {
  beforeEach(() => {
    vi.stubGlobal('uni', makeUni({ left: 20, top: 80, width: 100, height: 40 }))
  })
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('renders nothing when closed', () => {
    const wrapper = mount(SeeTour, { props: { modelValue: false, steps } })
    expect(wrapper.find('.see-tour').exists()).toBe(false)
  })

  it('shows panel content for current step', async () => {
    const wrapper = mount(SeeTour, { props: { modelValue: true, steps, current: 0 } })
    await flush()
    expect(wrapper.text()).toContain('one')
    expect(wrapper.text()).toContain('1 / 3')
  })

  it('next advances and finish closes', async () => {
    const wrapper = mount(SeeTour, { props: { modelValue: true, steps } })
    await flush()
    const exposed = wrapper.vm as unknown as SeeTourExpose
    exposed.next()
    await flush()
    expect(wrapper.emitted('update:current')?.at(-1)).toEqual([1])
    expect(wrapper.emitted('onNext')).toBeTruthy()
    exposed.next()
    await flush()
    exposed.next() // finish on last
    await flush()
    expect(wrapper.emitted('onFinish')).toBeTruthy()
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([false])
  })

  it('prev goes backward', async () => {
    const wrapper = mount(SeeTour, { props: { modelValue: true, steps, current: 1 } })
    await flush()
    const exposed = wrapper.vm as unknown as SeeTourExpose
    exposed.prev()
    await flush()
    expect(wrapper.emitted('update:current')?.at(-1)).toEqual([0])
    expect(wrapper.emitted('onPrev')).toBeTruthy()
  })

  it('skip closes and emits', async () => {
    const wrapper = mount(SeeTour, { props: { modelValue: true, steps } })
    await flush()
    const exposed = wrapper.vm as unknown as SeeTourExpose
    exposed.skip()
    await flush()
    expect(wrapper.emitted('onSkip')).toBeTruthy()
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([false])
  })

  it('mask tap next when enabled', async () => {
    const wrapper = mount(SeeTour, {
      props: { modelValue: true, steps, isClickMaskNext: true }
    })
    await flush()
    await wrapper.find('.see-tour__mask-tap').trigger('tap')
    await flush()
    expect(wrapper.emitted('update:current')?.at(-1)).toEqual([1])
  })

  it('missingStrategy=center keeps panel without highlight and emits onMissing', async () => {
    vi.stubGlobal('uni', makeUni(null))
    const wrapper = mount(SeeTour, {
      props: { modelValue: true, steps, missingStrategy: 'center' }
    })
    await flush()
    await flush()
    expect(wrapper.emitted('onMissing')?.[0]?.[0]).toMatchObject({
      current: 0,
      element: '#a',
      strategy: 'center'
    })
    expect(wrapper.find('.see-tour__highlight').exists()).toBe(false)
    expect(wrapper.text()).toContain('one')
  })

  it('missingStrategy=skip advances to next step', async () => {
    let calls = 0
    const uniApi = {
      getSystemInfoSync: () => ({ windowWidth: 375, windowHeight: 667 }),
      pageScrollTo: vi.fn((opts: { success?: () => void; complete?: () => void }) => {
        opts.success?.()
        opts.complete?.()
      }),
      createSelectorQuery: () => {
        const api = {
          in: () => api,
          select: () => api,
          selectViewport: () => api,
          boundingClientRect: () => api,
          scrollOffset: () => api,
          exec: (cb: (res: unknown) => void) => {
            calls += 1
            // first step missing, later found
            if (calls <= 1) cb([null])
            else cb([{ left: 10, top: 40, width: 80, height: 30 }, { scrollTop: 0 }])
          }
        }
        return api
      }
    }
    vi.stubGlobal('uni', uniApi)

    const wrapper = mount(SeeTour, {
      props: { modelValue: true, steps, missingStrategy: 'skip' }
    })
    await flush()
    await flush()
    expect(wrapper.emitted('onMissing')).toBeTruthy()
    expect(wrapper.emitted('update:current')?.at(-1)?.[0]).toBeGreaterThanOrEqual(1)
  })

  it('missingStrategy=finish closes tour', async () => {
    vi.stubGlobal('uni', makeUni(null))
    const wrapper = mount(SeeTour, {
      props: { modelValue: true, steps, missingStrategy: 'finish' }
    })
    await flush()
    await flush()
    expect(wrapper.emitted('onMissing')).toBeTruthy()
    expect(wrapper.emitted('onFinish')).toBeTruthy()
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([false])
  })

  it('scrolls into view when target is off-screen', async () => {
    const uniApi = makeUni({ left: 20, top: 800, width: 100, height: 40 })
    vi.stubGlobal('uni', uniApi)
    const wrapper = mount(SeeTour, {
      props: { modelValue: true, steps, isScrollIntoView: true, scrollDuration: 10 }
    })
    await flush()
    await new Promise((r) => setTimeout(r, 40))
    await flush()
    expect(uniApi.pageScrollTo).toHaveBeenCalled()
    expect(wrapper.find('.see-tour__highlight').exists()).toBe(true)
  })

  it('highlight slot can replace default highlight', async () => {
    const wrapper = mount(SeeTour, {
      props: { modelValue: true, steps },
      slots: {
        highlight: '<view class="custom-hl" />'
      }
    })
    await flush()
    expect(wrapper.find('.custom-hl').exists()).toBe(true)
  })

  it('expose.refresh remeasures', async () => {
    const wrapper = mount(SeeTour, { props: { modelValue: true, steps } })
    await flush()
    const exposed = wrapper.vm as unknown as SeeTourExpose
    expect(typeof exposed.refresh).toBe('function')
    await exposed.refresh()
    await flush()
    expect(wrapper.find('.see-tour__highlight').exists()).toBe(true)
  })

  it('exposes dialog a11y attributes', async () => {
    const wrapper = mount(SeeTour, {
      props: { modelValue: true, steps, ariaLabel: '页面引导', ariaActionsLabel: '步骤操作' }
    })
    await flush()
    const root = wrapper.find('.see-tour')
    expect(root.attributes('role')).toBe('dialog')
    expect(root.attributes('aria-modal')).toBe('true')
    expect(root.attributes('aria-label')).toBe('页面引导')
    expect(wrapper.find('.see-tour__actions').attributes('role')).toBe('group')
    expect(wrapper.find('.see-tour__actions').attributes('aria-label')).toBe('步骤操作')
    expect(wrapper.find('.see-tour__btn--ghost').attributes('role')).toBe('button')
  })

  it('clears fallback scroll timer when pageScrollTo completes and on unmount', async () => {
    vi.useFakeTimers()
    const uniApi = makeUni({ left: 20, top: 800, width: 100, height: 40 })
    vi.stubGlobal('uni', uniApi)
    const wrapper = mount(SeeTour, {
      props: { modelValue: true, steps, isScrollIntoView: true, scrollDuration: 200 }
    })
    await flush()
    expect(uniApi.pageScrollTo).toHaveBeenCalledTimes(1)
    // pageScrollTo 立即触发了 success/complete，不应残留兜底定时器
    expect(vi.getTimerCount()).toBe(0)
    wrapper.unmount()

    // 若 pageScrollTo 不触发回调，卸载应清理兜底定时器
    const silentScroll = vi.fn()
    vi.stubGlobal('uni', {
      ...makeUni({ left: 20, top: 800, width: 100, height: 40 }),
      pageScrollTo: silentScroll
    })
    const wrapper2 = mount(SeeTour, {
      props: { modelValue: true, steps, isScrollIntoView: true, scrollDuration: 200 }
    })
    await flush()
    expect(silentScroll).toHaveBeenCalledTimes(1)
    expect(vi.getTimerCount()).toBe(1)
    wrapper2.unmount()
    expect(vi.getTimerCount()).toBe(0)
    vi.useRealTimers()
  })

  it('ignores stale step refresh result after switching to the next step', async () => {
    let pendingScrollComplete: (() => void) | null = null
    let lastSelector = ''
    const uniApi = {
      getSystemInfoSync: () => ({ windowWidth: 375, windowHeight: 667 }),
      pageScrollTo: vi.fn((opts: { complete?: () => void }) => {
        pendingScrollComplete = () => opts.complete?.()
      }),
      createSelectorQuery: () => {
        const api = {
          in: () => api,
          select: (sel: string) => {
            lastSelector = sel
            return api
          },
          selectViewport: () => api,
          boundingClientRect: () => api,
          scrollOffset: (cb: (res: { scrollTop: number }) => void) => {
            cb({ scrollTop: 0 })
            return api
          },
          exec: (cb?: (res: unknown) => void) => {
            if (!cb) return
            if (lastSelector === '#a') {
              cb([{ left: 10, top: 900, width: 100, height: 40 }])
            } else {
              cb([{ left: 120, top: 150, width: 80, height: 30 }])
            }
          }
        }
        return api
      }
    }
    vi.stubGlobal('uni', uniApi)

    const wrapper = mount(SeeTour, {
      props: { modelValue: true, steps, isScrollIntoView: true, scrollDuration: 200 }
    })
    await flush()
    expect(pendingScrollComplete).toBeTypeOf('function')
    const finishStep0Scroll = pendingScrollComplete!

    // 在步骤 0 滚动完成前切换到步骤 1
    await wrapper.find('.see-tour__btn--primary').trigger('tap')
    await flush()
    expect(wrapper.find('.see-tour__highlight').attributes('style')).toContain('left: 112px')

    // 步骤 0 迟到的滚动完成回调不应覆盖步骤 1 的高亮位置
    finishStep0Scroll()
    await flush()
    expect(wrapper.find('.see-tour__highlight').attributes('style')).toContain('left: 112px')
    wrapper.unmount()
  })

  it('scrolls upward when target is above the viewport', async () => {
    const pageScrollTo = vi.fn((opts: { scrollTop: number; complete?: () => void }) => {
      opts.complete?.()
    })
    vi.stubGlobal('uni', {
      getSystemInfoSync: () => ({ windowWidth: 375, windowHeight: 667 }),
      pageScrollTo,
      createSelectorQuery: () => {
        const api = {
          in: () => api,
          select: () => api,
          selectViewport: () => api,
          boundingClientRect: () => api,
          scrollOffset: (cb: (res: { scrollTop: number }) => void) => {
            cb({ scrollTop: 1000 })
            return api
          },
          exec: (cb?: (res: unknown) => void) => {
            cb?.([{ left: 20, top: -300, width: 100, height: 40 }])
          }
        }
        return api
      }
    })
    const wrapper = mount(SeeTour, {
      props: { modelValue: true, steps, isScrollIntoView: true, scrollDuration: 50 }
    })
    await flush()
    expect(pageScrollTo).toHaveBeenCalledTimes(1)
    const calledTop = pageScrollTo.mock.calls[0][0].scrollTop
    expect(calledTop).toBeLessThan(1000)
    expect(calledTop).toBeCloseTo(386.5, 1)
    wrapper.unmount()
  })
})
