import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mount } from '@vue/test-utils'
import SeeAnchor from '../../uni_modules/see-u-ui/components/see-anchor/see-anchor.vue'

describe('SeeAnchor', () => {
  beforeEach(() => {
    vi.stubGlobal('uni', {
      pageScrollTo: vi.fn()
    })
  })

  it('renders items and navigation role', () => {
    const wrapper = mount(SeeAnchor, {
      props: {
        items: [
          { href: '#intro', title: '简介' },
          { href: 'api', title: 'API' }
        ]
      }
    })
    expect(wrapper.attributes('role')).toBe('navigation')
    expect(wrapper.text()).toContain('简介')
    expect(wrapper.text()).toContain('API')
  })

  it('normalizes href and marks first active by default', async () => {
    const wrapper = mount(SeeAnchor, {
      props: {
        items: [
          { href: '#a', title: 'A' },
          { href: '#b', title: 'B' }
        ]
      }
    })
    await wrapper.vm.$nextTick()
    expect(wrapper.find('.see-anchor__item--active').text()).toContain('A')
  })

  it('emits onClick and calls pageScrollTo', async () => {
    const wrapper = mount(SeeAnchor, {
      props: {
        items: [
          { href: '#a', title: 'A' },
          { href: '#b', title: 'B' }
        ]
      }
    })
    const items = wrapper.findAll('.see-anchor__item')
    await items[1].trigger('tap')
    expect(wrapper.emitted('onClick')?.[0]?.[0]).toEqual({ href: 'b', title: 'B' })
    expect(uni.pageScrollTo).toHaveBeenCalled()
  })

  it('supports controlled modelValue', async () => {
    const wrapper = mount(SeeAnchor, {
      props: {
        items: [
          { href: 'a', title: 'A' },
          { href: 'b', title: 'B' }
        ],
        modelValue: 'b'
      }
    })
    expect(wrapper.find('.see-anchor__item--active').text()).toContain('B')
  })

  it('supports horizontal direction without ink', () => {
    const wrapper = mount(SeeAnchor, {
      props: {
        direction: 'horizontal',
        isShowInk: false,
        items: [{ href: 'a', title: 'A' }]
      }
    })
    expect(wrapper.classes()).toContain('see-anchor--horizontal')
    expect(wrapper.find('.see-anchor__ink').exists()).toBe(false)
  })

  it('exposes scrollTo', () => {
    const wrapper = mount(SeeAnchor, {
      props: { items: [{ href: 'a', title: 'A' }] }
    })
    const vm = wrapper.vm as unknown as { scrollTo: (h: string) => void }
    expect(typeof vm.scrollTo).toBe('function')
    vm.scrollTo('a')
    expect(uni.pageScrollTo).toHaveBeenCalled()
  })

  it('anchor items are focusable links', () => {
    const wrapper = mount(SeeAnchor, {
      props: { items: [{ href: 'a', title: 'A' }] }
    })
    const item = wrapper.find('.see-anchor__item')
    expect(item.attributes('tabindex')).toBe('0')
    expect(item.attributes('role')).toBe('link')
  })

  it('Enter and Space activate an anchor item', async () => {
    const wrapper = mount(SeeAnchor, {
      props: {
        items: [
          { href: 'a', title: 'A' },
          { href: 'b', title: 'B' }
        ]
      }
    })
    const items = wrapper.findAll('.see-anchor__item')
    await items[1].trigger('keydown', { key: 'Enter' })
    expect(wrapper.emitted('onClick')?.[0]?.[0]).toEqual({ href: 'b', title: 'B' })
    await items[0].trigger('keydown', { key: ' ' })
    expect(wrapper.emitted('onClick')?.[1]?.[0]).toEqual({ href: 'a', title: 'A' })
    await items[1].trigger('keydown', { key: 'Tab' })
    expect(wrapper.emitted('onClick')?.length).toBe(2)
  })
})
