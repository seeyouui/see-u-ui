import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import SeeAddressCard from '../../uni_modules/see-u-ui/components/see-address-card/see-address-card.vue'

describe('SeeAddressCard', () => {
  it('renders name, phone, address, default and custom tags', () => {
    const wrapper = mount(SeeAddressCard, {
      props: { name: '张三', phone: '138****0000', address: '人民大道 1 号', isDefault: true, tag: '公司' }
    })
    expect(wrapper.find('.see-address-card__name').text()).toBe('张三')
    expect(wrapper.find('.see-address-card__phone').text()).toBe('138****0000')
    expect(wrapper.find('.see-address-card__address').text()).toBe('人民大道 1 号')
    expect(wrapper.find('.see-address-card__tag--default').text().length).toBeGreaterThan(0)
    expect(wrapper.findAll('.see-address-card__tag')).toHaveLength(2)
    expect(wrapper.find('.see-address-card__arrow').exists()).toBe(true)
    expect((wrapper.vm as any).isEmpty).toBe(false)
  })

  it('shows empty state when name and address are empty', async () => {
    const wrapper = mount(SeeAddressCard, { props: { isEditable: true } })
    expect(wrapper.find('.see-address-card__empty').text().length).toBeGreaterThan(0)
    expect(wrapper.find('.see-address-card__edit').exists()).toBe(false)
    expect((wrapper.vm as any).isEmpty).toBe(true)
    const custom = mount(SeeAddressCard, { props: { emptyText: '添加地址' } })
    expect(custom.find('.see-address-card__empty').text()).toBe('添加地址')
  })

  it('edit emits onEdit without onClick, card emits onClick', async () => {
    const wrapper = mount(SeeAddressCard, { props: { name: '张三', address: 'A', isEditable: true, isArrow: false } })
    expect(wrapper.find('.see-address-card__arrow').exists()).toBe(false)
    await wrapper.find('.see-address-card__edit').trigger('tap')
    expect(wrapper.emitted('onEdit')).toHaveLength(1)
    expect(wrapper.emitted('onClick')).toBeUndefined()
    await wrapper.trigger('tap')
    expect(wrapper.emitted('onClick')).toHaveLength(1)
  })

  it('disabled blocks click and edit, custom default text', async () => {
    const wrapper = mount(SeeAddressCard, {
      props: { name: '张三', address: 'A', isDefault: true, defaultText: '常用', isEditable: true, isDisabled: true }
    })
    expect(wrapper.find('.see-address-card__tag--default').text()).toBe('常用')
    await wrapper.trigger('tap')
    await wrapper.find('.see-address-card__edit').trigger('tap')
    expect(wrapper.emitted('onClick')).toBeUndefined()
    expect(wrapper.emitted('onEdit')).toBeUndefined()
  })
})
