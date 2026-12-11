import { describe, it, expect, vi, beforeEach } from 'vitest'
import { nextTick } from 'vue'
import { mount, flushPromises } from '@vue/test-utils'
import SeeLazyload from '../../uni_modules/see-u-ui/components/see-lazyload/see-lazyload.vue'

describe('SeeLazyload', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('shows placeholder until observed, then loads content', async () => {
    const wrapper = mount(SeeLazyload, {
      slots: {
        default: '<view class="content">loaded</view>',
        placeholder: '<view class="ph">waiting</view>'
      }
    })
    expect(wrapper.find('.see-lazyload__placeholder').exists()).toBe(true)
    await flushPromises()
    await nextTick()
    expect(wrapper.find('.see-lazyload__content').exists()).toBe(true)
    expect(wrapper.text()).toContain('loaded')
    expect(wrapper.emitted('onLoad')?.length).toBe(1)
    expect(wrapper.classes()).toContain('see-lazyload--loaded')
  })

  it('renders immediately when disabled', async () => {
    const wrapper = mount(SeeLazyload, {
      props: { disabled: true },
      slots: { default: '<view>now</view>' }
    })
    await nextTick()
    expect(wrapper.find('.see-lazyload__content').exists()).toBe(true)
    expect(wrapper.text()).toContain('now')
    expect(wrapper.emitted('onLoad')?.length).toBe(1)
  })

  it('accepts numeric height prop for placeholder sizing', async () => {
    const wrapper = mount(SeeLazyload, {
      props: { height: 120, disabled: true },
      slots: { default: '<view>h</view>' }
    })
    await nextTick()
    expect(wrapper.props('height')).toBe(120)
    expect(wrapper.find('.see-lazyload__content').exists()).toBe(true)
  })

  it('expose show forces content without waiting', async () => {
    const wrapper = mount(SeeLazyload, {
      props: { disabled: true },
      slots: { default: '<view>forced</view>' }
    })
    await nextTick()
    const vm = wrapper.vm as unknown as { show: () => void; check: () => void }
    expect(typeof vm.show).toBe('function')
    expect(typeof vm.check).toBe('function')
    vm.show()
    await nextTick()
    expect(wrapper.find('.see-lazyload__content').exists()).toBe(true)
  })

  it('passes offset to relativeToViewport', async () => {
    mount(SeeLazyload, {
      props: { offset: 80 },
      slots: { default: '<view>x</view>' }
    })
    await flushPromises()
    await nextTick()
    const create = uni.createIntersectionObserver as unknown as ReturnType<typeof vi.fn>
    expect(create).toHaveBeenCalled()
    const observer = create.mock.results.at(-1)?.value
    expect(observer.relativeToViewport).toHaveBeenCalledWith(expect.objectContaining({ top: 80, bottom: 80, left: 80, right: 80 }))
  })

  it('unload mode emits onUnload when leaving viewport', async () => {
    const create = uni.createIntersectionObserver as unknown as ReturnType<typeof vi.fn>
    // Custom observer that can fire leave
    let cb: ((res: { intersectionRatio: number }) => void) | null = null
    create.mockImplementationOnce(() => {
      const mockObserver: any = {
        relativeTo: vi.fn(() => mockObserver),
        relativeToViewport: vi.fn(() => mockObserver),
        observe: vi.fn((_sel, callback) => {
          cb = callback
          callback({ intersectionRatio: 0.5 })
        }),
        disconnect: vi.fn()
      }
      return mockObserver
    })

    const wrapper = mount(SeeLazyload, {
      props: { unload: true },
      slots: { default: '<view>u</view>', placeholder: '<view>p</view>' }
    })
    await flushPromises()
    await nextTick()
    expect(wrapper.find('.see-lazyload__content').exists()).toBe(true)
    expect(wrapper.emitted('onLoad')?.length).toBe(1)

    cb?.({ intersectionRatio: 0 })
    await nextTick()
    expect(wrapper.find('.see-lazyload__placeholder').exists()).toBe(true)
    expect(wrapper.emitted('onUnload')?.length).toBe(1)
  })
})
