/**
 * SeeNoNetwork 微信小程序（MP-WEIXIN）专项测试
 * 验证网络检测结果驱动显示、状态监听回调，以及卸载后异步回调不再启动重试定时器或 emit
 */
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { nextTick } from 'vue'
import { mount } from '@vue/test-utils'
import SeeNoNetwork from '../../uni_modules/see-u-ui/components/see-no-network/see-no-network.vue'

type GetNetworkTypeOptions = { success?: (res: { networkType: string }) => void }

describe('SeeNoNetwork (MP-WEIXIN)', () => {
  const originalUni = (globalThis as any).uni
  let pending: Array<(res: { networkType: string }) => void>
  let statusCb: ((res: { isConnected: boolean }) => void) | null
  let offSpy: ReturnType<typeof vi.fn>
  let getSpy: ReturnType<typeof vi.fn>

  const flushPending = (networkType: string) => {
    const list = pending
    pending = []
    list.forEach((cb) => cb({ networkType }))
  }

  beforeEach(() => {
    vi.useFakeTimers()
    pending = []
    statusCb = null
    offSpy = vi.fn()
    // 延迟 success：模拟小程序异步返回，方便在返回前卸载
    getSpy = vi.fn((opts: GetNetworkTypeOptions) => {
      if (opts.success) pending.push(opts.success)
    })
    ;(globalThis as any).uni = {
      ...originalUni,
      getNetworkType: getSpy,
      onNetworkStatusChange: vi.fn((cb: (res: { isConnected: boolean }) => void) => {
        statusCb = cb
      }),
      offNetworkStatusChange: offSpy
    }
  })

  afterEach(() => {
    vi.useRealTimers()
    ;(globalThis as any).uni = originalUni
  })

  it('getNetworkType 返回 none 时显示提示并触发 onNetworkChange(false)', async () => {
    const wrapper = mount(SeeNoNetwork, { props: { show: false } })
    expect(wrapper.find('.see-no-network').exists()).toBe(false)
    flushPending('none')
    await nextTick()
    expect(wrapper.find('.see-no-network').exists()).toBe(true)
    expect(wrapper.emitted('onNetworkChange')).toEqual([[false]])
    expect(wrapper.emitted('update:show')).toEqual([[true]])
    wrapper.unmount()
  })

  it('网络状态监听从断开到恢复会隐藏提示，卸载时取消监听', async () => {
    const wrapper = mount(SeeNoNetwork, { props: { show: false } })
    flushPending('wifi')
    await nextTick()
    expect(statusCb).toBeTypeOf('function')
    statusCb!({ isConnected: false })
    await nextTick()
    expect(wrapper.find('.see-no-network').exists()).toBe(true)
    statusCb!({ isConnected: true })
    await nextTick()
    expect(wrapper.find('.see-no-network').exists()).toBe(false)
    expect(wrapper.emitted('onNetworkChange')).toEqual([[true], [false], [true]])
    wrapper.unmount()
    expect(offSpy).toHaveBeenCalledTimes(1)
    expect(offSpy.mock.calls[0][0]).toBe(statusCb)
  })

  it('检测返回前卸载：迟到的 none 结果不会启动 retryInterval 定时器', async () => {
    const wrapper = mount(SeeNoNetwork, { props: { show: false, retryInterval: 100 } })
    expect(pending.length).toBe(1)
    expect(getSpy).toHaveBeenCalledTimes(1)
    wrapper.unmount()
    flushPending('none')
    await nextTick()
    vi.advanceTimersByTime(1000)
    // 若卸载后仍处理结果，会新建 interval 并持续调用 getNetworkType
    expect(getSpy).toHaveBeenCalledTimes(1)
  })

  it('卸载后仍收到状态回调时，不会启动 retryInterval 定时器', async () => {
    const wrapper = mount(SeeNoNetwork, { props: { show: false, retryInterval: 100 } })
    flushPending('wifi')
    await nextTick()
    expect(getSpy).toHaveBeenCalledTimes(1)
    wrapper.unmount()
    expect(offSpy).toHaveBeenCalledTimes(1)
    // 模拟平台未及时移除监听的情况
    statusCb!({ isConnected: false })
    vi.advanceTimersByTime(1000)
    expect(getSpy).toHaveBeenCalledTimes(1)
  })

  it('retryInterval 断网时周期检测，恢复后停止', async () => {
    const wrapper = mount(SeeNoNetwork, { props: { show: false, retryInterval: 100 } })
    flushPending('none')
    await nextTick()
    vi.advanceTimersByTime(250)
    expect(getSpy).toHaveBeenCalledTimes(3)
    flushPending('wifi')
    await nextTick()
    expect(wrapper.find('.see-no-network').exists()).toBe(false)
    const calls = getSpy.mock.calls.length
    vi.advanceTimersByTime(500)
    expect(getSpy).toHaveBeenCalledTimes(calls)
    wrapper.unmount()
  })

  it('role=alert 且带 aria-label', async () => {
    const wrapper = mount(SeeNoNetwork, { props: { show: true, autoCheck: false, text: '无网络' } })
    const root = wrapper.find('.see-no-network')
    expect(root.attributes('role')).toBe('alert')
    expect(root.attributes('aria-label')).toBe('无网络')
    expect(wrapper.find('.see-no-network__retry').attributes('role')).toBe('button')
    wrapper.unmount()
  })
})
