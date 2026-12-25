/**
 * SeeTabbar 微信小程序（MP-WEIXIN）专项测试
 * 验证小程序端点击切换、禁用项、中央按钮、switchTab 行为、非数组 tabs、动态移除、
 * 无障碍属性与 roving tabindex，以及键盘处理仅在 H5 生效
 */
import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import SeeTabbar from '../../uni_modules/see-u-ui/components/see-tabbar/see-tabbar.vue'

const tabs = [
  { name: 'home', text: 'home', icon: '' },
  { name: 'disabled', text: 'disabled', icon: '', isDisabled: true },
  { name: 'cart', text: 'cart', icon: '' }
]
const centerTabs = [
  { name: 'home', text: 'home', icon: '' },
  { name: 'publish', text: 'publish', icon: '', isCenter: true },
  { name: 'mine', text: 'mine', icon: '' }
]

describe('SeeTabbar (MP-WEIXIN)', () => {
  it('点击 tab 切换并触发 update:modelValue / onChange / onClick', async () => {
    const w = mount(SeeTabbar, { props: { tabs, modelValue: 'home' } })
    await w.findAll('.see-tabbar__item')[2].trigger('tap')
    expect(w.emitted('update:modelValue')?.[0]).toEqual(['cart'])
    expect(w.emitted('onChange')?.[0]).toEqual(['cart', 2])
    expect(w.emitted('onClick')?.[0]).toEqual(['cart', 2])
  })

  it('禁用 tab 不响应点击，且标记 aria-disabled', async () => {
    const w = mount(SeeTabbar, { props: { tabs, modelValue: 'home' } })
    const d = w.findAll('.see-tabbar__item')[1]
    expect(d.attributes('aria-disabled')).toBe('true')
    await d.trigger('tap')
    expect(w.emitted('onClick')).toBeUndefined()
  })

  it('暴露 tablist / tab 语义、aria-selected 与 roving tabindex', () => {
    const w = mount(SeeTabbar, { props: { tabs, modelValue: 'cart' } })
    expect(w.find('.see-tabbar__content').attributes('role')).toBe('tablist')
    const items = w.findAll('.see-tabbar__item')
    expect(items[2].attributes('role')).toBe('tab')
    expect(items.map((i) => i.attributes('aria-selected'))).toEqual(['false', 'false', 'true'])
    expect(items.map((i) => i.attributes('tabindex'))).toEqual(['-1', '-1', '0'])
  })

  it('选中项被移除或禁用后，第一个可用项进入 Tab 顺序', async () => {
    const w = mount(SeeTabbar, { props: { tabs, modelValue: 'cart' } })
    await w.setProps({ tabs: tabs.slice(0, 2) })
    expect(w.findAll('.see-tabbar__item').map((i) => i.attributes('tabindex'))).toEqual(['0', '-1'])
  })

  it('switchTab 忽略禁用项、当前项，中央按钮只触发点击事件', () => {
    const w = mount(SeeTabbar, { props: { tabs, modelValue: 'home' } })
    ;(w.vm as any).switchTab('disabled')
    ;(w.vm as any).switchTab('home')
    expect(w.emitted('update:modelValue')).toBeUndefined()
    const c = mount(SeeTabbar, { props: { tabs: centerTabs, modelValue: 'home' } })
    ;(c.vm as any).switchTab('publish')
    expect(c.emitted('onCenterClick')).toHaveLength(1)
    expect(c.emitted('update:modelValue')).toBeUndefined()
  })

  it('tabs 非数组时渲染为空列表而不报错', async () => {
    for (const bad of [null, 'abc']) {
      const w = mount(SeeTabbar, { props: { tabs: bad as any } })
      expect(w.findAll('.see-tabbar__item')).toHaveLength(0)
    }
    const w = mount(SeeTabbar, { props: { tabs: null as any } })
    await w.setProps({ tabs: tabs as any })
    expect(w.findAll('.see-tabbar__item')).toHaveLength(3)
  })

  it('小程序端不处理键盘事件', async () => {
    const w = mount(SeeTabbar, { props: { tabs, modelValue: 'home' } })
    const items = w.findAll('.see-tabbar__item')
    await items[0].trigger('keydown', { key: 'ArrowRight' })
    await items[2].trigger('keydown', { key: 'Enter' })
    expect(w.emitted('update:modelValue')).toBeUndefined()
  })
})
