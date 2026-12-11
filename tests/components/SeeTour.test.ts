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
})
