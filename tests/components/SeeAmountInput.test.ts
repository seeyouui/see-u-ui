import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import { defineComponent, h, nextTick } from 'vue'
import SeeAmountInput from '../../uni_modules/see-u-ui/components/see-amount-input/see-amount-input.vue'

const KeyboardStub = defineComponent({
  name: 'SeeNumberKeyboard',
  props: {
    show: { type: Boolean, default: false },
    modelValue: { type: String, default: '' },
    mode: { type: String, default: 'number' },
    title: { type: String, default: '' },
    maxLength: { type: Number, default: 0 }
  },
  emits: ['update:show', 'update:modelValue', 'onInput', 'onDelete', 'onClose', 'onOpen', 'onClosed'],
  setup(props, { emit }) {
    return () =>
      props.show
        ? h('div', { class: 'stub-keyboard' }, [
            h('button', { class: 'k-1', onClick: () => emit('onInput', '1') }, '1'),
            h('button', { class: 'k-dot', onClick: () => emit('onInput', '.') }, '.'),
            h('button', { class: 'k-del', onClick: () => emit('onDelete') }, 'del'),
            h('button', { class: 'k-close', onClick: () => emit('onClose') }, 'done')
          ])
        : null
  }
})

describe('SeeAmountInput', () => {
  it('opens keyboard and appends digits/decimal with decimals limit', async () => {
    const wrapper = mount(SeeAmountInput, {
      props: { modelValue: '', decimals: 2, isClearable: true },
      global: { stubs: { SeeNumberKeyboard: KeyboardStub } }
    })
    await wrapper.find('.see-amount-input__field').trigger('tap')
    expect(wrapper.emitted('onFocus')).toHaveLength(1)
    await wrapper.find('.k-1').trigger('click')
    expect(wrapper.emitted('update:modelValue')?.[0]?.[0]).toBe('1')

    await wrapper.setProps({ modelValue: '1' })
    await wrapper.find('.k-dot').trigger('click')
    expect(wrapper.emitted('update:modelValue')?.[1]?.[0]).toBe('1.')

    await wrapper.setProps({ modelValue: '1.2' })
    await wrapper.find('.k-1').trigger('click')
    expect(wrapper.emitted('update:modelValue')?.[2]?.[0]).toBe('1.21')

    await wrapper.setProps({ modelValue: '1.21' })
    await wrapper.find('.k-1').trigger('click')
    // third decimal rejected — no new emit beyond previous
    expect(wrapper.emitted('update:modelValue')!.length).toBe(3)
  })

  it('deletes, clears, clamps max, and confirms on close', async () => {
    const wrapper = mount(SeeAmountInput, {
      props: { modelValue: '12', max: 10, isClearable: true },
      global: { stubs: { SeeNumberKeyboard: KeyboardStub } }
    })
    await wrapper.find('.see-amount-input__field').trigger('tap')
    await wrapper.find('.k-1').trigger('click')
    // 121 -> clamped to 10
    expect(wrapper.emitted('update:modelValue')?.[0]?.[0]).toBe('10')

    await wrapper.setProps({ modelValue: '10' })
    await wrapper.find('.k-del').trigger('click')
    expect(wrapper.emitted('update:modelValue')?.[1]?.[0]).toBe('1')

    await wrapper.find('.see-amount-input__clear').trigger('tap')
    expect(wrapper.emitted('onClear')).toHaveLength(1)

    await wrapper.find('.k-close').trigger('click')
    expect(wrapper.emitted('onConfirm')).toHaveLength(1)
    await nextTick()
  })
})

// ===== Batch 26 regression: keyboard, form propagation, invalid decimals/max/min, value sanitization =====
describe('SeeAmountInput regression (batch 26)', () => {
  const mountAmount = (props: Record<string, unknown>) =>
    mount(SeeAmountInput, { props: props as never, global: { stubs: { SeeNumberKeyboard: KeyboardStub } } })

  it('makes the field focusable unless disabled and the clear button a focusable button', () => {
    const w = mountAmount({ modelValue: '1', isClearable: true })
    expect(w.find('.see-amount-input__field').attributes('tabindex')).toBe('0')
    expect(w.find('.see-amount-input__clear').attributes('tabindex')).toBe('0')
    const d = mountAmount({ modelValue: '1', isDisabled: true })
    expect(d.find('.see-amount-input__field').attributes('tabindex')).toBe('-1')
  })

  it('opens the keyboard with Enter or Space on the field and ignores repeats', async () => {
    const w = mountAmount({ modelValue: '' })
    await w.find('.see-amount-input__field').trigger('keydown', { key: 'Enter', repeat: true })
    expect(w.find('.stub-keyboard').exists()).toBe(false)
    await w.find('.see-amount-input__field').trigger('keydown', { key: ' ' })
    expect(w.find('.stub-keyboard').exists()).toBe(true)
    expect(w.emitted('onFocus')).toHaveLength(1)
    await w.find('.see-amount-input__field').trigger('keydown', { key: 'Enter' })
    expect(w.emitted('onFocus')).toHaveLength(1)
  })

  it('clears with Enter on the clear button without opening the keyboard, emitting once for tap and click', async () => {
    const w = mountAmount({ modelValue: '12', isClearable: true })
    await w.find('.see-amount-input__clear').trigger('keydown', { key: 'Enter' })
    expect(w.emitted('onClear')).toHaveLength(1)
    expect(w.find('.stub-keyboard').exists()).toBe(false)

    const c = mountAmount({ modelValue: '12', isClearable: true })
    await c.find('.see-amount-input__clear').trigger('tap')
    await c.find('.see-amount-input__clear').trigger('click')
    expect(c.emitted('onClear')).toHaveLength(1)
  })

  it('falls back to 2 decimals for invalid decimals and floors fractional decimals', async () => {
    for (const decimals of [NaN, Infinity, -1]) {
      const w = mountAmount({ modelValue: '1.23', decimals })
      await w.find('.see-amount-input__field').trigger('tap')
      await w.find('.k-1').trigger('click')
      expect(w.emitted('update:modelValue'), String(decimals)).toBeUndefined()
    }
    const f = mountAmount({ modelValue: '1.2', decimals: 1.9 })
    await f.find('.see-amount-input__field').trigger('tap')
    await f.find('.k-1').trigger('click')
    expect(f.emitted('update:modelValue')).toBeUndefined()
  })

  it('ignores invalid max or min and still clamps valid bounds', async () => {
    for (const max of [NaN, 'abc', -5]) {
      const w = mountAmount({ modelValue: '9', max })
      await w.find('.see-amount-input__field').trigger('tap')
      await w.find('.k-1').trigger('click')
      expect(w.emitted('update:modelValue')?.[0]?.[0], String(max)).toBe('91')
    }
    const m = mountAmount({ modelValue: '12', max: 10 })
    await m.find('.see-amount-input__field').trigger('tap')
    await m.find('.k-1').trigger('click')
    expect(m.emitted('update:modelValue')?.[0]?.[0]).toBe('10')
  })

  it('sanitizes non-numeric, multi-dot and leading-zero model values for display and input', async () => {
    const cases: [unknown, string][] = [
      ['1.2.3', '1.23'],
      ['abc', ''],
      ['007', '7'],
      ['00.5', '0.5'],
      [12, '12'],
      [null, '']
    ]
    for (const [value, shown] of cases) {
      const w = mountAmount({ modelValue: value, isClearable: true })
      const text = w.find('.see-amount-input__value').text()
      if (shown) expect(text, String(value)).toBe(shown)
      else expect(w.find('.see-amount-input__value').classes(), String(value)).toContain('see-amount-input__value--placeholder')
    }
    const w = mountAmount({ modelValue: '1..2' })
    await w.find('.see-amount-input__field').trigger('tap')
    await w.find('.k-1').trigger('click')
    expect(w.emitted('update:modelValue')?.[0]?.[0]).toBe('1.21')
    const z = mountAmount({ modelValue: '007' })
    await z.find('.see-amount-input__field').trigger('tap')
    await z.find('.k-1').trigger('click')
    expect(z.emitted('update:modelValue')?.[0]?.[0]).toBe('71')
  })
})
