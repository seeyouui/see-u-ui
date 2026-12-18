import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { mount } from '@vue/test-utils'
import { nextTick } from 'vue'
import SeeSendCode from '../../uni_modules/see-u-ui/components/see-send-code/see-send-code.vue'

describe('SeeSendCode', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })
  afterEach(() => {
    vi.useRealTimers()
  })

  it('starts countdown after click and emits onSend/onFinish', async () => {
    const wrapper = mount(SeeSendCode, { props: { seconds: 3, text: '发送' } })
    expect(wrapper.text()).toContain('发送')
    await wrapper.trigger('tap')
    expect(wrapper.emitted('onSend')).toHaveLength(1)
    expect(wrapper.emitted('onStart')?.[0]?.[0]).toBe(3)
    expect(wrapper.classes()).toContain('see-send-code--counting')

    vi.advanceTimersByTime(1000)
    await nextTick()
    expect(wrapper.emitted('onChange')?.[1]?.[0]).toBe(2)

    vi.advanceTimersByTime(2000)
    await nextTick()
    expect(wrapper.emitted('onFinish')).toHaveLength(1)
    expect(wrapper.classes()).not.toContain('see-send-code--counting')
  })

  it('supports beforeSend rejection and manual start/reset', async () => {
    const beforeSend = vi.fn(async () => false)
    const blocked = mount(SeeSendCode, { props: { beforeSend, seconds: 5 } })
    await blocked.trigger('tap')
    await nextTick()
    expect(blocked.emitted('onSend')).toBeFalsy()

    const manual = mount(SeeSendCode, { props: { isAutoStart: false, seconds: 4, text: 'Get' } })
    await manual.trigger('tap')
    expect(manual.emitted('onSend')).toHaveLength(1)
    expect(manual.classes()).not.toContain('see-send-code--counting')

    const vm = manual.vm as unknown as { start: (s?: number) => void; reset: () => void }
    vm.start(4)
    await nextTick()
    expect(manual.emitted('onStart')?.[0]?.[0]).toBe(4)
    expect(manual.classes()).toContain('see-send-code--counting')
    vm.reset()
    await nextTick()
    expect(manual.classes()).not.toContain('see-send-code--counting')
  })

  it('ignores clicks when disabled or counting', async () => {
    const disabled = mount(SeeSendCode, { props: { isDisabled: true } })
    await disabled.trigger('tap')
    expect(disabled.emitted('onSend')).toBeFalsy()

    const wrapper = mount(SeeSendCode, { props: { seconds: 5 } })
    await wrapper.trigger('tap')
    await wrapper.trigger('tap')
    expect(wrapper.emitted('onSend')).toHaveLength(1)
  })
})
