import { describe, it, expect, beforeEach } from 'vitest'
import { mount } from '@vue/test-utils'
import { nextTick, defineComponent, h } from 'vue'
import SeeTimeSelect from '../../uni_modules/see-u-ui/components/see-time-select/see-time-select.vue'
import SeeForm from '../../uni_modules/see-u-ui/components/see-form/see-form.vue'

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
    global: { stubs: { SeePopup: PopupStub } },
    attachTo: document.body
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

const texts = (w: ReturnType<typeof mount>) => w.findAll('.see-time-select__option').map((o) => o.find('.see-time-select__option-text').text())
const key = async (el: Element, k: string, repeat = false) => {
  const ev = new KeyboardEvent('keydown', { key: k, repeat, bubbles: true, cancelable: true })
  el.dispatchEvent(ev)
  await nextTick()
  await nextTick()
  return ev
}

describe('SeeTimeSelect keyboard, a11y and edge cases', () => {
  it('makes the trigger focusable and removes it from the tab order when disabled or readonly', () => {
    expect(mountTimeSelect().find('.see-time-select__trigger').attributes('tabindex')).toBe('0')
    expect(mountTimeSelect({ isDisabled: true }).find('.see-time-select__trigger').attributes('tabindex')).toBe('-1')
    const ro = mountTimeSelect({ isReadonly: true })
    expect(ro.find('.see-time-select__trigger').attributes('tabindex')).toBe('-1')
    expect(ro.find('.see-time-select__trigger').attributes('aria-readonly')).toBe('true')
  })

  it('does not open or clear when readonly', async () => {
    const w = mountTimeSelect({ isReadonly: true, isClearable: true, modelValue: '10:00' })
    await w.find('.see-time-select__trigger').trigger('tap')
    expect(w.find('.stub-popup').exists()).toBe(false)
    expect(w.find('.see-time-select__clear').exists()).toBe(false)
    ;(w.vm as any).open()
    await nextTick()
    expect(w.find('.stub-popup').exists()).toBe(false)
  })

  it('inherits disabled and readonly from a parent Form', async () => {
    for (const formProps of [{ isDisabled: true }, { isReadonly: true }]) {
      const w = mount(SeeForm, {
        props: { model: {}, ...formProps } as any,
        slots: { default: () => h(SeeTimeSelect, { isClearable: true, modelValue: '10:00' }) },
        global: { stubs: { SeePopup: PopupStub } }
      })
      const trigger = w.find('.see-time-select__trigger')
      expect(trigger.attributes('tabindex')).toBe('-1')
      await trigger.trigger('tap')
      expect(w.find('.stub-popup').exists()).toBe(false)
      expect(w.find('.see-time-select__clear').exists()).toBe(false)
    }
  })

  it('opens and closes the panel with Enter or Space on the trigger and ignores repeated keys', async () => {
    const w = mountTimeSelect()
    const t = w.find('.see-time-select__trigger').element
    await key(t, 'Enter', true)
    expect(w.find('.stub-popup').exists()).toBe(false)
    const ev = await key(t, ' ')
    expect(ev.defaultPrevented).toBe(true)
    expect(w.find('.stub-popup').exists()).toBe(true)
    await key(t, 'Enter')
    expect(w.find('.stub-popup').exists()).toBe(false)
  })

  it('gives options a roving tabindex, skips disabled options and selects with Enter', async () => {
    const w = mountTimeSelect({ start: '09:00', end: '11:00', step: 30, modelValue: '10:00', minTime: '09:30' })
    ;(w.vm as any).open()
    await nextTick()
    const opts = w.findAll('.see-time-select__option')
    expect(opts.map((o) => o.attributes('tabindex'))).toEqual(['-1', '-1', '0', '-1', '-1'])
    expect(w.find('.see-time-select__cancel').attributes('tabindex')).toBe('0')
    await key(opts[2].element, 'ArrowUp')
    expect(document.activeElement).toBe(opts[1].element)
    await key(opts[1].element, 'ArrowUp')
    expect(document.activeElement).toBe(opts[4].element)
    await key(opts[4].element, 'Home')
    expect(document.activeElement).toBe(opts[1].element)
    await key(opts[1].element, 'End')
    expect(document.activeElement).toBe(opts[4].element)
    await key(opts[0].element, 'Enter')
    expect(w.emitted('update:modelValue')).toBeUndefined()
    const ev = await key(opts[3].element, ' ')
    expect(ev.defaultPrevented).toBe(true)
    expect(w.emitted('update:modelValue')?.[0]).toEqual(['10:30'])
    expect(w.find('.stub-popup').exists()).toBe(false)
    w.unmount()
  })

  it('keeps the last enabled time as the starting point if the active row disappears', async () => {
    const w = mountTimeSelect({ start: '09:00', end: '12:00', step: 30, modelValue: '11:30' })
    ;(w.vm as any).open()
    await nextTick()
    const previous = w.findAll('.see-time-select__option')[5].element
    await w.setProps({ end: '10:30', maxTime: '10:00' })
    const rows = w.findAll('.see-time-select__option')
    await key(previous, 'ArrowDown')
    expect(document.activeElement).toBe(rows[0].element)
    await key(previous, 'ArrowUp')
    expect(document.activeElement).toBe(rows[1].element)
    w.unmount()
  })

  it('closes the panel with Escape and cancels with Enter on the cancel button', async () => {
    const w = mountTimeSelect()
    ;(w.vm as any).open()
    await nextTick()
    await key(w.find('.see-time-select__option').element, 'Escape')
    expect(w.find('.stub-popup').exists()).toBe(false)
    ;(w.vm as any).open()
    await nextTick()
    await key(w.find('.see-time-select__cancel').element, 'Enter')
    expect(w.find('.stub-popup').exists()).toBe(false)
  })

  it('clears with Enter on the clear button without opening the panel', async () => {
    const w = mountTimeSelect({ isClearable: true, modelValue: '10:00' })
    const clear = w.find('.see-time-select__clear')
    expect(clear.attributes('tabindex')).toBe('0')
    await key(clear.element, 'Enter')
    expect(w.emitted('update:modelValue')?.[0]).toEqual([''])
    expect(w.emitted('onClear')).toHaveLength(1)
    expect(w.find('.stub-popup').exists()).toBe(false)
  })

  it('falls back to a 30 minute step when step is invalid or smaller than 1', async () => {
    for (const step of [0, -5, 0.5, NaN, Infinity, 'abc']) {
      const w = mountTimeSelect({ start: '09:00', end: '10:00', step })
      ;(w.vm as any).open()
      await nextTick()
      expect(texts(w)).toEqual(['09:00', '09:30', '10:00'])
    }
    const w = mountTimeSelect({ start: '09:00', end: '10:00', step: 20.7 })
    ;(w.vm as any).open()
    await nextTick()
    expect(texts(w)).toEqual(['09:00', '09:20', '09:40', '10:00'])
  })

  it('swaps start and end when start is later and falls back to defaults for invalid times', async () => {
    const w = mountTimeSelect({ start: '11:00', end: '10:00', step: 30 })
    ;(w.vm as any).open()
    await nextTick()
    expect(texts(w)).toEqual(['10:00', '10:30', '11:00'])
    const bad = mountTimeSelect({ start: '25:00', end: 'abc' })
    ;(bad.vm as any).open()
    await nextTick()
    expect(texts(bad)[0]).toBe('09:00')
    expect(texts(bad).at(-1)).toBe('18:00')
  })
})
