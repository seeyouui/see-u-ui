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
    expect(trigger.classes()).toContain('is-disabled')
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

  it('windows large columns to fewer option nodes (compat for small columns)', async () => {
    const makeCol = (n: number) => Array.from({ length: n }, (_, i) => ({ value: 'v' + i, text: 't' + i }))
    const large = mount(SeePicker, {
      props: { columns: [makeCol(100), makeCol(100), makeCol(100)], modelValue: ['v0', 'v0', 'v0'] }
    })
    await large.find('.see-picker__trigger').trigger('click')
    await nextTick()
    const largeNodes = large.findAll('.see-picker__option').length
    large.unmount()

    const small = mount(SeePicker, {
      props: { columns: [makeCol(20), makeCol(20), makeCol(20)], modelValue: ['v0', 'v0', 'v0'] }
    })
    await small.find('.see-picker__trigger').trigger('click')
    await nextTick()
    const smallNodes = small.findAll('.see-picker__option').length
    small.unmount()

    expect(smallNodes).toBe(60)
    expect(largeNodes).toBeLessThan(200)
    expect(largeNodes).toBeGreaterThan(30)
  })

  it('open then close before open delay does not bounce popup visible', async () => {
    const wrapper = mount(SeePicker, { props: { columns: singleColumns } })
    await wrapper.find('.see-picker__trigger').trigger('click')
    await nextTick()
    expect(wrapper.find('.see-picker__overlay').exists()).toBe(true)
    // cancel via overlay before POPUP_OPEN_DELAY
    await wrapper.find('.see-picker__overlay').trigger('click')
    await nextTick()
    expect(wrapper.find('.see-picker__popup').classes()).not.toContain('see-picker__popup--visible')
    await vi.advanceTimersByTimeAsync(50)
    await nextTick()
    const popup = wrapper.find('.see-picker__popup')
    if (popup.exists()) {
      expect(popup.classes()).not.toContain('see-picker__popup--visible')
    }
  })

  it('close then reopen cancels pending close timer', async () => {
    const wrapper = mount(SeePicker, { props: { columns: singleColumns } })
    const vm = wrapper.vm as any
    vm.open()
    await nextTick()
    await vi.advanceTimersByTimeAsync(30)
    await nextTick()
    expect(wrapper.find('.see-picker__popup').classes()).toContain('see-picker__popup--visible')
    vm.close()
    await nextTick()
    // reopen before close duration finishes
    vm.open()
    await nextTick()
    await vi.advanceTimersByTimeAsync(300)
    await nextTick()
    expect(wrapper.find('.see-picker__overlay').exists()).toBe(true)
    expect(wrapper.find('.see-picker__popup').classes()).toContain('see-picker__popup--visible')
  })

  it('clears open/close timers on unmount without throwing', async () => {
    const wrapper = mount(SeePicker, { props: { columns: singleColumns } })
    await wrapper.find('.see-picker__trigger').trigger('click')
    await nextTick()
    wrapper.unmount()
    expect(() => {
      vi.advanceTimersByTime(1000)
    }).not.toThrow()
  })
})
