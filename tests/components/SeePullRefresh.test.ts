import { describe, it, expect, vi } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import { nextTick } from 'vue'
import { raf } from '../../uni_modules/see-u-ui/utils/shared/raf'
import SeePullRefresh from '../../uni_modules/see-u-ui/components/see-pull-refresh/see-pull-refresh.vue'

const mountPR = (props: Record<string, unknown> = {}, slots: Record<string, string> = {}) =>
  mount(SeePullRefresh, {
    props: props as never,
    slots,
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
  await new Promise<void>((resolve) => {
    raf(() => resolve())
  })
  await nextTick()
}

const touch = async (wrapper: ReturnType<typeof mountPR>, type: 'touchstart' | 'touchmove' | 'touchend', clientY: number) => {
  if (type === 'touchend') {
    return wrapper.trigger(type, {
      touches: [],
      changedTouches: [{ clientX: 0, clientY }]
    })
  }
  return wrapper.trigger(type, {
    touches: [{ clientX: 0, clientY }],
    changedTouches: [{ clientX: 0, clientY }]
  })
}

describe('SeePullRefresh', () => {
  it('renders region with a11y defaults', () => {
    const wrapper = mountPR()
    const root = wrapper.find('.see-pull-refresh')
    expect(root.exists()).toBe(true)
    expect(root.attributes('role')).toBe('region')
    expect(root.attributes('aria-busy')).toBe('false')
    expect(root.attributes('aria-label')).toBe('下拉刷新')
  })

  it('shows pulling then loosing text while dragging past threshold', async () => {
    const wrapper = mountPR({ pullDistance: 50, damping: 1, scrollTop: 0 })
    await touch(wrapper, 'touchstart', 0)
    await touch(wrapper, 'touchmove', 40)
    await flushFrame()
    expect(wrapper.text()).toContain('下拉即可刷新')
    expect(wrapper.emitted('onChange')).toBeTruthy()

    await touch(wrapper, 'touchmove', 80)
    await flushFrame()
    expect(wrapper.text()).toContain('释放即可刷新')
  })

  it('emits onRefresh and updates refreshing when released past threshold', async () => {
    const wrapper = mountPR({ pullDistance: 50, damping: 1, scrollTop: 0 })
    await touch(wrapper, 'touchstart', 0)
    await touch(wrapper, 'touchmove', 120)
    await flushFrame()
    await touch(wrapper, 'touchend', 120)
    expect(wrapper.emitted('onRefresh')).toBeTruthy()
    expect(wrapper.emitted('onUpdate:refreshing')?.[0]).toEqual([true])
    expect(wrapper.find('.see-pull-refresh').attributes('aria-busy')).toBe('true')
    expect(wrapper.text()).toContain('加载中')
  })

  it('does not pull when scrollTop > 0', async () => {
    const wrapper = mountPR({ pullDistance: 50, damping: 1, scrollTop: 20 })
    await touch(wrapper, 'touchstart', 0)
    await touch(wrapper, 'touchmove', 100)
    await touch(wrapper, 'touchend', 100)
    expect(wrapper.emitted('onRefresh')).toBeFalsy()
  })

  it('respects isDisabled', async () => {
    const wrapper = mountPR({ isDisabled: true, pullDistance: 50, damping: 1, scrollTop: 0 })
    await touch(wrapper, 'touchstart', 0)
    await touch(wrapper, 'touchmove', 100)
    await touch(wrapper, 'touchend', 100)
    expect(wrapper.emitted('onRefresh')).toBeFalsy()
  })

  it('enters loading when refreshing prop becomes true', async () => {
    const wrapper = mountPR({ refreshing: false })
    await wrapper.setProps({ refreshing: true })
    await nextTick()
    expect(wrapper.text()).toContain('加载中')
    expect(wrapper.find('.see-pull-refresh').attributes('aria-busy')).toBe('true')
  })

  it('finish() resets after optional success text', async () => {
    vi.useFakeTimers()
    const wrapper = mountPR({
      refreshing: true,
      successText: '刷新成功',
      successDuration: 300
    })
    await nextTick()
    ;(wrapper.vm as unknown as { finish: (v?: boolean) => void }).finish(true)
    await nextTick()
    expect(wrapper.text()).toContain('刷新成功')
    expect(wrapper.emitted('onUpdate:refreshing')?.at(-1)).toEqual([false])
    vi.advanceTimersByTime(300)
    await flushPromises()
    await nextTick()
    expect(wrapper.find('.see-pull-refresh').attributes('aria-label')).toBe('下拉刷新')
    vi.useRealTimers()
  })

  it('supports custom texts and pulling slot', async () => {
    const wrapper = mountPR(
      {
        pullDistance: 50,
        damping: 1,
        scrollTop: 0,
        pullingText: '用力拉',
        loosingText: '松手吧',
        loadingText: '刷刷刷'
      },
      { pulling: '<text class="custom-pulling">custom-pulling</text>' }
    )
    await touch(wrapper, 'touchstart', 0)
    await touch(wrapper, 'touchmove', 30)
    await flushFrame()
    expect(wrapper.find('.custom-pulling').exists()).toBe(true)
    await touch(wrapper, 'touchmove', 100)
    await flushFrame()
    expect(wrapper.text()).toContain('松手吧')
    await touch(wrapper, 'touchend', 100)
    expect(wrapper.text()).toContain('刷刷刷')
  })
  it('coalesces rapid touchmove onChange to roughly one update per frame', async () => {
    const wrapper = mountPR({ pullDistance: 50, damping: 1, scrollTop: 0 })
    await touch(wrapper, 'touchstart', 0)
    for (let y = 10; y <= 100; y += 2) {
      await touch(wrapper, 'touchmove', y)
    }
    const beforeFlush = wrapper.emitted('onChange')?.length ?? 0
    await flushFrame()
    const afterFlush = wrapper.emitted('onChange')?.length ?? 0
    // 46 moves coalesced via rAF — expect far fewer onChange than move count
    expect(afterFlush).toBeLessThan(20)
    expect(afterFlush).toBeGreaterThanOrEqual(beforeFlush)
    expect(afterFlush).toBeGreaterThan(0)
    wrapper.unmount()
  })

  it('ignores finish() called after unmount and does not create a successTimer', async () => {
    vi.useFakeTimers()
    const wrapper = mountPR({ refreshing: true, successText: '刷新成功', successDuration: 300 })
    await nextTick()
    const vm = wrapper.vm as unknown as { finish: (v?: boolean) => void }
    wrapper.unmount()
    vm.finish(true)
    expect(vi.getTimerCount()).toBe(0)
    expect(wrapper.emitted('onUpdate:refreshing')).toBeUndefined()
    vi.useRealTimers()
  })

  it('cancels pending mid-drag frame when refreshing becomes true externally', async () => {
    const wrapper = mountPR({ pullDistance: 50, damping: 1, scrollTop: 0, refreshing: false })
    await touch(wrapper, 'touchstart', 0)
    await touch(wrapper, 'touchmove', 40)
    // rAF 尚未 flush 时外部将 refreshing 设为 true
    await wrapper.setProps({ refreshing: true })
    await flushFrame()
    await touch(wrapper, 'touchend', 40)
    expect(wrapper.find('.see-pull-refresh').attributes('aria-busy')).toBe('true')
    expect(wrapper.text()).toContain('加载中')
    wrapper.unmount()
  })

  it('enters loading immediately when mounted with refreshing=true', async () => {
    const wrapper = mountPR({ refreshing: true })
    await nextTick()
    expect(wrapper.find('.see-pull-refresh').attributes('aria-busy')).toBe('true')
    expect(wrapper.text()).toContain('加载中')
    wrapper.unmount()
  })
})
