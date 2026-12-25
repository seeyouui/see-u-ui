import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import SeeInput from '../../uni_modules/see-u-ui/components/see-input/see-input.vue'

describe('SeeInput', () => {
  it('renders with placeholder and size class', () => {
    const wrapper = mount(SeeInput, {
      props: { placeholder: '请输入', size: 'large' }
    })
    expect(wrapper.classes().join(' ')).toContain('see-input--large')
    const input = wrapper.find('input')
    expect(input.exists()).toBe(true)
    expect(input.attributes('placeholder')).toBe('请输入')
  })

  it('shows clear action when clearable, focused and has value', async () => {
    const wrapper = mount(SeeInput, {
      props: { modelValue: 'hello', isClearable: true }
    })
    await wrapper.find('input').trigger('focus')
    expect(wrapper.find('.see-input__action').exists()).toBe(true)
  })

  it('clears value and emits onClear', async () => {
    const wrapper = mount(SeeInput, {
      props: { modelValue: 'hello', isClearable: true }
    })
    await wrapper.find('input').trigger('focus')
    await wrapper.find('.see-input__action').trigger('click')
    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual([''])
    expect(wrapper.emitted('onClear')).toBeTruthy()
    expect(wrapper.emitted('onChange')?.[0]).toEqual([''])
  })

  it('does not show clear when disabled', async () => {
    const wrapper = mount(SeeInput, {
      props: { modelValue: 'x', isClearable: true, isDisabled: true }
    })
    await wrapper.find('input').trigger('focus')
    expect(wrapper.find('.see-input__action').exists()).toBe(false)
  })

  it('shows word limit when enabled', () => {
    const wrapper = mount(SeeInput, {
      props: { modelValue: 'ab', maxlength: 10, isShowWordLimit: true }
    })
    expect(wrapper.find('.see-input__word-limit').exists()).toBe(true)
    expect(wrapper.text()).toContain('2')
    expect(wrapper.text()).toContain('10')
  })

  it('shows password toggle for password type', async () => {
    const wrapper = mount(SeeInput, {
      props: { type: 'password', isShowPassword: true, modelValue: 'secret' }
    })
    const actions = wrapper.findAll('.see-input__action')
    expect(actions.length).toBeGreaterThan(0)
    await actions[actions.length - 1].trigger('click')
    expect(wrapper.emitted('update:modelValue')).toBeFalsy()
  })

  it('applies border class by default / can disable', () => {
    const withBorder = mount(SeeInput)
    expect(withBorder.classes().join(' ')).toMatch(/border|see-input/)
    const noBorder = mount(SeeInput, { props: { isBorder: false } })
    expect(noBorder.classes().join(' ')).not.toContain('is-border')
  })

  it('renders prefix icon slot area', () => {
    const wrapper = mount(SeeInput, { props: { prefixIcon: 'search' } })
    expect(wrapper.find('.see-input__prefix').exists()).toBe(true)
  })
})

// ==================== 回归：操作按钮键盘支持与无效属性 ====================
import { nextTick as b24NextTick } from 'vue'

const pressInputKey = async (el: Element, key: string, extra: Record<string, unknown> = {}) => {
  const ev = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true, ...extra })
  el.dispatchEvent(ev)
  await b24NextTick()
  return ev
}

describe('SeeInput regressions', () => {
  it('gives the clear and password toggle buttons role, label and tabindex', async () => {
    const wrapper = mount(SeeInput, { props: { modelValue: 'hello', isClearable: true } })
    await wrapper.find('input').trigger('focus')
    const clear = wrapper.find('.see-input__clear')
    expect(clear.attributes('role')).toBe('button')
    expect(clear.attributes('tabindex')).toBe('0')
    expect(clear.attributes('aria-label')).toBeTruthy()
    const pw = mount(SeeInput, { props: { type: 'password', isShowPassword: true, modelValue: 'secret' } })
    const toggle = pw.find('.see-input__password-toggle')
    expect(toggle.attributes('role')).toBe('button')
    expect(toggle.attributes('tabindex')).toBe('0')
    expect(toggle.attributes('aria-pressed')).toBe('false')
  })

  it('clears with Enter or Space on H5, prevents default and ignores repeated keys', async () => {
    const wrapper = mount(SeeInput, { props: { modelValue: 'hello', isClearable: true } })
    await wrapper.find('input').trigger('focus')
    const ev = await pressInputKey(wrapper.find('.see-input__clear').element, ' ')
    expect(ev.defaultPrevented).toBe(true)
    expect(wrapper.emitted('update:modelValue')).toEqual([['']])
    const again = mount(SeeInput, { props: { modelValue: 'hello', isClearable: true } })
    await again.find('input').trigger('focus')
    await pressInputKey(again.find('.see-input__clear').element, 'Enter', { repeat: true })
    expect(again.emitted('update:modelValue')).toBeFalsy()
    await pressInputKey(again.find('.see-input__clear').element, 'a')
    expect(again.emitted('update:modelValue')).toBeFalsy()
    await pressInputKey(again.find('.see-input__clear').element, 'Enter')
    expect(again.emitted('update:modelValue')).toEqual([['']])
  })

  it('toggles password visibility with Enter on H5', async () => {
    const wrapper = mount(SeeInput, { props: { type: 'password', isShowPassword: true, modelValue: 'secret' } })
    expect(wrapper.find('input').attributes('password')).toBe('true')
    await pressInputKey(wrapper.find('.see-input__password-toggle').element, 'Enter')
    expect(wrapper.find('input').attributes('password')).toBe('false')
    expect(wrapper.find('.see-input__password-toggle').attributes('aria-pressed')).toBe('true')
  })

  it('keeps the clear button mounted when pressing it would blur the input', async () => {
    const wrapper = mount(SeeInput, { props: { modelValue: 'hello', isClearable: true }, attachTo: document.body })
    await wrapper.find('input').trigger('focus')
    const ev = new MouseEvent('mousedown', { bubbles: true, cancelable: true })
    wrapper.find('.see-input__clear').element.dispatchEvent(ev)
    expect(ev.defaultPrevented).toBe(true)
    wrapper.unmount()
  })

  it('normalizes an invalid or fractional maxlength', async () => {
    const inf = mount(SeeInput, { props: { modelValue: 'abcdef', maxlength: Infinity, isShowWordLimit: true } })
    expect(inf.find('input').attributes('maxlength')).toBe('-1')
    expect(inf.find('.see-input__word-limit').exists()).toBe(false)
    const nan = mount(SeeInput, { props: { modelValue: 'abcdef', maxlength: NaN } })
    expect(nan.find('input').attributes('maxlength')).toBe('-1')
    const frac = mount(SeeInput, { props: { modelValue: 'abcdef', maxlength: 2.7, isShowWordLimit: true } })
    expect(frac.find('input').attributes('maxlength')).toBe('2')
    expect(frac.find('.see-input__word-max').text()).toBe('2')
    await frac.find('input').trigger('input', { detail: { value: 'abcdef' } })
    expect(frac.emitted('update:modelValue')?.[0]).toEqual(['ab'])
  })

  it('applies maxlength to number input and when a formatter is used', async () => {
    const num = mount(SeeInput, { props: { modelValue: '', type: 'number', maxlength: 3 } })
    await num.find('input').trigger('input', { detail: { value: '12345' } })
    expect(num.emitted('update:modelValue')?.[0]).toEqual([123])
    const fmt = mount(SeeInput, { props: { modelValue: '', maxlength: 3, formatter: (v: string) => v } })
    await fmt.find('input').trigger('input', { detail: { value: 'abcdef' } })
    expect(fmt.emitted('update:modelValue')?.[0]).toEqual(['abc'])
  })

  it('treats a NaN modelValue as empty', async () => {
    const wrapper = mount(SeeInput, { props: { modelValue: NaN, isClearable: true, maxlength: 5, isShowWordLimit: true } })
    expect(wrapper.find('input').attributes('value')).toBe('')
    expect(wrapper.find('.see-input__word-num').text()).toBe('0')
    await wrapper.find('input').trigger('focus')
    expect(wrapper.find('.see-input__clear').exists()).toBe(false)
  })

  it('renders when formatter returns null or throws', async () => {
    const nul = mount(SeeInput, { props: { modelValue: 'abc', formatter: (() => null) as never } })
    expect(nul.find('input').attributes('value') ?? '').toBe('')
    const bad = mount(SeeInput, {
      props: {
        modelValue: 'abc',
        formatter: (() => {
          throw new Error('boom')
        }) as never
      }
    })
    expect(bad.find('input').attributes('value')).toBe('abc')
    await bad.setProps({ modelValue: 'abcd' })
    expect(bad.find('input').attributes('value')).toBe('abcd')
  })
})
