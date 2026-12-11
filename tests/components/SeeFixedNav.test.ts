import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import SeeFixedNav from '../../uni_modules/see-u-ui/components/see-fixed-nav/see-fixed-nav.vue'

const list = [
  { id: 1, text: 'Home', icon: '🏠' },
  { id: 2, text: 'Cart', icon: '🛒' },
  { id: 3, text: 'Off', icon: '⛔', isDisabled: true }
]

describe('SeeFixedNav', () => {
  it('renders collapsed button text by default', () => {
    const wrapper = mount(SeeFixedNav, { props: { list } })
    const nav = wrapper.find('.see-fixed-nav')
    expect(wrapper.text()).toContain('快速导航')
    expect(nav.classes()).toContain('see-fixed-nav--closed')
    expect(nav.attributes('role')).toBe('navigation')
    expect(nav.attributes('aria-expanded')).toBe('false')
  })

  it('shows list items when open', () => {
    const wrapper = mount(SeeFixedNav, { props: { list, show: true } })
    const nav = wrapper.find('.see-fixed-nav')
    expect(wrapper.text()).toContain('收起导航')
    expect(wrapper.text()).toContain('Home')
    expect(wrapper.text()).toContain('Cart')
    expect(wrapper.find('.see-fixed-nav__overlay').exists()).toBe(true)
    expect(nav.attributes('aria-expanded')).toBe('true')
  })

  it('supports left position class', () => {
    const wrapper = mount(SeeFixedNav, { props: { list, position: 'left' } })
    expect(wrapper.find('.see-fixed-nav').classes()).toContain('see-fixed-nav--left')
  })

  it('toggles via button and emits update:show / onChange', async () => {
    const wrapper = mount(SeeFixedNav, { props: { list, show: false } })
    await wrapper.find('.see-fixed-nav__btn').trigger('tap')
    expect(wrapper.emitted('update:show')?.[0]?.[0]).toBe(true)
    expect(wrapper.emitted('onChange')?.[0]?.[0]).toBe(true)
  })

  it('emits onSelect and auto-closes', async () => {
    const wrapper = mount(SeeFixedNav, { props: { list, show: true } })
    const items = wrapper.findAll('.see-fixed-nav__item')
    await items[0].trigger('tap')
    expect(wrapper.emitted('onSelect')?.[0]?.[0]).toEqual({ item: list[0], index: 0 })
    expect(wrapper.emitted('update:show')?.at(-1)?.[0]).toBe(false)
  })

  it('ignores disabled item select', async () => {
    const wrapper = mount(SeeFixedNav, { props: { list, show: true } })
    const items = wrapper.findAll('.see-fixed-nav__item')
    await items[2].trigger('tap')
    expect(wrapper.emitted('onSelect')).toBeUndefined()
  })

  it('closes on overlay click when enabled', async () => {
    const wrapper = mount(SeeFixedNav, { props: { list, show: true } })
    await wrapper.find('.see-fixed-nav__overlay').trigger('tap')
    expect(wrapper.emitted('onClickOverlay')).toBeTruthy()
    expect(wrapper.emitted('update:show')?.at(-1)?.[0]).toBe(false)
  })

  it('hides overlay when isOverlay is false', () => {
    const wrapper = mount(SeeFixedNav, { props: { list, show: true, isOverlay: false } })
    expect(wrapper.find('.see-fixed-nav__overlay').exists()).toBe(false)
  })
})
