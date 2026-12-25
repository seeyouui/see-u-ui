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

describe('SeeLazyload observer lifecycle', () => {
  type Cb = (res: { intersectionRatio: number }) => void
  interface FakeObserver {
    relativeToViewport: ReturnType<typeof vi.fn>
    observe: ReturnType<typeof vi.fn>
    disconnect: ReturnType<typeof vi.fn>
    cb: Cb | null
  }
  let created: FakeObserver[] = []

  const installManualObserver = () => {
    created = []
    const create = uni.createIntersectionObserver as unknown as ReturnType<typeof vi.fn>
    create.mockImplementation(() => {
      const o: FakeObserver = {
        relativeToViewport: vi.fn(() => o),
        observe: vi.fn((_sel: string, cb: Cb) => {
          o.cb = cb
        }),
        disconnect: vi.fn(),
        cb: null
      }
      created.push(o)
      return o
    })
  }

  const settle = async () => {
    await flushPromises()
    await nextTick()
    await nextTick()
  }

  beforeEach(() => {
    installManualObserver()
  })

  it('does not create an observer when unmounted before the pending setup runs', async () => {
    const wrapper = mount(SeeLazyload, { slots: { default: '<view>x</view>' } })
    wrapper.unmount()
    await settle()
    expect(created).toHaveLength(0)
  })

  it('creates only one observer when setup is requested twice before render', async () => {
    const wrapper = mount(SeeLazyload, { slots: { default: '<view>x</view>' } })
    ;(wrapper.vm as unknown as { check: () => void }).check()
    await settle()
    expect(created).toHaveLength(1)
    wrapper.unmount()
  })

  it('does not create an observer when disabled before the pending setup runs', async () => {
    const wrapper = mount(SeeLazyload, { slots: { default: '<view>x</view>' } })
    await wrapper.setProps({ disabled: true })
    await settle()
    expect(created).toHaveLength(0)
    expect(wrapper.find('.see-lazyload__content').exists()).toBe(true)
    wrapper.unmount()
  })

  it('ignores callbacks from an observer that was replaced', async () => {
    const wrapper = mount(SeeLazyload, {
      props: { unload: true },
      slots: { default: '<view>x</view>', placeholder: '<view>p</view>' }
    })
    await settle()
    expect(created).toHaveLength(1)
    const first = created[0]
    first.cb?.({ intersectionRatio: 1 })
    await nextTick()
    expect(wrapper.find('.see-lazyload__content').exists()).toBe(true)
    await wrapper.setProps({ offset: 50 })
    await settle()
    expect(created).toHaveLength(2)
    expect(first.disconnect).toHaveBeenCalled()
    first.cb?.({ intersectionRatio: 0 })
    await nextTick()
    expect(wrapper.find('.see-lazyload__content').exists()).toBe(true)
    expect(wrapper.emitted('onUnload')).toBeUndefined()
    wrapper.unmount()
  })

  it('ignores callbacks after unmount', async () => {
    const wrapper = mount(SeeLazyload, {
      props: { unload: true },
      slots: { default: '<view>x</view>' }
    })
    await settle()
    const o = created[0]
    wrapper.unmount()
    expect(() => o.cb?.({ intersectionRatio: 1 })).not.toThrow()
    expect(wrapper.emitted('onLoad')).toBeUndefined()
  })

  it('renders content when the intersection observer cannot be created', async () => {
    const create = uni.createIntersectionObserver as unknown as ReturnType<typeof vi.fn>
    create.mockImplementation(() => {
      throw new Error('unsupported')
    })
    const wrapper = mount(SeeLazyload, { slots: { default: '<view>fallback</view>' } })
    await settle()
    expect(wrapper.find('.see-lazyload__content').exists()).toBe(true)
    expect(wrapper.emitted('onLoad')?.length).toBe(1)
    wrapper.unmount()
  })

  it('disconnects the observer on unmount', async () => {
    const wrapper = mount(SeeLazyload, { slots: { default: '<view>x</view>' } })
    await settle()
    expect(created).toHaveLength(1)
    wrapper.unmount()
    expect(created[0].disconnect).toHaveBeenCalled()
  })
})
