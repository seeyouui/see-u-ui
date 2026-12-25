/**
 * SeeNoNetwork H5 网络监听：online/offline 事件、卸载后移除监听且不再 emit
 */
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { nextTick } from 'vue'
import { mount } from '@vue/test-utils'
import SeeNoNetwork from '../../uni_modules/see-u-ui/components/see-no-network/see-no-network.vue'

describe('SeeNoNetwork H5 network listeners', () => {
  let onLineSpy: ReturnType<typeof vi.spyOn> | null = null

  const setOnLine = (value: boolean) => {
    onLineSpy?.mockRestore()
    onLineSpy = vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(value)
  }

  afterEach(() => {
    onLineSpy?.mockRestore()
    onLineSpy = null
  })

  beforeEach(() => {
    setOnLine(true)
  })

  it('offline 事件显示提示，online 事件隐藏提示', async () => {
    const wrapper = mount(SeeNoNetwork, { props: { show: false } })
    await nextTick()
    expect(wrapper.find('.see-no-network').exists()).toBe(false)
    setOnLine(false)
    window.dispatchEvent(new Event('offline'))
    await nextTick()
    expect(wrapper.find('.see-no-network').exists()).toBe(true)
    setOnLine(true)
    window.dispatchEvent(new Event('online'))
    await nextTick()
    expect(wrapper.find('.see-no-network').exists()).toBe(false)
    expect(wrapper.emitted('onNetworkChange')).toEqual([[true], [false], [true]])
    wrapper.unmount()
  })

  it('卸载后移除 online/offline 监听，后续事件不再调用检测', async () => {
    const removeSpy = vi.spyOn(window, 'removeEventListener')
    const wrapper = mount(SeeNoNetwork, { props: { show: false } })
    await nextTick()
    wrapper.unmount()
    const removed = removeSpy.mock.calls.map((c) => c[0])
    expect(removed).toContain('online')
    expect(removed).toContain('offline')
    removeSpy.mockRestore()
    const before = wrapper.emitted('onNetworkChange')?.length ?? 0
    setOnLine(false)
    window.dispatchEvent(new Event('offline'))
    await nextTick()
    expect(wrapper.emitted('onNetworkChange')?.length ?? 0).toBe(before)
  })

  it('autoCheck=false 不注册监听，状态变化不触发', async () => {
    const addSpy = vi.spyOn(window, 'addEventListener')
    const wrapper = mount(SeeNoNetwork, { props: { show: false, autoCheck: false } })
    await nextTick()
    const added = addSpy.mock.calls.map((c) => c[0])
    expect(added).not.toContain('online')
    expect(added).not.toContain('offline')
    addSpy.mockRestore()
    setOnLine(false)
    window.dispatchEvent(new Event('offline'))
    await nextTick()
    expect(wrapper.emitted('onNetworkChange')).toBeUndefined()
    wrapper.unmount()
  })
})
