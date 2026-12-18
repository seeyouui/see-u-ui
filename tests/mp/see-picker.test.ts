/**
 * SeePicker 微信小程序（MP-WEIXIN）专项测试
 * 验证 open/close 对端定时器互斥取消，关闭后 popup 不回弹 visible
 */
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { nextTick } from 'vue'
import { mount } from '@vue/test-utils'
import SeePicker from '../../uni_modules/see-u-ui/components/see-picker/see-picker.vue'

const columns = [
  { text: '苹果', value: 'apple' },
  { text: '香蕉', value: 'banana' }
]

describe('SeePicker (MP-WEIXIN)', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('打开后延迟出现 popup--visible', async () => {
    const wrapper = mount(SeePicker, { props: { columns } })
    await wrapper.find('.see-picker__trigger').trigger('click')
    await nextTick()
    expect(wrapper.find('.see-picker__overlay').exists()).toBe(true)
    await vi.advanceTimersByTimeAsync(30)
    await nextTick()
    expect(wrapper.find('.see-picker__popup').classes()).toContain('see-picker__popup--visible')
  })

  it('打开后立即取消，推进打开延迟不会回弹 visible', async () => {
    const wrapper = mount(SeePicker, { props: { columns } })
    await wrapper.find('.see-picker__trigger').trigger('click')
    await nextTick()
    await wrapper.find('.see-picker__overlay').trigger('click')
    await nextTick()
    await vi.advanceTimersByTimeAsync(30)
    await nextTick()
    const popup = wrapper.find('.see-picker__popup')
    if (popup.exists()) {
      expect(popup.classes()).not.toContain('see-picker__popup--visible')
    }
    await vi.advanceTimersByTimeAsync(300)
    await nextTick()
    expect(wrapper.find('.see-picker__overlay').exists()).toBe(false)
  })

  it('disabled 触发器带 is-disabled 且不打开', async () => {
    const wrapper = mount(SeePicker, { props: { columns, isDisabled: true } })
    expect(wrapper.find('.see-picker__trigger').classes()).toContain('is-disabled')
    await wrapper.find('.see-picker__trigger').trigger('click')
    await nextTick()
    expect(wrapper.find('.see-picker__overlay').exists()).toBe(false)
  })

  it('打开过程中卸载，推进定时器不抛错', async () => {
    const wrapper = mount(SeePicker, { props: { columns } })
    await wrapper.find('.see-picker__trigger').trigger('click')
    await nextTick()
    wrapper.unmount()
    expect(() => {
      vi.advanceTimersByTime(1000)
    }).not.toThrow()
  })
})
