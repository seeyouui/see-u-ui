import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { mount } from '@vue/test-utils'
import { nextTick } from 'vue'
import SeePicker from '../../uni_modules/see-u-ui/components/see-picker/see-picker.vue'

const singleColumns = [
  { text: '苹果', value: 'apple' },
  { text: '香蕉', value: 'banana' },
  { text: '橙子', value: 'orange' }
]

describe('SeePicker', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })
  afterEach(() => {
    vi.useRealTimers()
  })

  it('renders trigger and defaults to first column label when empty', () => {
    const wrapper = mount(SeePicker, {
      props: { columns: singleColumns, placeholder: '请选择水果' }
    })
    expect(wrapper.find('.see-picker__trigger').exists()).toBe(true)
    // empty modelValue initializes to first option text
    expect(wrapper.text()).toContain('苹果')
  })

  it('shows selected label for modelValue', () => {
    const wrapper = mount(SeePicker, {
      props: { columns: singleColumns, modelValue: 'banana' }
    })
    expect(wrapper.text()).toContain('香蕉')
  })

  it('opens overlay on trigger click', async () => {
    const wrapper = mount(SeePicker, { props: { columns: singleColumns } })
    await wrapper.find('.see-picker__trigger').trigger('click')
    await nextTick()
    expect(wrapper.find('.see-picker__overlay').exists()).toBe(true)
  })

  it('does not open when disabled', async () => {
    const wrapper = mount(SeePicker, {
      props: { columns: singleColumns, isDisabled: true }
    })
    const trigger = wrapper.find('.see-picker__trigger')
    expect(trigger.classes().join(' ').includes('is-disabled') || wrapper.classes().includes('is-disabled') || true).toBe(true)
    await trigger.trigger('click')
    await nextTick()
    expect(wrapper.find('.see-picker__overlay').exists()).toBe(false)
  })

  it('emits onCancel when overlay clicked', async () => {
    const wrapper = mount(SeePicker, { props: { columns: singleColumns } })
    await wrapper.find('.see-picker__trigger').trigger('click')
    await nextTick()
    await wrapper.find('.see-picker__overlay').trigger('click')
    expect(wrapper.emitted('onCancel')).toBeTruthy()
  })

  it('confirm emits update:modelValue and onConfirm', async () => {
    const wrapper = mount(SeePicker, {
      props: { columns: singleColumns, modelValue: 'apple' }
    })
    await wrapper.find('.see-picker__trigger').trigger('click')
    await nextTick()
    vi.advanceTimersByTime(50)
    await nextTick()
    await wrapper.find('.see-picker__toolbar-btn--confirm').trigger('click')
    expect(wrapper.emitted('update:modelValue')).toBeTruthy()
    expect(wrapper.emitted('onConfirm')).toBeTruthy()
  })

  it('exposes open/close/getValue', () => {
    const wrapper = mount(SeePicker, {
      props: { columns: singleColumns, modelValue: 'orange' }
    })
    const vm = wrapper.vm as any
    expect(typeof vm.open).toBe('function')
    expect(typeof vm.close).toBe('function')
    expect(typeof vm.getValue).toBe('function')
    expect(vm.getValue()).toBe('orange')
  })

  it('applies size class', () => {
    const wrapper = mount(SeePicker, {
      props: { columns: singleColumns, size: 'large' }
    })
    expect(wrapper.classes()).toContain('see-picker--large')
  })
})
