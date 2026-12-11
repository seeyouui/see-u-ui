import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { defineComponent, h } from 'vue'
import { mount, type VueWrapper } from '@vue/test-utils'
import { useScrollSpy, type UseScrollSpyOptions, type UseScrollSpyReturn } from '../../uni_modules/see-u-ui/utils/hooks/useScrollSpy'

/**
 * useScrollSpy 在 onMounted 中注册监听、在 onUnmounted 中注销，
 * 因此必须在组件上下文中调用：这里用一个最小宿主组件挂载它。
 */
const mountSpy = (options?: UseScrollSpyOptions) => {
  let api!: UseScrollSpyReturn
  const Host = defineComponent({
    setup() {
      api = useScrollSpy(options)
      return () => h('div')
    }
  })
  const wrapper = mount(Host)
  return { ...api, wrapper }
}

const scrollTo = (y: number) => {
  Object.defineProperty(window, 'scrollY', { value: y, writable: true, configurable: true })
  window.dispatchEvent(new Event('scroll'))
}

describe('useScrollSpy', () => {
  let wrapper: VueWrapper | null = null

  beforeEach(() => {
    vi.clearAllMocks()
    vi.useFakeTimers()
    Object.defineProperty(window, 'scrollY', { value: 0, writable: true, configurable: true })
  })

  afterEach(() => {
    wrapper?.unmount()
    wrapper = null
    vi.useRealTimers()
  })

  it('初始状态：scrollTop=0、isScrolling=false、scrollDirection=idle', () => {
    const spy = mountSpy()
    wrapper = spy.wrapper
    expect(spy.scrollTop.value).toBe(0)
    expect(spy.isScrolling.value).toBe(false)
    expect(spy.scrollDirection.value).toBe('idle')
  })

  it('页面滚动时 scrollTop 应在下一帧更新', () => {
    const spy = mountSpy()
    wrapper = spy.wrapper
    scrollTo(100)
    vi.advanceTimersByTime(20)
    expect(spy.scrollTop.value).toBe(100)
  })

  it('向下滚动时 scrollDirection 应为 down', () => {
    const spy = mountSpy()
    wrapper = spy.wrapper
    scrollTo(200)
    vi.advanceTimersByTime(20)
    expect(spy.scrollDirection.value).toBe('down')
  })

  it('向上滚动时 scrollDirection 应为 up', () => {
    const spy = mountSpy()
    wrapper = spy.wrapper
    scrollTo(200)
    vi.advanceTimersByTime(20)
    scrollTo(100)
    vi.advanceTimersByTime(20)
    expect(spy.scrollDirection.value).toBe('up')
  })

  it('滚动时 isScrolling 为 true，停止 150ms 后恢复为 false', () => {
    const spy = mountSpy()
    wrapper = spy.wrapper
    scrollTo(50)
    vi.advanceTimersByTime(20)
    expect(spy.isScrolling.value).toBe(true)
    vi.advanceTimersByTime(150)
    expect(spy.isScrolling.value).toBe(false)
  })

  it('默认 rAF 节流：同一帧内多次滚动只应用最新值', () => {
    const spy = mountSpy()
    wrapper = spy.wrapper
    scrollTo(10)
    scrollTo(20)
    scrollTo(30)
    expect(spy.scrollTop.value).toBe(0)
    vi.advanceTimersByTime(20)
    expect(spy.scrollTop.value).toBe(30)
  })

  it('指定 throttle：首次立即生效（leading），窗口结束时应用最新值（trailing）', () => {
    const spy = mountSpy({ throttle: 50 })
    wrapper = spy.wrapper
    scrollTo(100)
    expect(spy.scrollTop.value).toBe(100)
    scrollTo(150)
    vi.advanceTimersByTime(30)
    expect(spy.scrollTop.value).toBe(100)
    vi.advanceTimersByTime(30)
    expect(spy.scrollTop.value).toBe(150)
  })

  it('卸载后不再响应滚动', () => {
    const spy = mountSpy()
    spy.wrapper.unmount()
    scrollTo(300)
    vi.advanceTimersByTime(20)
    expect(spy.scrollTop.value).toBe(0)
  })
})
