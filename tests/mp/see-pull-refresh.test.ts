/**
 * SeePullRefresh 微信小程序（MP-WEIXIN）专项测试
 * 验证小程序非 H5 分支下的下拉手势、scrollTop 门控、finish 卸载守卫与加载态竞态
 */
import { describe, it, expect, vi, afterEach } from 'vitest'
import { mount } from '@vue/test-utils'
import { nextTick } from 'vue'
import { raf } from '../../uni_modules/see-u-ui/utils/shared/raf'
import SeePullRefresh from '../../uni_modules/see-u-ui/components/see-pull-refresh/see-pull-refresh.vue'

const mountMp = (props: Record<string, unknown> = {}) =>
  mount(SeePullRefresh, {
    props: props as never,
    global: {
      stubs: {
        SeeLoadingIcon: {
          name: 'SeeLoadingIcon',
          template: '<view class="stub-loading-icon" />'
        }
      }
    }
  })

const flushFrame = async () => {
  await new Promise<void>((resolve) => raf(() => resolve()))
  await nextTick()
}

const touch = (wrapper: ReturnType<typeof mountMp>, type: 'touchstart' | 'touchmove' | 'touchend' | 'touchcancel', clientY: number) =>
  wrapper.trigger(type, {
    touches: type === 'touchend' || type === 'touchcancel' ? [] : [{ clientX: 0, clientY }],
    changedTouches: [{ clientX: 0, clientY }]
  })

describe('SeePullRefresh (MP-WEIXIN)', () => {
  afterEach(() => {
    vi.useRealTimers()
  })

  it('下拉超过阈值松手触发 onRefresh 并进入 loading 态', async () => {
    const wrapper = mountMp({ pullDistance: 50, damping: 1, scrollTop: 0 })
    await touch(wrapper, 'touchstart', 0)
    await touch(wrapper, 'touchmove', 30)
    await flushFrame()
    expect(wrapper.text()).toContain('下拉即可刷新')

    await touch(wrapper, 'touchmove', 80)
    await flushFrame()
    expect(wrapper.text()).toContain('释放即可刷新')

    await touch(wrapper, 'touchend', 80)
    expect(wrapper.emitted('onRefresh')).toHaveLength(1)
    expect(wrapper.emitted('onUpdate:refreshing')?.[0]).toEqual([true])
    expect(wrapper.find('.see-pull-refresh').attributes('aria-busy')).toBe('true')
    wrapper.unmount()
  })

  it('scrollTop 大于 1 或禁用时忽略下拉，touchcancel 回弹至 normal', async () => {
    const scrolled = mountMp({ pullDistance: 50, damping: 1, scrollTop: 50 })
    await touch(scrolled, 'touchstart', 0)
    await touch(scrolled, 'touchmove', 100)
    await flushFrame()
    await touch(scrolled, 'touchend', 100)
    expect(scrolled.emitted('onRefresh')).toBeUndefined()
    scrolled.unmount()

    const cancelable = mountMp({ pullDistance: 50, damping: 1, scrollTop: 0 })
    await touch(cancelable, 'touchstart', 0)
    await touch(cancelable, 'touchmove', 30)
    await flushFrame()
    await touch(cancelable, 'touchcancel', 30)
    expect(cancelable.emitted('onRefresh')).toBeUndefined()
    expect(cancelable.find('.see-pull-refresh').attributes('aria-label')).toBe('下拉刷新')
    cancelable.unmount()
  })

  it('卸载后调用 finish(true) 不创建 successTimer 也不再 emit', async () => {
    vi.useFakeTimers()
    const wrapper = mountMp({ refreshing: true, successText: '已刷新', successDuration: 400 })
    await nextTick()
    expect(wrapper.find('.see-pull-refresh').attributes('aria-busy')).toBe('true')
    const vm = wrapper.vm as unknown as { finish: (v?: boolean) => void }
    wrapper.unmount()
    vm.finish(true)
    expect(vi.getTimerCount()).toBe(0)
    expect(wrapper.emitted('onUpdate:refreshing')).toBeUndefined()
  })

  it('拖拽未松手时外部切入 refreshing=true 不会在 flush/touchend 后覆盖 loading 态', async () => {
    const wrapper = mountMp({ pullDistance: 50, damping: 1, scrollTop: 0, refreshing: false })
    await touch(wrapper, 'touchstart', 0)
    await touch(wrapper, 'touchmove', 35)
    await wrapper.setProps({ refreshing: true })
    await flushFrame()
    await touch(wrapper, 'touchend', 35)
    expect(wrapper.find('.see-pull-refresh').attributes('aria-busy')).toBe('true')
    expect(wrapper.text()).toContain('加载中')
    wrapper.unmount()
  })
})
