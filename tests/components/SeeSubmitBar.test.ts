import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import SeeSubmitBar from '../../uni_modules/see-u-ui/components/see-submit-bar/see-submit-bar.vue'

const mountBar = (props: Record<string, unknown> = {}, slots: Record<string, string> = {}) =>
  mount(SeeSubmitBar, {
    props: props as never,
    slots,
    global: {
      stubs: {
        SeeButton: {
          name: 'SeeButton',
          props: ['title', 'type', 'isDisabled', 'loading'],
          emits: ['click'],
          template: '<button class="stub-btn" :disabled="isDisabled || loading" @click="$emit(\'click\')">{{ title }}</button>'
        }
      }
    }
  })

describe('SeeSubmitBar', () => {
  it('renders price parts and a11y region', () => {
    const wrapper = mountBar({ price: 30.5, decimalLength: 2 })
    const root = wrapper.find('.see-submit-bar')
    expect(root.attributes('role')).toBe('region')
    expect(wrapper.text()).toContain('合计')
    expect(wrapper.text()).toContain('¥')
    expect(wrapper.text()).toContain('30')
    expect(wrapper.text()).toContain('.50')
  })

  it('shows tip and emits onSubmit', async () => {
    const wrapper = mountBar({ tip: '不在配送范围', buttonText: '结算' })
    expect(wrapper.find('.see-submit-bar__tip').text()).toContain('不在配送范围')
    await wrapper.find('.stub-btn').trigger('click')
    expect(wrapper.emitted('onSubmit')).toBeTruthy()
  })

  it('does not submit when disabled or loading', async () => {
    const disabled = mountBar({ isDisabled: true })
    await disabled.find('.stub-btn').trigger('click')
    expect(disabled.emitted('onSubmit')).toBeFalsy()

    const loading = mountBar({ isLoading: true })
    await loading.find('.stub-btn').trigger('click')
    expect(loading.emitted('onSubmit')).toBeFalsy()
  })

  it('supports default and button slots', () => {
    const wrapper = mountBar(
      {},
      {
        default: '<text class="custom-left">自定义左侧</text>',
        button: '<text class="custom-btn">自定义按钮</text>'
      }
    )
    expect(wrapper.find('.custom-left').exists()).toBe(true)
    expect(wrapper.find('.custom-btn').exists()).toBe(true)
  })
})

describe('SeeSubmitBar regressions', () => {
  it('shows 0.00 for a negative, NaN, infinite or non-numeric price', () => {
    for (const price of [-3, NaN, Infinity, -Infinity, 'abc', null]) {
      const w = mountBar({ price })
      expect(w.find('.see-submit-bar__price').text(), String(price)).toBe('0')
      expect(w.find('.see-submit-bar__decimal').text(), String(price)).toBe('.00')
    }
    const s = mountBar({ price: '12.5' })
    expect(s.find('.see-submit-bar__price').text()).toBe('12')
    expect(s.find('.see-submit-bar__decimal').text()).toBe('.50')
  })

  it('falls back to 2 decimals for an invalid decimalLength and never throws for out-of-range values', () => {
    for (const decimalLength of [NaN, Infinity, 'abc', null]) {
      const w = mountBar({ price: 3, decimalLength })
      expect(w.find('.see-submit-bar__decimal').exists(), String(decimalLength)).toBe(true)
      expect(w.find('.see-submit-bar__decimal').text(), String(decimalLength)).toBe('.00')
    }
    for (const decimalLength of [200, -Infinity]) {
      expect(() => mountBar({ price: 3, decimalLength }), String(decimalLength)).not.toThrow()
    }
    const big = mountBar({ price: 3, decimalLength: 200 })
    expect(big.find('.see-submit-bar__decimal').text()).toHaveLength(101)
    const f = mountBar({ price: 3.14159, decimalLength: 2.9 })
    expect(f.find('.see-submit-bar__decimal').text()).toBe('.14')
    const neg = mountBar({ price: 3.5, decimalLength: -1 })
    expect(neg.find('.see-submit-bar__decimal').exists()).toBe(false)
    expect(neg.find('.see-submit-bar__price').text()).toBe('4')
  })

  it('falls back to the default label, currency and button text when they are null', () => {
    const w = mountBar({ label: null, currency: null, buttonText: null })
    expect(w.find('.see-submit-bar__label').text()).toBe('合计：')
    expect(w.find('.see-submit-bar__currency').text()).toBe('¥')
    expect(w.find('.stub-btn').text()).toBe('提交订单')
    const e = mountBar({ label: '', currency: '' })
    expect(e.find('.see-submit-bar__label').text()).toBe('')
    expect(e.find('.see-submit-bar__currency').text()).toBe('')
  })

  it('exposes disabled state on the submit button and ignores clicks when disabled or loading', async () => {
    const d = mountBar({ isDisabled: true })
    expect(d.find('.stub-btn').attributes('disabled')).toBeDefined()
    await d.find('.stub-btn').trigger('click')
    expect(d.emitted('onSubmit')).toBeUndefined()
    const l = mountBar({ isLoading: true })
    await l.find('.stub-btn').trigger('click')
    expect(l.emitted('onSubmit')).toBeUndefined()
  })
})
