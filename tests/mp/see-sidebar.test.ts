/**
 * SeeSidebar 微信小程序（MP-WEIXIN）专项测试
 * 验证小程序端点击切换、禁用项、name 与索引冲突、非数组 items、动态移除、
 * 无障碍属性与 roving tabindex，以及键盘处理仅在 H5 生效
 */
import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import SeeSidebar from '../../uni_modules/see-u-ui/components/see-sidebar/see-sidebar.vue'

const items = [{ title: 'A' }, { title: 'B', isDisabled: true }, { title: 'C' }]
const list = (w: ReturnType<typeof mount>) => w.findAll('.see-sidebar__item')

describe('SeeSidebar (MP-WEIXIN)', () => {
  it('点击选项切换并触发 update:modelValue / onChange / onClick', async () => {
    const w = mount(SeeSidebar, { props: { items, modelValue: 0 } })
    await list(w)[2].trigger('tap')
    expect(w.emitted('update:modelValue')?.[0]).toEqual([2])
    expect(w.emitted('onChange')?.[0]).toEqual([2, 2, items[2]])
    expect(w.emitted('onClick')?.[0]).toEqual([2, 2, items[2]])
  })

  it('禁用选项不响应点击，且标记 aria-disabled', async () => {
    const w = mount(SeeSidebar, { props: { items, modelValue: 0 } })
    expect(list(w)[1].attributes('aria-disabled')).toBe('true')
    await list(w)[1].trigger('tap')
    expect(w.emitted('onClick')).toBeUndefined()
  })

  it('暴露 tablist / tab 语义、aria-selected 与 roving tabindex', () => {
    const w = mount(SeeSidebar, { props: { items, modelValue: 2 } })
    expect(w.find('.see-sidebar').attributes('role')).toBe('tablist')
    expect(list(w)[2].attributes('role')).toBe('tab')
    expect(list(w).map((i) => i.attributes('aria-selected'))).toEqual(['false', 'false', 'true'])
    expect(list(w).map((i) => i.attributes('tabindex'))).toEqual(['-1', '-1', '0'])
  })

  it('选中项被移除后，第一个可用项进入 Tab 顺序', async () => {
    const w = mount(SeeSidebar, { props: { items, modelValue: 2 } })
    await w.setProps({ items: items.slice(0, 2) })
    expect(list(w).map((i) => i.attributes('tabindex'))).toEqual(['0', '-1'])
  })

  it('name 与其他选项索引相同时只选中 name 匹配的选项', async () => {
    const named = [
      { title: 'a', name: 1 },
      { title: 'b', name: 0 }
    ]
    const w = mount(SeeSidebar, { props: { items: named, modelValue: 0 } })
    expect(list(w).map((i) => i.attributes('aria-selected'))).toEqual(['false', 'true'])
    await list(w)[0].trigger('tap')
    expect(w.emitted('update:modelValue')?.[0]).toEqual([1])
  })

  it('items 非数组时渲染为空列表，忽略 null 选项', () => {
    for (const bad of [null, 'abc']) {
      const w = mount(SeeSidebar, { props: { items: bad as any } })
      expect(list(w)).toHaveLength(0)
    }
    const w = mount(SeeSidebar, { props: { items: [null, { title: 'a' }] as any } })
    expect(list(w)).toHaveLength(1)
  })

  it('小程序端不处理键盘事件', async () => {
    const w = mount(SeeSidebar, { props: { items, modelValue: 0 } })
    await list(w)[0].trigger('keydown', { key: 'ArrowDown' })
    await list(w)[2].trigger('keydown', { key: 'Enter' })
    expect(w.emitted('update:modelValue')).toBeUndefined()
  })
})
