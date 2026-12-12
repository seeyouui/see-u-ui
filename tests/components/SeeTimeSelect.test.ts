import { describe, it, expect, beforeEach } from 'vitest'
import { mount } from '@vue/test-utils'
import { nextTick, defineComponent, h } from 'vue'
import SeeTimeSelect from '../../uni_modules/see-u-ui/components/see-time-select/see-time-select.vue'

/** Inline stub so Teleport/v-show does not hide slot content from the wrapper tree */
const PopupStub = defineComponent({
  name: 'SeePopup',
  props: {
    show: { type: Boolean, default: false },
    position: { type: String, default: 'bottom' },
    isRound: { type: Boolean, default: true },
    isSafeArea: { type: Boolean, default: true }
  },
  emits: ['update:show', 'onOpen', 'onClose'],
  setup(props, { slots }) {
    return () => (props.show ? h('div', { class: 'stub-popup' }, slots.default ? slots.default() : []) : null)
  }
})

function mountTimeSelect(props: Record<string, unknown> = {}) {
  return mount(SeeTimeSelect, {
    props: props as any,
    global: { stubs: { SeePopup: PopupStub } }
  })
}

describe('SeeTimeSelect', () => {
  beforeEach(() => {
    document.body.innerHTML = ''
  })

  it('renders placeholder and combobox role', () => {
    const wrapper = mountTimeSelect({ placeholder: '选时间' })
    expect(wrapper.find('.see-time-select__trigger').attributes('role')).toBe('combobox')
    expect(wrapper.text()).toContain('选时间')
  })

  it('opens panel and lists step options', async () => {
    const wrapper = mountTimeSelect({ start: '09:00', end: '10:00', step: 30 })
    await wrapper.find('.see-time-select__trigger').trigger('tap')
    await nextTick()
    const texts = wrapper.findAll('.see-time-select__option-text').map((n) => n.text())
    expect(texts).toEqual(['09:00', '09:30', '10:00'])
  })

  it('selects a time and emits update/onChange', async () => {
    const wrapper = mountTimeSelect({ start: '09:00', end: '10:00', step: 30, modelValue: '' })
    await wrapper.find('.see-time-select__trigger').trigger('tap')
    await nextTick()
    await wrapper.findAll('.see-time-select__option')[1].trigger('tap')
    expect(wrapper.emitted('update:modelValue')?.[0]?.[0]).toBe('09:30')
    expect(wrapper.emitted('onChange')?.[0]?.[0]).toBe('09:30')
  })

  it('disables options outside min/max', async () => {
    const wrapper = mountTimeSelect({
      start: '09:00',
      end: '11:00',
      step: 60,
      minTime: '10:00',
      maxTime: '10:00'
    })
    await wrapper.find('.see-time-select__trigger').trigger('tap')
    await nextTick()
    const opts = wrapper.findAll('.see-time-select__option')
    expect(opts[0].classes()).toContain('see-time-select__option--disabled')
    expect(opts[1].classes()).not.toContain('see-time-select__option--disabled')
    expect(opts[2].classes()).toContain('see-time-select__option--disabled')
  })

  it('clears value when clearable', async () => {
    const wrapper = mountTimeSelect({ modelValue: '09:00', isClearable: true })
    await wrapper.find('.see-time-select__clear').trigger('tap')
    expect(wrapper.emitted('update:modelValue')?.[0]?.[0]).toBe('')
    expect(wrapper.emitted('onClear')).toBeTruthy()
  })

  it('ignores open when disabled', async () => {
    const wrapper = mountTimeSelect({ isDisabled: true })
    await wrapper.find('.see-time-select__trigger').trigger('tap')
    await nextTick()
    expect(wrapper.find('.see-time-select__panel').exists()).toBe(false)
  })

  it('exposes open/close', async () => {
    const wrapper = mountTimeSelect({ start: '09:00', end: '09:00', step: 30 })
    ;(wrapper.vm as any).open()
    await nextTick()
    expect(wrapper.find('.see-time-select__option').exists()).toBe(true)
    ;(wrapper.vm as any).close()
    await nextTick()
    expect(wrapper.find('.see-time-select__option').exists()).toBe(false)
  })
})
