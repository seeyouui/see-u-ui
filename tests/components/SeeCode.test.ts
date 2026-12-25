import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import SeeCode from '../../uni_modules/see-u-ui/components/see-code/see-code.vue'

describe('SeeCode', () => {
  it('renders length cells', () => {
    const wrapper = mount(SeeCode, { props: { length: 4 } })
    expect(wrapper.findAll('.see-code__cell')).toHaveLength(4)
  })

  it('shows digits from modelValue', () => {
    const wrapper = mount(SeeCode, { props: { modelValue: '12', length: 4 } })
    expect(wrapper.text()).toContain('1')
    expect(wrapper.text()).toContain('2')
  })

  it('masks digits when isMask', () => {
    const wrapper = mount(SeeCode, { props: { modelValue: '12', length: 4, isMask: true } })
    expect(wrapper.findAll('.see-code__dot').length).toBe(2)
  })

  it('emits change and complete on input', async () => {
    const wrapper = mount(SeeCode, { props: { modelValue: '', length: 4, keyboard: 'number' } })
    const input = wrapper.find('.see-code__hidden-input')
    await input.trigger('input', { detail: { value: '1234' } })
    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual(['1234'])
    expect(wrapper.emitted('onChange')?.[0]).toEqual(['1234'])
    expect(wrapper.emitted('onComplete')?.[0]).toEqual(['1234'])
  })

  it('filters non-digits for number keyboard', async () => {
    const wrapper = mount(SeeCode, { props: { modelValue: '', length: 4, keyboard: 'number' } })
    await wrapper.find('.see-code__hidden-input').trigger('input', { detail: { value: '12ab' } })
    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual(['12'])
  })

  it('does not accept input when disabled', async () => {
    const wrapper = mount(SeeCode, { props: { modelValue: '', length: 4, isDisabled: true } })
    await wrapper.find('.see-code__hidden-input').trigger('input', { detail: { value: '1' } })
    expect(wrapper.emitted('update:modelValue')).toBeFalsy()
  })

  it('exposes focus/getValue/isDisabled', () => {
    const wrapper = mount(SeeCode, { props: { modelValue: '9', length: 4, isDisabled: true } })
    const vm = wrapper.vm as unknown as { focus: () => void; getValue: () => string; isDisabled: () => boolean }
    expect(vm.getValue()).toBe('9')
    expect(vm.isDisabled()).toBe(true)
    expect(typeof vm.focus).toBe('function')
  })

  it('applies type class', () => {
    const wrapper = mount(SeeCode, { props: { type: 'line' } })
    expect(wrapper.classes().join(' ')).toContain('line')
  })
})

// ===== Batch 25 regression: container focus / keyboard, invalid length, non-string modelValue, gap / size =====
import { defineComponent, h, provide, reactive } from 'vue'
import { formKey as b25FormKey } from '../../uni_modules/see-u-ui/utils/shared/form-keys'

describe('SeeCode regression (batch 25)', () => {
  type VM = { getValue: () => string }
  const cells = (w: ReturnType<typeof mount>) =>
    w
      .findAll('.see-code__cell')
      .map((c) => c.text())
      .join('|')
  const withForm = (state: Record<string, unknown>, props: Record<string, unknown>) => {
    const Host = defineComponent({
      setup() {
        provide(b25FormKey, { props: state } as never)
        return () => h(SeeCode, props)
      }
    })
    return mount(Host)
  }

  it('makes the container focusable with group semantics and exposes aria-disabled / aria-readonly', () => {
    const w = mount(SeeCode, { props: { modelValue: '' } })
    const root = w.find('.see-code')
    expect(root.attributes('tabindex')).toBe('0')
    expect(root.attributes('role')).toBe('group')
    expect(root.attributes('aria-disabled')).toBe('false')
    expect(root.attributes('aria-readonly')).toBe('false')
    expect(w.find('input').attributes('tabindex')).toBe('-1')
    const d = mount(SeeCode, { props: { isDisabled: true } })
    expect(d.find('.see-code').attributes('tabindex')).toBe('-1')
    expect(d.find('.see-code').attributes('aria-disabled')).toBe('true')
    const r = mount(SeeCode, { props: { isReadonly: true } })
    expect(r.find('.see-code').attributes('aria-readonly')).toBe('true')
  })

  it('inherits disabled and readonly from a parent Form for the container state', () => {
    const d = withForm(reactive({ isDisabled: true }), { modelValue: '' })
    expect(d.find('.see-code').attributes('tabindex')).toBe('-1')
    expect(d.find('.see-code').attributes('aria-disabled')).toBe('true')
    const r = withForm(reactive({ isReadonly: true }), { modelValue: '' })
    expect(r.find('.see-code').attributes('aria-readonly')).toBe('true')
  })

  it('deletes the last character with Backspace on the container', async () => {
    const w = mount(SeeCode, { props: { modelValue: '123', length: 4 } })
    await w.find('.see-code').trigger('keydown', { key: 'Backspace' })
    expect(w.emitted('update:modelValue')?.[0]).toEqual(['12'])
    expect(w.emitted('onChange')?.[0]).toEqual(['12'])
  })

  it('leaves Backspace from the inner input to native handling', async () => {
    const w = mount(SeeCode, { props: { modelValue: '123', length: 4 } })
    await w.find('input').trigger('keydown', { key: 'Backspace' })
    expect(w.emitted('update:modelValue')).toBeFalsy()
  })

  it('clears the value with Escape or Delete and ignores repeats', async () => {
    for (const key of ['Escape', 'Delete']) {
      const w = mount(SeeCode, { props: { modelValue: '123', length: 4 } })
      await w.find('.see-code').trigger('keydown', { key, repeat: true })
      expect(w.emitted('update:modelValue'), key).toBeFalsy()
      await w.find('.see-code').trigger('keydown', { key })
      expect(w.emitted('update:modelValue')?.[0], key).toEqual([''])
    }
  })

  it('ignores keyboard edits when disabled or readonly', async () => {
    for (const p of [{ isDisabled: true }, { isReadonly: true }]) {
      const w = mount(SeeCode, { props: { modelValue: '123', length: 4, ...p } })
      await w.find('.see-code').trigger('keydown', { key: 'Backspace' })
      await w.find('.see-code').trigger('keydown', { key: 'Escape' })
      expect(w.emitted('update:modelValue'), JSON.stringify(p)).toBeFalsy()
    }
  })

  it('falls back to length 4 when length is invalid and floors a fractional length', () => {
    for (const length of [NaN, Infinity, 0, -2, null]) {
      const w = mount(SeeCode, { props: { modelValue: '', length: length as never } })
      expect(w.findAll('.see-code__cell'), String(length)).toHaveLength(4)
    }
    const f = mount(SeeCode, { props: { modelValue: '', length: 5.8 } })
    expect(f.findAll('.see-code__cell')).toHaveLength(5)
  })

  it('shows a numeric modelValue and treats null or NaN as empty', () => {
    const n = mount(SeeCode, { props: { modelValue: 1234 as never, length: 4 } })
    expect(cells(n)).toBe('1|2|3|4')
    expect((n.vm as unknown as VM).getValue()).toBe('1234')
    for (const v of [null, NaN]) {
      const w = mount(SeeCode, { props: { modelValue: v as never, length: 4 } })
      expect((w.vm as unknown as VM).getValue(), String(v)).toBe('')
    }
  })

  it('truncates a value longer than length', () => {
    const w = mount(SeeCode, { props: { modelValue: '123456', length: 4 } })
    expect((w.vm as unknown as VM).getValue()).toBe('1234')
  })

  it('truncates input to a fractional length floored', async () => {
    const w = mount(SeeCode, { props: { modelValue: '', length: 3.9 } })
    await w.find('input').trigger('input', { detail: { value: '12345' } })
    expect(w.emitted('update:modelValue')?.[0]).toEqual(['123'])
    expect(w.emitted('onComplete')?.[0]).toEqual(['123'])
  })

  it('falls back to gap 10 when gap is invalid or negative', () => {
    for (const gap of [NaN, Infinity, -5]) {
      const w = mount(SeeCode, { props: { gap } })
      expect(w.find('.see-code').attributes('style'), String(gap)).toContain('gap: 10rpx')
    }
  })

  it('falls back to the default size and box type for unknown values', () => {
    const w = mount(SeeCode, { props: { size: 'huge' as never, type: 'weird' as never } })
    expect(w.find('.see-code').classes()).toContain('see-code--default')
    expect(w.find('.see-code').classes()).toContain('see-code--box')
  })
})
