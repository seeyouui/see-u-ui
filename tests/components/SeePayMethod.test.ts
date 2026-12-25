import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import SeePayMethod from '../../uni_modules/see-u-ui/components/see-pay-method/see-pay-method.vue'

const options = [
  { value: 'wechat', label: '微信支付', icon: '微', tag: '推荐' },
  { value: 'balance', label: '余额支付', desc: '可用余额 ¥128.00' },
  { value: 'card', label: '银行卡', disabled: true }
]

describe('SeePayMethod', () => {
  it('renders title, options, tag, desc and marks selected', () => {
    const wrapper = mount(SeePayMethod, { props: { modelValue: 'wechat', options } })
    expect(wrapper.find('.see-pay-method__title').text().length).toBeGreaterThan(0)
    expect(wrapper.findAll('.see-pay-method__item')).toHaveLength(3)
    expect(wrapper.find('.see-pay-method__tag').text()).toBe('推荐')
    expect(wrapper.find('.see-pay-method__desc').text()).toContain('128.00')
    expect(wrapper.findAll('.see-pay-method__item--active')).toHaveLength(1)
    expect(wrapper.findAll('.see-pay-method__icon-text')[1].text()).toBe('余')
    expect((wrapper.vm as any).selected?.label).toBe('微信支付')
  })

  it('selects an option and emits v-model and change, ignores reselect', async () => {
    const wrapper = mount(SeePayMethod, { props: { modelValue: 'wechat', options } })
    await wrapper.findAll('.see-pay-method__item')[1].trigger('tap')
    expect(wrapper.emitted('update:modelValue')?.[0]?.[0]).toBe('balance')
    expect((wrapper.emitted('onChange')?.[0] as any[])[1]).toEqual(options[1])
    await wrapper.findAll('.see-pay-method__item')[0].trigger('tap')
    expect(wrapper.emitted('update:modelValue')).toHaveLength(1)
  })

  it('ignores disabled options and disabled group, hides title', async () => {
    const wrapper = mount(SeePayMethod, { props: { modelValue: 'wechat', options } })
    await wrapper.findAll('.see-pay-method__item')[2].trigger('tap')
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()
    const group = mount(SeePayMethod, { props: { modelValue: 'wechat', options, isDisabled: true, isTitle: false } })
    expect(group.find('.see-pay-method__title').exists()).toBe(false)
    expect(group.find('.see-pay-method--disabled').exists()).toBe(true)
    await group.findAll('.see-pay-method__item')[1].trigger('tap')
    expect(group.emitted('update:modelValue')).toBeUndefined()
  })
})
