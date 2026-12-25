import { provide } from 'vue'
import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import SeeTextarea from '../../uni_modules/see-u-ui/components/see-textarea/see-textarea.vue'

describe('SeeTextarea', () => {
  it('renders textarea root', () => {
    const wrapper = mount(SeeTextarea, { props: { modelValue: 'hello', placeholder: '请输入' } })
    expect(wrapper.find('.see-textarea').exists()).toBe(true)
    expect(wrapper.find('.see-textarea__inner').exists()).toBe(true)
  })

  it('shows word limit', () => {
    const wrapper = mount(SeeTextarea, {
      props: { modelValue: 'ab', maxlength: 10, isShowWordLimit: true }
    })
    expect(wrapper.find('.see-textarea__word-count').text()).toContain('2/10')
  })

  it('clears value when clear clicked', async () => {
    const wrapper = mount(SeeTextarea, {
      props: { modelValue: 'text', isClearable: true }
    })
    const clear = wrapper.find('.see-textarea__clear')
    expect(clear.exists()).toBe(true)
    await clear.trigger('click')
    expect(wrapper.emitted('onClear')).toBeTruthy()
    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual([''])
  })

  it('marks over limit class', () => {
    const wrapper = mount(SeeTextarea, {
      props: { modelValue: '12345', maxlength: 3, isShowWordLimit: true }
    })
    expect(wrapper.find('.see-textarea__word-count').classes()).toContain('is-over')
  })

  it('applies disabled class', () => {
    const wrapper = mount(SeeTextarea, { props: { isDisabled: true } })
    expect(wrapper.classes().join(' ') + wrapper.html()).toMatch(/disabled|is-disabled/)
  })

  it('hides clear when empty', () => {
    const wrapper = mount(SeeTextarea, { props: { modelValue: '', isClearable: true } })
    expect(wrapper.find('.see-textarea__clear').exists()).toBe(false)
  })
})

// ===== Batch 25 regression: clear button a11y / keyboard, invalid maxlength, null / NaN modelValue =====
import { defineComponent, h, reactive } from 'vue'
import { formKey as b25FormKey } from '../../uni_modules/see-u-ui/utils/shared/form-keys'

describe('SeeTextarea regression (batch 25)', () => {
  const withForm = (state: Record<string, unknown>, props: Record<string, unknown>) => {
    const Host = defineComponent({
      setup() {
        provide(b25FormKey, { props: state } as never)
        return () => h(SeeTextarea, props)
      }
    })
    return mount(Host)
  }

  it('gives the clear button button semantics, an aria-label and tabindex 0', () => {
    const w = mount(SeeTextarea, { props: { modelValue: 'abc', isClearable: true } })
    const clear = w.find('.see-textarea__clear')
    expect(clear.attributes('role')).toBe('button')
    expect(clear.attributes('tabindex')).toBe('0')
    expect(clear.attributes('aria-label')).toBeTruthy()
  })

  it('clears with Enter or Space on the clear button', async () => {
    for (const key of ['Enter', ' ']) {
      const w = mount(SeeTextarea, { props: { modelValue: 'abc', isClearable: true } })
      await w.find('.see-textarea__clear').trigger('keydown', { key })
      expect(w.emitted('update:modelValue')?.[0], key).toEqual([''])
      expect(w.emitted('onClear'), key).toHaveLength(1)
    }
  })

  it('ignores other keys and repeated keydown on the clear button', async () => {
    const w = mount(SeeTextarea, { props: { modelValue: 'abc', isClearable: true } })
    await w.find('.see-textarea__clear').trigger('keydown', { key: 'a' })
    await w.find('.see-textarea__clear').trigger('keydown', { key: 'Enter', repeat: true })
    expect(w.emitted('onClear')).toBeFalsy()
  })

  it('prevents mousedown on the clear button from moving focus', () => {
    const w = mount(SeeTextarea, { props: { modelValue: 'abc', isClearable: true }, attachTo: document.body })
    const el = w.find('.see-textarea__clear').element
    const ev = new MouseEvent('mousedown', { bubbles: true, cancelable: true })
    el.dispatchEvent(ev)
    expect(ev.defaultPrevented).toBe(true)
    w.unmount()
  })

  it('hides the clear button when disabled or readonly, including from a parent Form', () => {
    for (const p of [{ isDisabled: true }, { isReadonly: true }]) {
      const w = mount(SeeTextarea, { props: { modelValue: 'abc', isClearable: true, ...p } })
      expect(w.find('.see-textarea__clear').exists(), JSON.stringify(p)).toBe(false)
    }
    for (const s of [{ isDisabled: true }, { isReadonly: true }]) {
      const w = withForm(reactive(s), { modelValue: 'abc', isClearable: true })
      expect(w.find('.see-textarea__clear').exists(), JSON.stringify(s)).toBe(false)
      expect(
        w
          .find('.see-textarea')
          .classes()
          .some((c) => c === 'is-disabled' || c === 'is-readonly'),
        JSON.stringify(s)
      ).toBe(true)
    }
  })

  it('does not clear through the exposed clear method when readonly', () => {
    const w = mount(SeeTextarea, { props: { modelValue: 'abc', isReadonly: true } })
    ;(w.vm as unknown as { clear: () => void }).clear()
    expect(w.emitted('update:modelValue')).toBeFalsy()
  })

  it('renders null or NaN modelValue as empty without crashing', async () => {
    for (const v of [null, NaN]) {
      const w = mount(SeeTextarea, { props: { modelValue: v as never, isShowWordLimit: true, maxlength: 5, isClearable: true } })
      expect(w.find('.see-textarea__word-count').text(), String(v)).toBe('0/5')
      expect(w.find('.see-textarea__clear').exists()).toBe(false)
      await w.setProps({ modelValue: 'ab' })
      await w.setProps({ modelValue: v as never })
      expect(w.find('.see-textarea__word-count').text()).toBe('0/5')
    }
  })

  it('shows a numeric modelValue as text with the correct length', () => {
    const w = mount(SeeTextarea, { props: { modelValue: 123 as never, isShowWordLimit: true, maxlength: 5 } })
    expect(w.find('textarea').element.value || w.find('textarea').attributes('value')).toBe('123')
    expect(w.find('.see-textarea__word-count').text()).toBe('3/5')
  })

  it('treats NaN, infinite, null or non-positive maxlength as unlimited', () => {
    for (const m of [NaN, Infinity, 0, null]) {
      const w = mount(SeeTextarea, { props: { modelValue: 'abcdef', isShowWordLimit: true, maxlength: m as never } })
      expect(w.find('textarea').attributes('maxlength'), String(m)).toBe('-1')
      expect(w.find('.see-textarea__word-count').exists(), String(m)).toBe(false)
    }
  })

  it('floors a fractional maxlength and truncates input to it', async () => {
    const w = mount(SeeTextarea, { props: { modelValue: '', isShowWordLimit: true, maxlength: 3.7 } })
    expect(w.find('textarea').attributes('maxlength')).toBe('3')
    await w.find('textarea').trigger('input', { detail: { value: 'abcdef' } })
    expect(w.emitted('update:modelValue')?.[0]).toEqual(['abc'])
    expect(w.find('.see-textarea__word-count').text()).toBe('3/3')
  })

  it('falls back to 3 rows when rows is invalid and floors a fractional rows', () => {
    for (const r of [NaN, Infinity, -2]) {
      const w = mount(SeeTextarea, { props: { rows: r } })
      expect(w.find('.see-textarea__wrapper').attributes('style'), String(r)).toContain('min-height: 72px')
    }
    const f = mount(SeeTextarea, { props: { rows: 2.5 } })
    expect(f.find('.see-textarea__wrapper').attributes('style')).toContain('min-height: 48px')
  })
})
