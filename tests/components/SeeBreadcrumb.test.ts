import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mount } from '@vue/test-utils'
import SeeBreadcrumb from '../../uni_modules/see-u-ui/components/see-breadcrumb/see-breadcrumb.vue'

describe('SeeBreadcrumb', () => {
  beforeEach(() => {
    vi.stubGlobal('uni', {
      navigateTo: vi.fn(({ fail }) => fail && fail()),
      redirectTo: vi.fn(),
      switchTab: vi.fn(),
      setClipboardData: vi.fn()
    })
  })

  it('renders items with default separator', () => {
    const wrapper = mount(SeeBreadcrumb, {
      props: {
        items: [{ text: '首页', to: '/pages/index/index' }, { text: '组件' }, { text: 'Breadcrumb' }]
      }
    })
    expect(wrapper.text()).toContain('首页')
    expect(wrapper.text()).toContain('组件')
    expect(wrapper.text()).toContain('Breadcrumb')
    expect(wrapper.text()).toContain('/')
    expect(wrapper.attributes('role')).toBe('navigation')
  })

  it('supports custom separator', () => {
    const wrapper = mount(SeeBreadcrumb, {
      props: {
        separator: '>',
        items: [{ text: 'A' }, { text: 'B' }]
      }
    })
    expect(wrapper.text()).toContain('>')
  })

  it('collapses middle items when maxCount set', () => {
    const items = [{ text: '首页' }, { text: '1' }, { text: '2' }, { text: '3' }, { text: '4' }, { text: '当前' }]
    const wrapper = mount(SeeBreadcrumb, { props: { items, maxCount: 4 } })
    expect(wrapper.text()).toContain('…')
    expect(wrapper.text()).toContain('首页')
    expect(wrapper.text()).toContain('当前')
    expect(wrapper.text()).not.toContain('1')
  })

  it('marks last item as current page', () => {
    const wrapper = mount(SeeBreadcrumb, {
      props: { items: [{ text: 'A', to: '/a' }, { text: 'B' }] }
    })
    const current = wrapper.find('.see-breadcrumb__item--current')
    expect(current.exists()).toBe(true)
    expect(current.text()).toContain('B')
    expect(current.attributes('aria-current')).toBe('page')
  })

  it('emits onClick and navigates for linked item', async () => {
    const wrapper = mount(SeeBreadcrumb, {
      props: {
        items: [{ text: '首页', to: '/pages/index/index' }, { text: '详情' }]
      }
    })
    const link = wrapper.find('.see-breadcrumb__item--link')
    await link.trigger('tap')
    expect(wrapper.emitted('onClick')?.[0]?.[0]).toEqual({
      item: { text: '首页', to: '/pages/index/index' },
      index: 0
    })
    expect(uni.navigateTo).toHaveBeenCalled()
  })

  it('applies size class', () => {
    const wrapper = mount(SeeBreadcrumb, {
      props: { items: [{ text: 'A' }], size: 'large' }
    })
    expect(wrapper.classes()).toContain('see-breadcrumb--large')
  })

  it('does not navigate when disabled', async () => {
    const wrapper = mount(SeeBreadcrumb, {
      props: {
        items: [{ text: '首页', to: '/pages/index/index', disabled: true }, { text: '详情' }]
      }
    })
    await wrapper.find('.see-breadcrumb__item--disabled').trigger('tap')
    expect(wrapper.emitted('onClick')).toBeUndefined()
    expect(uni.navigateTo).not.toHaveBeenCalled()
  })
})
