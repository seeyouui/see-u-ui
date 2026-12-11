import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import SeeAddressList from '../../uni_modules/see-u-ui/components/see-address-list/see-address-list.vue'
import type { AddressListItem } from '../../uni_modules/see-u-ui/components/see-address-list/type'

const sample: AddressListItem[] = [
  { id: 1, name: '张三', tel: '13000000000', address: '浙江省杭州市西湖区文三路 1 号', isDefault: true },
  { id: 2, name: '李四', tel: '13100000000', address: '浙江省杭州市余杭区文一西路 2 号' }
]

const disabled: AddressListItem[] = [{ id: 3, name: '王五', tel: '13200000000', address: '北京市朝阳区望京 SOHO', isDisabled: true }]

describe('SeeAddressList', () => {
  it('renders list, default tag and a11y list role', () => {
    const wrapper = mount(SeeAddressList, {
      props: { modelValue: 1, list: sample }
    })
    expect(wrapper.find('.see-address-list').attributes('role')).toBe('list')
    expect(wrapper.text()).toContain('张三')
    expect(wrapper.text()).toContain('默认')
    expect(wrapper.findAll('.see-address-list__item').length).toBe(2)
  })

  it('emits update:modelValue and onSelect when switching', async () => {
    const wrapper = mount(SeeAddressList, {
      props: { modelValue: 1, list: sample }
    })
    await wrapper.findAll('.see-address-list__item')[1].trigger('tap')
    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual([2])
    expect(wrapper.emitted('onSelect')?.[0]?.[0]).toMatchObject({ id: 2 })
  })

  it('emits onEdit and onAdd', async () => {
    const wrapper = mount(SeeAddressList, {
      props: { modelValue: 1, list: sample }
    })
    await wrapper.find('.see-address-list__edit').trigger('tap')
    expect(wrapper.emitted('onEdit')?.[0]?.[0]).toMatchObject({ id: 1 })
    await wrapper.find('.see-address-list__add').trigger('tap')
    expect(wrapper.emitted('onAdd')).toBeTruthy()
  })

  it('shows disabled group and does not select disabled items', async () => {
    const wrapper = mount(SeeAddressList, {
      props: { modelValue: 1, list: sample, disabledList: disabled }
    })
    expect(wrapper.text()).toContain('超出配送范围')
    expect(wrapper.text()).toContain('王五')
    const before = wrapper.emitted('update:modelValue')?.length || 0
    await wrapper.findAll('.see-address-list__item--disabled')[0].trigger('tap')
    expect(wrapper.emitted('update:modelValue')?.length || 0).toBe(before)
    expect(wrapper.emitted('onClickItem')).toBeTruthy()
  })

  it('shows empty slot content when no addresses', () => {
    const wrapper = mount(SeeAddressList, {
      props: { list: [] },
      slots: { empty: '<text class="custom-empty">空空如也</text>' }
    })
    expect(wrapper.find('.custom-empty').exists()).toBe(true)
  })
})
