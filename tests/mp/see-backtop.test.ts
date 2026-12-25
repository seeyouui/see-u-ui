/**
 * SeeBackTop 微信小程序（MP-WEIXIN）专项测试
 * 验证小程序分支通过页面 onPageScroll 控制显示、visibilityHeight 变化后重新判断、
 * 非法滚动值、卸载后忽略页面滚动回调，以及按钮语义与无障碍标签
 */
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { mount } from '@vue/test-utils'
import { nextTick } from 'vue'
import SeeBackTop from '../../uni_modules/see-u-ui/components/see-backtop/see-backtop.vue'

const triggerPageScroll = (scrollTop: number) => (globalThis as any).__triggerPageScroll(scrollTop)

const isShown = (w: any) => !(w.find('.see-backtop').attributes('style') || '').includes('display: none')

describe('SeeBackTop (MP-WEIXIN)', () => {
  const g = globalThis as any

  beforeEach(() => {
    g.__pageScrollHandlers?.clear()
    vi.stubGlobal('uni', { pageScrollTo: vi.fn() })
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('默认隐藏，页面滚动超过阈值后显示，回滚后隐藏', async () => {
    const w = mount(SeeBackTop, { props: { visibilityHeight: 200 } })
    expect(isShown(w)).toBe(false)
    triggerPageScroll(300)
    await nextTick()
    expect(isShown(w)).toBe(true)
    triggerPageScroll(200)
    await nextTick()
    expect(isShown(w)).toBe(false)
    w.unmount()
  })

  it('visibilityHeight 变化后按最近一次滚动位置重新判断', async () => {
    const w = mount(SeeBackTop, { props: { visibilityHeight: 200 } })
    triggerPageScroll(300)
    await nextTick()
    expect(isShown(w)).toBe(true)
    await w.setProps({ visibilityHeight: 400 })
    await nextTick()
    expect(isShown(w)).toBe(false)
    await w.setProps({ visibilityHeight: 100 })
    await nextTick()
    expect(isShown(w)).toBe(true)
    w.unmount()
  })

  it('非法滚动值按 0 处理', async () => {
    const w = mount(SeeBackTop)
    triggerPageScroll(300)
    await nextTick()
    expect(isShown(w)).toBe(true)
    triggerPageScroll(undefined as any)
    await nextTick()
    expect(isShown(w)).toBe(false)
    w.unmount()
  })

  it('点击触发 onClick 并滚动到顶部', async () => {
    const w = mount(SeeBackTop, { props: { duration: 500 } })
    triggerPageScroll(300)
    await nextTick()
    await w.find('.see-backtop').trigger('tap')
    expect(w.emitted('onClick')).toHaveLength(1)
    expect(uni.pageScrollTo).toHaveBeenCalledWith(expect.objectContaining({ scrollTop: 0, duration: 500 }))
    w.unmount()
  })

  it('卸载后页面滚动回调不再改变状态', async () => {
    const w = mount(SeeBackTop)
    triggerPageScroll(300)
    await nextTick()
    expect(isShown(w)).toBe(true)
    w.unmount()
    expect(() => triggerPageScroll(0)).not.toThrow()
    expect(isShown(w)).toBe(true)
  })

  it('具有按钮语义、无障碍标签，并仅在显示时可聚焦', async () => {
    const w = mount(SeeBackTop, { props: { ariaLabel: 'Back to top' } })
    const el = w.find('.see-backtop')
    expect(el.attributes('role')).toBe('button')
    expect(el.attributes('aria-label')).toBe('Back to top')
    expect(el.attributes('tabindex')).toBe('-1')
    triggerPageScroll(300)
    await nextTick()
    expect(el.attributes('tabindex')).toBe('0')
    w.unmount()
  })

  it('默认无障碍标签为回到顶部', () => {
    const w = mount(SeeBackTop)
    expect(w.find('.see-backtop').attributes('aria-label')).toBe('回到顶部')
    w.unmount()
  })
})
