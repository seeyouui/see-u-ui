/**
 * SeeDropdown 微信小程序（MP-WEIXIN）专项测试
 * 验证小程序端菜单展开/切换、遮罩关闭、open 幂等、菜单项移除/禁用时关闭，以及键盘处理仅在 H5 生效
 */
import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import { defineComponent, h, ref } from 'vue'
import SeeDropdown from '../../uni_modules/see-u-ui/components/see-dropdown/see-dropdown.vue'
import SeeDropdownItem from '../../uni_modules/see-u-ui/components/see-dropdown-item/see-dropdown-item.vue'

const showSort = ref(true)
const sortDisabled = ref(false)

const Host = defineComponent({
  setup(_, { expose }) {
    const dd = ref()
    expose({
      open: (n: string) => dd.value?.open(n),
      closeAll: () => dd.value?.closeAll()
    })
    return () =>
      h(
        SeeDropdown,
        { ref: dd },
        {
          menu: () => [
            showSort.value ? h(SeeDropdownItem, { name: 'sort', title: '排序', isDisabled: sortDisabled.value }) : null,
            h(SeeDropdownItem, { name: 'filter', title: '筛选' })
          ],
          panels: () => [h('view', { class: 'p-sort' }, 'sort'), h('view', { class: 'p-filter' }, 'filter')]
        }
      )
  }
})

const visible = (w: ReturnType<typeof mount>) => !(w.find('.see-dropdown__panels').attributes('style') || '').includes('display: none')
const zOf = (w: ReturnType<typeof mount>, sel: string) => Number(/z-index:\s*(\d+)/.exec(w.find(sel).attributes('style') || '')?.[1])

describe('SeeDropdown (MP-WEIXIN)', () => {
  it('点击菜单项展开，再点另一项切换，点击遮罩关闭', async () => {
    showSort.value = true
    sortDisabled.value = false
    const w = mount(Host)
    const items = w.findAll('.see-dropdown-item')
    await items[0].trigger('tap')
    expect(visible(w)).toBe(true)
    await items[1].trigger('tap')
    const dd = w.findComponent(SeeDropdown)
    expect(dd.emitted('onClose')?.[0]?.[0]).toBe('sort')
    expect(dd.emitted('onOpen')?.at(-1)?.[0]).toBe('filter')
    await w.find('.see-dropdown__overlay').trigger('tap')
    expect(visible(w)).toBe(false)
    w.unmount()
  })

  it('菜单栏层级高于遮罩', async () => {
    const w = mount(Host)
    await w.findAll('.see-dropdown-item')[0].trigger('tap')
    expect(zOf(w, '.see-dropdown__menu')).toBeGreaterThan(zOf(w, '.see-dropdown__overlay'))
    w.unmount()
  })

  it('open 对已展开的面板保持打开', async () => {
    const w = mount(Host)
    ;(w.vm as any).open('sort')
    await w.vm.$nextTick()
    ;(w.vm as any).open('sort')
    await w.vm.$nextTick()
    expect(visible(w)).toBe(true)
    expect(w.findComponent(SeeDropdown).emitted('onClose')).toBeUndefined()
    w.unmount()
  })

  it('展开中的菜单项被移除后关闭面板', async () => {
    showSort.value = true
    const w = mount(Host)
    await w.findAll('.see-dropdown-item')[0].trigger('tap')
    expect(visible(w)).toBe(true)
    showSort.value = false
    await w.vm.$nextTick()
    expect(visible(w)).toBe(false)
    expect(w.find('.see-dropdown__overlay').exists()).toBe(false)
    w.unmount()
    showSort.value = true
  })

  it('展开中的菜单项变为禁用后关闭面板', async () => {
    sortDisabled.value = false
    const w = mount(Host)
    await w.findAll('.see-dropdown-item')[0].trigger('tap')
    sortDisabled.value = true
    await w.vm.$nextTick()
    expect(visible(w)).toBe(false)
    ;(w.vm as any).open('sort')
    await w.vm.$nextTick()
    expect(visible(w)).toBe(false)
    w.unmount()
    sortDisabled.value = false
  })

  it('菜单项带有 button 语义与展开状态', async () => {
    const w = mount(Host)
    const item = w.findAll('.see-dropdown-item')[0]
    expect(item.attributes('role')).toBe('button')
    expect(item.attributes('aria-expanded')).toBe('false')
    await item.trigger('tap')
    expect(item.attributes('aria-expanded')).toBe('true')
    w.unmount()
  })

  it('小程序端不响应 Escape 与键盘激活', async () => {
    const w = mount(Host)
    await w.findAll('.see-dropdown-item')[1].trigger('keydown', { key: 'Enter' })
    expect(visible(w)).toBe(false)
    await w.findAll('.see-dropdown-item')[1].trigger('tap')
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }))
    await w.vm.$nextTick()
    expect(visible(w)).toBe(true)
    w.unmount()
  })
})
