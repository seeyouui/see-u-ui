import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import SeeContactList from '../../uni_modules/see-u-ui/components/see-contact-list/see-contact-list.vue'
import type { ContactListItem } from '../../uni_modules/see-u-ui/components/see-contact-list/type'

const sample: ContactListItem[] = [
  { id: 1, name: '张三', tel: '13000000000', isDefault: true },
  { id: 2, name: '李四', tel: '13100000000' }
]

describe('SeeContactList', () => {
  it('renders list, default tag and a11y list role', () => {
    const wrapper = mount(SeeContactList, {
      props: { modelValue: 1, list: sample }
    })
    expect(wrapper.find('.see-contact-list').attributes('role')).toBe('list')
    expect(wrapper.text()).toContain('张三')
    expect(wrapper.text()).toContain('默认')
    expect(wrapper.findAll('.see-contact-list__item').length).toBe(2)
  })

  it('emits update:modelValue and onSelect when switching', async () => {
    const wrapper = mount(SeeContactList, {
      props: { modelValue: 1, list: sample }
    })
    await wrapper.findAll('.see-contact-list__item')[1].trigger('tap')
    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual([2])
    expect(wrapper.emitted('onSelect')?.[0]?.[0]).toMatchObject({ id: 2 })
  })

  it('emits onEdit and onAdd', async () => {
    const wrapper = mount(SeeContactList, {
      props: { modelValue: 1, list: sample }
    })
    await wrapper.find('.see-contact-list__edit').trigger('tap')
    expect(wrapper.emitted('onEdit')?.[0]?.[0]).toMatchObject({ id: 1 })
    await wrapper.find('.see-contact-list__add').trigger('tap')
    expect(wrapper.emitted('onAdd')).toBeTruthy()
  })

  it('shows empty slot when no contacts', () => {
    const wrapper = mount(SeeContactList, {
      props: { list: [] },
      slots: { empty: '<text class="custom-empty">空空如也</text>' }
    })
    expect(wrapper.find('.custom-empty').exists()).toBe(true)
  })
})
