import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import SeeBadge from '../../uni_modules/see-u-ui/components/see-badge/see-badge.vue'

describe('SeeBadge', () => {
  it('renders numeric value', () => {
    const wrapper = mount(SeeBadge, {
      props: { value: 5 },
      slots: { default: '<button>msg</button>' }
    })
    expect(wrapper.find('.see-badge__text').text()).toContain('5')
  })

  it('shows max+ overflow', () => {
    const wrapper = mount(SeeBadge, { props: { value: 120, max: 99 } })
    expect(wrapper.find('.see-badge__text').text()).toContain('99+')
  })

  it('hides when value is 0 and showZero is false', () => {
    const wrapper = mount(SeeBadge, { props: { value: 0, showZero: false } })
    expect(wrapper.find('.see-badge__content').exists()).toBe(false)
  })

  it('shows zero when showZero is true', () => {
    const wrapper = mount(SeeBadge, { props: { value: 0, showZero: true } })
    expect(wrapper.find('.see-badge__content').exists()).toBe(true)
    expect(wrapper.find('.see-badge__text').text()).toContain('0')
  })

  it('renders dot mode without text', () => {
    const wrapper = mount(SeeBadge, { props: { isDot: true } })
    expect(wrapper.find('.see-badge__content').classes()).toContain('is-dot')
    expect(wrapper.find('.see-badge__text').exists()).toBe(false)
  })

  it('respects show=false', () => {
    const wrapper = mount(SeeBadge, { props: { value: 3, show: false } })
    expect(wrapper.find('.see-badge__content').exists()).toBe(false)
  })

  it('emits onClick', async () => {
    const wrapper = mount(SeeBadge, { props: { value: 1 } })
    await wrapper.trigger('click')
    expect(wrapper.emitted('onClick')).toBeTruthy()
  })
})
