import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mount } from '@vue/test-utils'
import { mountWithProps } from '../mountWithProps'
// H5 端滚动处理使用 requestAnimationFrame 节流，断言前需等待一帧
const nextFrame = () => new Promise<void>((resolve) => requestAnimationFrame(() => resolve()))

import SeeBackTop from '../../uni_modules/see-u-ui/components/see-backtop/see-backtop.vue'

describe('SeeBackTop', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    // 重置 scrollY
    Object.defineProperty(window, 'scrollY', { value: 0, writable: true, configurable: true })
  })

  it('默认隐藏（scrollTop < visibilityHeight）', () => {
    const wrapper = mount(SeeBackTop)
    expect(wrapper.get<HTMLElement>('.see-backtop').element.style.display).toBe('none')
  })

  it('滚动超过阈值后显示', async () => {
    const wrapper = mountWithProps(SeeBackTop, { visibilityHeight: 200 })
    // 模拟滚动
    Object.defineProperty(window, 'scrollY', { value: 300, writable: true, configurable: true })
    window.dispatchEvent(new Event('scroll'))
    await nextFrame()
    await wrapper.vm.$nextTick()
    expect(wrapper.get<HTMLElement>('.see-backtop').element.style.display).not.toBe('none')
  })

  it('点击触发 onClick 事件', async () => {
    Object.defineProperty(window, 'scrollY', { value: 300, writable: true, configurable: true })
    const wrapper = mount(SeeBackTop)
    window.dispatchEvent(new Event('scroll'))
    await wrapper.vm.$nextTick()
    await wrapper.find('.see-backtop').trigger('tap')
    expect(wrapper.emitted('onClick')).toBeTruthy()
  })

  it('点击调用 uni.pageScrollTo', async () => {
    Object.defineProperty(window, 'scrollY', { value: 300, writable: true, configurable: true })
    const wrapper = mount(SeeBackTop)
    window.dispatchEvent(new Event('scroll'))
    await wrapper.vm.$nextTick()
    await wrapper.find('.see-backtop').trigger('tap')
    expect(uni.pageScrollTo).toHaveBeenCalledWith(expect.objectContaining({ scrollTop: 0 }))
  })

  it('自定义 right 和 bottom 位置', () => {
    const wrapper = mountWithProps(SeeBackTop, { right: 50, bottom: 100 })
    const style = wrapper.find('.see-backtop').attributes('style') || ''
    expect(style).toContain('right: 50px')
    expect(style).toContain('bottom: 100px')
  })

  it('自定义 zIndex', () => {
    const wrapper = mountWithProps(SeeBackTop, { zIndex: 1000 })
    const style = wrapper.find('.see-backtop').attributes('style') || ''
    expect(style).toContain('1000')
  })

  it('自定义 visibilityHeight', async () => {
    const wrapper = mountWithProps(SeeBackTop, { visibilityHeight: 500 })
    // 初始状态应该隐藏
    expect(wrapper.find('.see-backtop').attributes('style')).toContain('display: none')

    // 滚动到 600（超过 500 阈值）
    Object.defineProperty(window, 'scrollY', { value: 600, writable: true, configurable: true })
    window.dispatchEvent(new Event('scroll'))
    await nextFrame()
    await wrapper.vm.$nextTick()
    // v-show 应该移除 display: none
    const style = wrapper.find('.see-backtop').attributes('style') || ''
    expect(style).not.toContain('display: none')
  })

  it('isCustom=true 时添加自定义 class', () => {
    Object.defineProperty(window, 'scrollY', { value: 300, writable: true, configurable: true })
    const wrapper = mountWithProps(SeeBackTop, { isCustom: true })
    window.dispatchEvent(new Event('scroll'))
    expect(wrapper.find('.see-backtop--custom').exists()).toBe(true)
  })

  it('默认插槽内容渲染', () => {
    const wrapper = mount(SeeBackTop)
    expect(wrapper.find('.see-backtop__arrow').exists()).toBe(true)
  })

  it('自定义插槽内容渲染', () => {
    const wrapper = mount(SeeBackTop, {
      slots: {
        default: '<text class="custom-icon">TOP</text>'
      }
    })
    expect(wrapper.find('.custom-icon').exists()).toBe(true)
  })

  it('自定义 duration 应传递给 pageScrollTo', async () => {
    Object.defineProperty(window, 'scrollY', { value: 300, writable: true, configurable: true })
    const wrapper = mountWithProps(SeeBackTop, { duration: 500 })
    window.dispatchEvent(new Event('scroll'))
    await wrapper.vm.$nextTick()
    await wrapper.find('.see-backtop').trigger('tap')
    expect(uni.pageScrollTo).toHaveBeenCalledWith(expect.objectContaining({ duration: 500 }))
  })

  const setScroll = (v: number) => Object.defineProperty(window, 'scrollY', { value: v, writable: true, configurable: true })

  it('具有按钮语义与默认无障碍标签', () => {
    const wrapper = mount(SeeBackTop)
    const el = wrapper.find('.see-backtop')
    expect(el.attributes('role')).toBe('button')
    expect(el.attributes('aria-label')).toBe('回到顶部')
  })

  it('Enter 与空格键触发回到顶部', async () => {
    setScroll(300)
    const wrapper = mount(SeeBackTop)
    window.dispatchEvent(new Event('scroll'))
    await nextFrame()
    await wrapper.vm.$nextTick()
    const el = wrapper.find('.see-backtop')
    expect(el.attributes('tabindex')).toBe('0')
    await el.trigger('keydown', { key: 'Enter' })
    await el.trigger('keydown', { key: ' ' })
    expect(wrapper.emitted('onClick')).toHaveLength(2)
    expect(uni.pageScrollTo).toHaveBeenCalledTimes(2)
    await el.trigger('keydown', { key: 'Tab' })
    expect(wrapper.emitted('onClick')).toHaveLength(2)
  })

  it('visibilityHeight 变化后按当前滚动位置重新判断', async () => {
    setScroll(300)
    const wrapper = mountWithProps(SeeBackTop, { visibilityHeight: 200 })
    window.dispatchEvent(new Event('scroll'))
    await nextFrame()
    await wrapper.vm.$nextTick()
    expect(wrapper.find('.see-backtop').attributes('style') || '').not.toContain('display: none')
    await wrapper.setProps({ visibilityHeight: 400 })
    expect(wrapper.find('.see-backtop').attributes('style') || '').toContain('display: none')
    await wrapper.setProps({ visibilityHeight: 100 })
    expect(wrapper.find('.see-backtop').attributes('style') || '').not.toContain('display: none')
  })

  it('卸载后移除滚动监听，待执行的滚动帧不再更新', async () => {
    const removeSpy = vi.spyOn(window, 'removeEventListener')
    const wrapper = mount(SeeBackTop)
    wrapper.unmount()
    expect(removeSpy).toHaveBeenCalledWith('scroll', expect.any(Function))
    removeSpy.mockRestore()
    setScroll(500)
    window.dispatchEvent(new Event('scroll'))
    await nextFrame()
    expect(wrapper.get<HTMLElement>('.see-backtop').element.style.display).toBe('none')
  })
})
