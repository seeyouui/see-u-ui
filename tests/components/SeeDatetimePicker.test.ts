import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { mount } from '@vue/test-utils'
import { nextTick } from 'vue'
import SeeDatetimePicker from '../../uni_modules/see-u-ui/components/see-datetime-picker/see-datetime-picker.vue'

describe('SeeDatetimePicker', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })
  afterEach(() => {
    vi.useRealTimers()
  })

  it('renders placeholder when empty', () => {
    const wrapper = mount(SeeDatetimePicker, {
      props: { placeholder: '请选择日期', type: 'date' }
    })
    expect(wrapper.text()).toContain('请选择日期')
  })

  it('shows formatted value for date modelValue', () => {
    const wrapper = mount(SeeDatetimePicker, {
      props: { type: 'date', modelValue: new Date(2024, 0, 15) }
    })
    const text = wrapper.text()
    expect(text.includes('2024') || text.includes('01') || text.includes('15')).toBe(true)
  })

  it('opens popup on click', async () => {
    const wrapper = mount(SeeDatetimePicker, { props: { type: 'date' } })
    await wrapper.find('.see-datetime-picker').trigger('click')
    await nextTick()
    expect(wrapper.find('.see-datetime-picker__overlay').exists()).toBe(true)
  })

  it('does not open when disabled', async () => {
    const wrapper = mount(SeeDatetimePicker, {
      props: { type: 'date', isDisabled: true }
    })
    await wrapper.find('.see-datetime-picker').trigger('click')
    await nextTick()
    expect(wrapper.find('.see-datetime-picker__overlay').exists()).toBe(false)
  })

  it('cancel emits onCancel', async () => {
    const wrapper = mount(SeeDatetimePicker, { props: { type: 'date' } })
    await wrapper.find('.see-datetime-picker').trigger('click')
    await nextTick()
    await wrapper.find('.see-datetime-picker__toolbar-btn--cancel').trigger('click')
    expect(wrapper.emitted('onCancel')).toBeTruthy()
  })

  it('confirm emits update:modelValue and onConfirm', async () => {
    const wrapper = mount(SeeDatetimePicker, {
      props: { type: 'date', modelValue: new Date(2024, 5, 1) }
    })
    await wrapper.find('.see-datetime-picker').trigger('click')
    await nextTick()
    vi.advanceTimersByTime(50)
    await nextTick()
    await wrapper.find('.see-datetime-picker__toolbar-btn--confirm').trigger('click')
    expect(wrapper.emitted('update:modelValue')).toBeTruthy()
    expect(wrapper.emitted('onConfirm')).toBeTruthy()
  })

  it('exposes open/close', () => {
    const wrapper = mount(SeeDatetimePicker, { props: { type: 'time' } })
    const vm = wrapper.vm as any
    expect(typeof vm.open).toBe('function')
    expect(typeof vm.close).toBe('function')
  })

  it('applies size class', () => {
    const wrapper = mount(SeeDatetimePicker, { props: { type: 'date', size: 'small' } })
    expect(wrapper.find('.see-datetime-picker').classes()).toContain('see-datetime-picker--small')
  })
})
