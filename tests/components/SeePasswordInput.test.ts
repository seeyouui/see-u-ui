import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import SeePasswordInput from '../../uni_modules/see-u-ui/components/see-password-input/see-password-input.vue'

describe('SeePasswordInput', () => {
  it('renders with group role and wraps SeeCode', () => {
    const wrapper = mount(SeePasswordInput, {
      props: { modelValue: '' }
    })
    expect(wrapper.find('.see-password-input').attributes('role')).toBe('group')
    expect(wrapper.findComponent({ name: 'SeeCode' }).exists()).toBe(true)
  })

  it('defaults isMask and length via SeeCode props', () => {
    const wrapper = mount(SeePasswordInput, {
      props: { modelValue: '12' }
    })
    const code = wrapper.findComponent({ name: 'SeeCode' })
    expect(code.props('isMask')).toBe(true)
    expect(code.props('length')).toBe(6)
    expect(code.props('keyboard')).toBe('number')
  })

  it('forwards update:modelValue from SeeCode', async () => {
    const wrapper = mount(SeePasswordInput, {
      props: { modelValue: '' }
    })
    const code = wrapper.findComponent({ name: 'SeeCode' })
    await code.vm.$emit('update:modelValue', '123456')
    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual(['123456'])
  })

  it('allows plain text when isMask false', () => {
    const wrapper = mount(SeePasswordInput, {
      props: { modelValue: '', isMask: false }
    })
    expect(wrapper.findComponent({ name: 'SeeCode' }).props('isMask')).toBe(false)
  })
})

// ==================== 回归：聚焦、键盘与无效属性 ====================
import { nextTick as b24NextTick, defineComponent as b24DefineComponent, h as b24H, provide as b24Provide } from 'vue'
import { formKey as b24FormKey } from '../../uni_modules/see-u-ui/utils/shared/form-keys'

const pressPwKey = async (el: Element, key: string, extra: Record<string, unknown> = {}) => {
  const ev = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true, ...extra })
  el.dispatchEvent(ev)
  await b24NextTick()
  return ev
}

describe('SeePasswordInput regressions', () => {
  it('is focusable with Tab unless disabled', () => {
    const wrapper = mount(SeePasswordInput, { props: { modelValue: '' } })
    expect(wrapper.find('.see-password-input').attributes('tabindex')).toBe('0')
    const disabled = mount(SeePasswordInput, { props: { modelValue: '', isDisabled: true } })
    expect(disabled.find('.see-password-input').attributes('tabindex')).toBe('-1')
    expect(disabled.find('.see-password-input').attributes('aria-disabled')).toBe('true')
  })

  it('inherits disabled and readonly from a parent Form', () => {
    const Form = b24DefineComponent({
      props: { dis: Boolean, ro: Boolean },
      setup(props, { slots }) {
        b24Provide(b24FormKey, {
          props: {
            get isDisabled() {
              return props.dis
            },
            get isReadonly() {
              return props.ro
            }
          }
        } as never)
        return () => b24H('div', slots.default?.())
      }
    })
    const d = mount(Form, { props: { dis: true }, slots: { default: () => b24H(SeePasswordInput, { modelValue: '' }) } })
    expect(d.find('.see-password-input').attributes('tabindex')).toBe('-1')
    expect(d.find('input').attributes('disabled')).toBeDefined()
    const r = mount(Form, { props: { ro: true }, slots: { default: () => b24H(SeePasswordInput, { modelValue: '12' }) } })
    expect(r.find('.see-password-input').attributes('aria-readonly')).toBe('true')
  })

  it('deletes the last digit with Backspace and clears with Escape on H5', async () => {
    const wrapper = mount(SeePasswordInput, { props: { modelValue: '123' } })
    const root = wrapper.find('.see-password-input')
    const ev = await pressPwKey(root.element, 'Backspace')
    expect(ev.defaultPrevented).toBe(true)
    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual(['12'])
    expect(wrapper.emitted('onChange')?.[0]).toEqual(['12'])
    await pressPwKey(root.element, 'Escape')
    expect(wrapper.emitted('update:modelValue')?.[1]).toEqual([''])
  })

  it('ignores Backspace when readonly and ignores repeated Escape', async () => {
    const ro = mount(SeePasswordInput, { props: { modelValue: '123', isReadonly: true } })
    await pressPwKey(ro.find('.see-password-input').element, 'Backspace')
    expect(ro.emitted('update:modelValue')).toBeFalsy()
    const wrapper = mount(SeePasswordInput, { props: { modelValue: '123' } })
    await pressPwKey(wrapper.find('.see-password-input').element, 'Escape', { repeat: true })
    expect(wrapper.emitted('update:modelValue')).toBeFalsy()
  })

  it('falls back to length 6 for invalid length and floors a fractional length', async () => {
    for (const length of [NaN, Infinity, 0, -2, null]) {
      const w = mount(SeePasswordInput, { props: { modelValue: '', length: length as never } })
      expect(w.findAll('.see-code__cell'), String(length)).toHaveLength(6)
    }
    const f = mount(SeePasswordInput, { props: { modelValue: '', length: 4.8 } })
    expect(f.findAll('.see-code__cell')).toHaveLength(4)
    await f.find('input').trigger('input', { detail: { value: '123456' } })
    expect(f.emitted('update:modelValue')?.[0]).toEqual(['1234'])
  })

  it('shows numeric modelValue and truncates a value longer than length', () => {
    const n = mount(SeePasswordInput, { props: { modelValue: 1234 as never, isMask: false } })
    expect(n.findAll('.see-code__text').map((t) => t.text())).toEqual(['1', '2', '3', '4'])
    expect((n.vm as unknown as { getValue: () => string }).getValue()).toBe('1234')
    const long = mount(SeePasswordInput, { props: { modelValue: '12345678', length: 6 } })
    expect(long.find('input').attributes('value')).toBe('123456')
    expect((long.vm as unknown as { getValue: () => string }).getValue()).toBe('123456')
    const nul = mount(SeePasswordInput, { props: { modelValue: null as never } })
    expect(nul.find('input').attributes('value') ?? '').toBe('')
  })

  it('falls back to gap 16 when gap is invalid or negative', () => {
    for (const gap of [NaN, Infinity, -5]) {
      const w = mount(SeePasswordInput, { props: { gap } })
      expect(w.find('.see-code').attributes('style'), String(gap)).toContain('gap: 16rpx')
    }
  })
})
