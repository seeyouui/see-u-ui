import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import SeeContactCard from '../../uni_modules/see-u-ui/components/see-contact-card/see-contact-card.vue'

describe('SeeContactCard', () => {
  it('renders add state with a11y role', () => {
    const wrapper = mount(SeeContactCard, {
      props: { type: 'add', addText: '添加联系人' }
    })
    expect(wrapper.find('.see-contact-card').attributes('role')).toBe('button')
    expect(wrapper.text()).toContain('添加联系人')
    expect(wrapper.find('.see-contact-card__add-text').exists()).toBe(true)
  })

  it('renders edit state with name and tel', () => {
    const wrapper = mount(SeeContactCard, {
      props: { type: 'edit', name: '张三', tel: '13000000000' }
    })
    expect(wrapper.text()).toContain('张三')
    expect(wrapper.text()).toContain('13000000000')
    expect(wrapper.attributes('aria-label')).toContain('张三')
  })

  it('emits onClick when editable', async () => {
    const wrapper = mount(SeeContactCard, {
      props: { type: 'add', editable: true }
    })
    await wrapper.trigger('tap')
    expect(wrapper.emitted('onClick')).toBeTruthy()
  })

  it('does not emit onClick when not editable', async () => {
    const wrapper = mount(SeeContactCard, {
      props: { type: 'edit', name: '李四', tel: '131', editable: false }
    })
    expect(wrapper.find('.see-contact-card__arrow').exists()).toBe(false)
    await wrapper.trigger('tap')
    expect(wrapper.emitted('onClick')).toBeFalsy()
  })

  it('supports icon slot', () => {
    const wrapper = mount(SeeContactCard, {
      props: { type: 'add' },
      slots: { icon: '<text class="custom-icon">ICON</text>' }
    })
    expect(wrapper.find('.custom-icon').exists()).toBe(true)
  })
})
