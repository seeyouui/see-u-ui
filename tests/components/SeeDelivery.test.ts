import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import SeeDelivery from '../../uni_modules/see-u-ui/components/see-delivery/see-delivery.vue'

const options = [
  { value: 'express', label: '快递配送', desc: '1-3 天', fee: 8 },
  { value: 'pickup', label: '到店自提', fee: 0 },
  { value: 'cold', label: '冷链', fee: 20, disabled: true }
]

describe('SeeDelivery', () => {
  it('renders title, options, fees and free label, marks selected', () => {
    const wrapper = mount(SeeDelivery, { props: { modelValue: 'express', options } })
    expect(wrapper.find('.see-delivery__title').text().length).toBeGreaterThan(0)
    expect(wrapper.findAll('.see-delivery__item')).toHaveLength(3)
    const fees = wrapper.findAll('.see-delivery__fee')
    expect(fees[0].text()).toBe('¥8.00')
    expect(fees[1].text().length).toBeGreaterThan(0)
    expect(fees[1].text()).not.toContain('¥')
    expect(wrapper.findAll('.see-delivery__item--active')).toHaveLength(1)
    expect((wrapper.vm as any).selected?.label).toBe('快递配送')
  })

  it('selects an option and emits v-model and change', async () => {
    const wrapper = mount(SeeDelivery, { props: { modelValue: 'express', options } })
    await wrapper.findAll('.see-delivery__item')[1].trigger('tap')
    expect(wrapper.emitted('update:modelValue')?.[0]?.[0]).toBe('pickup')
    expect((wrapper.emitted('onChange')?.[0] as any[])[0]).toBe('pickup')
    await wrapper.findAll('.see-delivery__item')[0].trigger('tap')
    expect(wrapper.emitted('update:modelValue')).toHaveLength(1)
  })

  it('ignores disabled options and disabled group', async () => {
    const wrapper = mount(SeeDelivery, { props: { modelValue: 'express', options } })
    await wrapper.findAll('.see-delivery__item')[2].trigger('tap')
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()
    const group = mount(SeeDelivery, { props: { modelValue: 'express', options, isDisabled: true, isTitle: false, title: 'X' } })
    expect(group.find('.see-delivery__title').exists()).toBe(false)
    await group.findAll('.see-delivery__item')[1].trigger('tap')
    expect(group.emitted('update:modelValue')).toBeUndefined()
  })
})
