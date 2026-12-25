import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mount } from '@vue/test-utils'
import { defineComponent, h } from 'vue'
import SeeDropdown from '../../uni_modules/see-u-ui/components/see-dropdown/see-dropdown.vue'
import SeeDropdownItem from '../../uni_modules/see-u-ui/components/see-dropdown-item/see-dropdown-item.vue'

// 创建一个包装组件
const TestWrapper = defineComponent({
  props: {
    dropdownProps: { type: Object, default: () => ({}) },
    itemConfigs: {
      type: Array,
      default: () => [
        { name: 'sort', title: '排序' },
        { name: 'filter', title: '筛选' }
      ]
    }
  },
  setup(props, { expose }) {
    const dropdownRef = ref()

    expose({
      open: (name: string) => dropdownRef.value?.open(name),
      close: (name: string) => dropdownRef.value?.close(name),
      closeAll: () => dropdownRef.value?.closeAll()
    })

    return () =>
      h(
        SeeDropdown,
        { ref: dropdownRef, ...props.dropdownProps },
        {
          menu: () =>
            props.itemConfigs.map((cfg: any) =>
              h(SeeDropdownItem, {
                name: cfg.name,
                title: cfg.title,
                isDisabled: cfg.isDisabled,
                menuType: cfg.menuType
              })
            ),
          panels: () => props.itemConfigs.map((cfg: any) => h('view', { class: `panel-${cfg.name}`, key: cfg.name }, `${cfg.title}面板内容`))
        }
      )
  }
})

import { ref } from 'vue'

// 面板容器使用 v-show（关闭后保留面板内部状态），通过内联 display 判断可见性
const isPanelsVisible = (wrapper: { find: (selector: string) => any }) => {
  const panels = wrapper.find('.see-dropdown__panels')
  return panels.exists() && !(panels.attributes('style') || '').includes('display: none')
}

describe('SeeDropdown', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('基础渲染', () => {
    const wrapper = mount(TestWrapper)
    expect(wrapper.find('.see-dropdown').exists()).toBe(true)
  })

  it('渲染菜单项', () => {
    const wrapper = mount(TestWrapper)
    expect(wrapper.text()).toContain('排序')
    expect(wrapper.text()).toContain('筛选')
  })

  it('正确数量的菜单项', () => {
    const wrapper = mount(TestWrapper)
    expect(wrapper.findAll('.see-dropdown-item').length).toBe(2)
  })

  it('点击菜单项展开面板', async () => {
    const wrapper = mount(TestWrapper)
    await wrapper.findAll('.see-dropdown-item')[0].trigger('tap')
    await wrapper.vm.$nextTick()
    expect(isPanelsVisible(wrapper)).toBe(true)
  })

  it('再次点击菜单项关闭面板', async () => {
    const wrapper = mount(TestWrapper)
    // 点击展开
    await wrapper.findAll('.see-dropdown-item')[0].trigger('tap')
    await wrapper.vm.$nextTick()
    expect(isPanelsVisible(wrapper)).toBe(true)
    // 再次点击关闭
    await wrapper.findAll('.see-dropdown-item')[0].trigger('tap')
    await wrapper.vm.$nextTick()
    expect(isPanelsVisible(wrapper)).toBe(false)
  })

  it('点击不同菜单项切换面板', async () => {
    const wrapper = mount(TestWrapper)
    // 点击第一个
    await wrapper.findAll('.see-dropdown-item')[0].trigger('tap')
    await wrapper.vm.$nextTick()
    expect(wrapper.find('.panel-sort').text()).toContain('排序')
    // 点击第二个
    await wrapper.findAll('.see-dropdown-item')[1].trigger('tap')
    await wrapper.vm.$nextTick()
    expect(wrapper.find('.panel-filter').text()).toContain('筛选')
  })

  it('展开时菜单项有 active 样式', async () => {
    const wrapper = mount(TestWrapper)
    await wrapper.findAll('.see-dropdown-item')[0].trigger('tap')
    await wrapper.vm.$nextTick()
    expect(wrapper.findAll('.see-dropdown-item')[0].classes()).toContain('see-dropdown-item--active')
  })

  it('遮罩层显示', async () => {
    const wrapper = mount(TestWrapper, {
      props: { dropdownProps: { isOverlay: true } }
    })
    await wrapper.findAll('.see-dropdown-item')[0].trigger('tap')
    await wrapper.vm.$nextTick()
    expect(wrapper.find('.see-dropdown__overlay').exists()).toBe(true)
  })

  it('点击遮罩层关闭面板', async () => {
    const wrapper = mount(TestWrapper, {
      props: { dropdownProps: { isOverlay: true, closeOnClickOverlay: true } }
    })
    await wrapper.findAll('.see-dropdown-item')[0].trigger('tap')
    await wrapper.vm.$nextTick()
    expect(isPanelsVisible(wrapper)).toBe(true)
    await wrapper.find('.see-dropdown__overlay').trigger('tap')
    await wrapper.vm.$nextTick()
    expect(isPanelsVisible(wrapper)).toBe(false)
  })

  it('禁用的菜单项不响应点击', async () => {
    const wrapper = mount(TestWrapper, {
      props: {
        itemConfigs: [
          { name: 'sort', title: '排序' },
          { name: 'disabled', title: '禁用', isDisabled: true }
        ]
      }
    })
    await wrapper.findAll('.see-dropdown-item')[1].trigger('tap')
    await wrapper.vm.$nextTick()
    expect(isPanelsVisible(wrapper)).toBe(false)
  })

  it('禁用项有 disabled 样式', () => {
    const wrapper = mount(TestWrapper, {
      props: {
        itemConfigs: [
          { name: 'sort', title: '排序' },
          { name: 'disabled', title: '禁用', isDisabled: true }
        ]
      }
    })
    expect(wrapper.findAll('.see-dropdown-item')[1].classes()).toContain('see-dropdown-item--disabled')
  })

  it('菜单项箭头方向随展开状态变化', async () => {
    const wrapper = mount(TestWrapper)
    // 初始状态箭头向下
    expect(wrapper.find('.see-dropdown-item__arrow--up').exists()).toBe(false)
    // 展开后箭头向上
    await wrapper.findAll('.see-dropdown-item')[0].trigger('tap')
    await wrapper.vm.$nextTick()
    expect(wrapper.find('.see-dropdown-item__arrow--up').exists()).toBe(true)
  })

  it('expose.open 可打开指定面板', async () => {
    const wrapper = mount(TestWrapper)
    ;(wrapper.vm as any).open('sort')
    await wrapper.vm.$nextTick()
    expect(isPanelsVisible(wrapper)).toBe(true)
  })

  it('expose.close 可关闭指定面板', async () => {
    const wrapper = mount(TestWrapper)
    ;(wrapper.vm as any).open('sort')
    await wrapper.vm.$nextTick()
    expect(isPanelsVisible(wrapper)).toBe(true)
    ;(wrapper.vm as any).close('sort')
    await wrapper.vm.$nextTick()
    expect(isPanelsVisible(wrapper)).toBe(false)
  })

  it('expose.closeAll 可关闭所有面板', async () => {
    const wrapper = mount(TestWrapper)
    ;(wrapper.vm as any).open('sort')
    await wrapper.vm.$nextTick()
    expect(isPanelsVisible(wrapper)).toBe(true)
    ;(wrapper.vm as any).closeAll()
    await wrapper.vm.$nextTick()
    expect(isPanelsVisible(wrapper)).toBe(false)
  })

  it('单个菜单项场景', () => {
    const wrapper = mount(TestWrapper, {
      props: {
        itemConfigs: [{ name: 'only', title: '唯一选项' }]
      }
    })
    expect(wrapper.findAll('.see-dropdown-item').length).toBe(1)
    expect(wrapper.text()).toContain('唯一选项')
  })

  it('isOverlay=false 时不显示遮罩', async () => {
    const wrapper = mount(TestWrapper, {
      props: { dropdownProps: { isOverlay: false } }
    })
    await wrapper.findAll('.see-dropdown-item')[0].trigger('tap')
    await wrapper.vm.$nextTick()
    expect(wrapper.find('.see-dropdown__overlay').exists()).toBe(false)
  })

  it('展开面板时显示选项标题', async () => {
    const wrapper = mount(TestWrapper)
    await wrapper.findAll('.see-dropdown-item')[0].trigger('tap')
    await wrapper.vm.$nextTick()
    // 面板内容应该可见
    expect(isPanelsVisible(wrapper)).toBe(true)
  })
})

describe('SeeDropdown open state, Escape and a11y', () => {
  const pressEscape = () => document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }))
  const zOf = (w: ReturnType<typeof mount>, sel: string) => Number(/z-index:\s*(\d+)/.exec(w.find(sel).attributes('style') || '')?.[1])

  it('expose.open keeps an already open panel open', async () => {
    const wrapper = mount(TestWrapper)
    ;(wrapper.vm as any).open('sort')
    await wrapper.vm.$nextTick()
    ;(wrapper.vm as any).open('sort')
    await wrapper.vm.$nextTick()
    expect(isPanelsVisible(wrapper)).toBe(true)
    const dd = wrapper.findComponent(SeeDropdown)
    expect(dd.emitted('onOpen')).toHaveLength(1)
    expect(dd.emitted('onClose')).toBeUndefined()
  })

  it('expose.open switches from another open panel', async () => {
    const wrapper = mount(TestWrapper)
    ;(wrapper.vm as any).open('sort')
    await wrapper.vm.$nextTick()
    ;(wrapper.vm as any).open('filter')
    await wrapper.vm.$nextTick()
    const dd = wrapper.findComponent(SeeDropdown)
    expect(dd.emitted('onClose')?.[0]?.[0]).toBe('sort')
    expect(dd.emitted('onOpen')?.at(-1)?.[0]).toBe('filter')
    expect(wrapper.findAll('.see-dropdown-item')[1].classes()).toContain('see-dropdown-item--active')
  })

  it('expose.open does not open a disabled item', async () => {
    const wrapper = mount(TestWrapper, {
      props: {
        itemConfigs: [
          { name: 'sort', title: '排序' },
          { name: 'disabled', title: '禁用', isDisabled: true }
        ]
      }
    })
    ;(wrapper.vm as any).open('disabled')
    await wrapper.vm.$nextTick()
    expect(isPanelsVisible(wrapper)).toBe(false)
    expect(wrapper.findComponent(SeeDropdown).emitted('onOpen')).toBeUndefined()
  })

  it('keeps the menu bar above the overlay so another item can be clicked', async () => {
    const wrapper = mount(TestWrapper)
    await wrapper.findAll('.see-dropdown-item')[0].trigger('tap')
    await wrapper.vm.$nextTick()
    expect(zOf(wrapper, '.see-dropdown__menu')).toBeGreaterThan(zOf(wrapper, '.see-dropdown__overlay'))
    expect(zOf(wrapper, '.see-dropdown__panels')).toBeGreaterThan(zOf(wrapper, '.see-dropdown__overlay'))
  })

  it('closes the open panel on Escape and removes the listener on unmount', async () => {
    const wrapper = mount(TestWrapper)
    await wrapper.findAll('.see-dropdown-item')[0].trigger('tap')
    await wrapper.vm.$nextTick()
    pressEscape()
    await wrapper.vm.$nextTick()
    expect(isPanelsVisible(wrapper)).toBe(false)
    expect(wrapper.findComponent(SeeDropdown).emitted('onClose')?.[0]?.[0]).toBe('sort')

    await wrapper.findAll('.see-dropdown-item')[0].trigger('tap')
    await wrapper.vm.$nextTick()
    const dd = wrapper.findComponent(SeeDropdown)
    wrapper.unmount()
    // 卸载时展开中的菜单项被移除，会触发一次 onClose；之后的 Escape 不应再触发
    const closedAfterUnmount = dd.emitted('onClose')?.length ?? 0
    pressEscape()
    expect(dd.emitted('onClose')?.length ?? 0).toBe(closedAfterUnmount)
  })

  it('Escape does nothing when no panel is open', async () => {
    const wrapper = mount(TestWrapper)
    pressEscape()
    await wrapper.vm.$nextTick()
    expect(wrapper.findComponent(SeeDropdown).emitted('onClose')).toBeUndefined()
  })

  it('menu items expose button role, expanded state and tab order', async () => {
    const wrapper = mount(TestWrapper, {
      props: {
        itemConfigs: [
          { name: 'sort', title: '排序' },
          { name: 'disabled', title: '禁用', isDisabled: true }
        ]
      }
    })
    const items = wrapper.findAll('.see-dropdown-item')
    expect(items[0].attributes('role')).toBe('button')
    expect(items[0].attributes('aria-expanded')).toBe('false')
    expect(items[0].attributes('tabindex')).toBe('0')
    expect(items[1].attributes('aria-disabled')).toBe('true')
    expect(items[1].attributes('tabindex')).toBe('-1')
    await items[0].trigger('tap')
    await wrapper.vm.$nextTick()
    expect(items[0].attributes('aria-expanded')).toBe('true')
  })

  it('toggles a menu item with Enter and Space', async () => {
    const wrapper = mount(TestWrapper)
    const item = wrapper.findAll('.see-dropdown-item')[0]
    await item.trigger('keydown', { key: 'Enter' })
    await wrapper.vm.$nextTick()
    expect(isPanelsVisible(wrapper)).toBe(true)
    await item.trigger('keydown', { key: ' ' })
    await wrapper.vm.$nextTick()
    expect(isPanelsVisible(wrapper)).toBe(false)
    await item.trigger('keydown', { key: 'a' })
    await wrapper.vm.$nextTick()
    expect(isPanelsVisible(wrapper)).toBe(false)
  })

  it('disabled menu item ignores keyboard activation', async () => {
    const wrapper = mount(TestWrapper, {
      props: { itemConfigs: [{ name: 'disabled', title: '禁用', isDisabled: true }] }
    })
    await wrapper.find('.see-dropdown-item').trigger('keydown', { key: 'Enter' })
    await wrapper.vm.$nextTick()
    expect(isPanelsVisible(wrapper)).toBe(false)
  })
})

describe('SeeDropdown dynamic items', () => {
  const Dynamic = defineComponent({
    props: {
      showSort: { type: Boolean, default: true },
      sortDisabled: { type: Boolean, default: false }
    },
    setup(props) {
      return () =>
        h(SeeDropdown, null, {
          menu: () => [
            props.showSort ? h(SeeDropdownItem, { name: 'sort', title: '排序', isDisabled: props.sortDisabled }) : null,
            h(SeeDropdownItem, { name: 'filter', title: '筛选' })
          ],
          panels: () => [h('view', { class: 'panel-sort' }, 'sort'), h('view', { class: 'panel-filter' }, 'filter')]
        })
    }
  })

  it('closes the panel and overlay when the open item is removed', async () => {
    const wrapper = mount(Dynamic)
    await wrapper.findAll('.see-dropdown-item')[0].trigger('tap')
    await wrapper.vm.$nextTick()
    expect(isPanelsVisible(wrapper)).toBe(true)
    await wrapper.setProps({ showSort: false })
    await wrapper.vm.$nextTick()
    expect(isPanelsVisible(wrapper)).toBe(false)
    expect(wrapper.find('.see-dropdown__overlay').exists()).toBe(false)
    expect(wrapper.findComponent(SeeDropdown).emitted('onClose')?.[0]?.[0]).toBe('sort')
  })

  it('keeps another open panel when a closed item is removed', async () => {
    const wrapper = mount(Dynamic)
    await wrapper.findAll('.see-dropdown-item')[1].trigger('tap')
    await wrapper.vm.$nextTick()
    await wrapper.setProps({ showSort: false })
    await wrapper.vm.$nextTick()
    expect(isPanelsVisible(wrapper)).toBe(true)
  })

  it('closes the panel when the open item becomes disabled', async () => {
    const wrapper = mount(Dynamic)
    await wrapper.findAll('.see-dropdown-item')[0].trigger('tap')
    await wrapper.vm.$nextTick()
    expect(isPanelsVisible(wrapper)).toBe(true)
    await wrapper.setProps({ sortDisabled: true })
    await wrapper.vm.$nextTick()
    expect(isPanelsVisible(wrapper)).toBe(false)
    ;(wrapper.findComponent(SeeDropdown).vm as any).open('sort')
    await wrapper.vm.$nextTick()
    expect(isPanelsVisible(wrapper)).toBe(false)
  })
})
