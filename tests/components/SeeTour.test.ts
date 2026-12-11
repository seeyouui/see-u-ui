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

describe('SeeTour', () => {
  beforeEach(() => {
    vi.stubGlobal('uni', {
      getSystemInfoSync: () => ({ windowWidth: 375, windowHeight: 667 }),
      createSelectorQuery: () => {
        const api = {
          in: () => api,
          select: () => api,
          boundingClientRect: () => api,
          exec: (cb: (res: unknown) => void) => {
            cb([{ left: 20, top: 80, width: 100, height: 40 }])
          }
        }
        return api
      }
    })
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
    await nextTick()
    await nextTick()
    expect(wrapper.text()).toContain('one')
    expect(wrapper.text()).toContain('1 / 3')
  })

  it('next advances and finish closes', async () => {
    const wrapper = mount(SeeTour, { props: { modelValue: true, steps } })
    await nextTick()
    const exposed = wrapper.vm as unknown as SeeTourExpose
    exposed.next()
    await nextTick()
    expect(wrapper.emitted('update:current')?.at(-1)).toEqual([1])
    expect(wrapper.emitted('onNext')).toBeTruthy()
    exposed.next()
    await nextTick()
    exposed.next() // finish on last
    await nextTick()
    expect(wrapper.emitted('onFinish')).toBeTruthy()
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([false])
  })

  it('prev goes backward', async () => {
    const wrapper = mount(SeeTour, { props: { modelValue: true, steps, current: 1 } })
    await nextTick()
    const exposed = wrapper.vm as unknown as SeeTourExpose
    exposed.prev()
    await nextTick()
    expect(wrapper.emitted('update:current')?.at(-1)).toEqual([0])
    expect(wrapper.emitted('onPrev')).toBeTruthy()
  })

  it('skip closes and emits', async () => {
    const wrapper = mount(SeeTour, { props: { modelValue: true, steps } })
    await nextTick()
    const exposed = wrapper.vm as unknown as SeeTourExpose
    exposed.skip()
    await nextTick()
    expect(wrapper.emitted('onSkip')).toBeTruthy()
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([false])
  })

  it('mask tap next when enabled', async () => {
    const wrapper = mount(SeeTour, {
      props: { modelValue: true, steps, isClickMaskNext: true }
    })
    await nextTick()
    await wrapper.find('.see-tour__mask-tap').trigger('tap')
    await nextTick()
    expect(wrapper.emitted('update:current')?.at(-1)).toEqual([1])
  })
})
