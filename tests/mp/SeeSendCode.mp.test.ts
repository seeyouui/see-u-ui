import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { mount } from '@vue/test-utils'
import { nextTick } from 'vue'
import SeeSendCode from '../../uni_modules/see-u-ui/components/see-send-code/see-send-code.vue'

describe('SeeSendCode (MP-WEIXIN)', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })
  afterEach(() => {
    vi.useRealTimers()
  })

  it('counts down after tap and finishes', async () => {
    const wrapper = mount(SeeSendCode, { props: { seconds: 2, text: '发送验证码' } })
    await wrapper.trigger('tap')
    expect(wrapper.emitted('onSend')).toHaveLength(1)
    vi.advanceTimersByTime(2000)
    await nextTick()
    expect(wrapper.emitted('onFinish')).toHaveLength(1)
    wrapper.unmount()
  })
})
