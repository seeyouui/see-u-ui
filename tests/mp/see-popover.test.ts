/**
 * SeePopover 微信小程序（MP-WEIXIN）专项测试
 * 验证 #ifndef H5 透明遮罩点击不冒泡重开、selectorQuery 定位、边界钳制与无障碍属性
 */
import { describe, it, expect, vi, afterEach } from 'vitest'
import { nextTick } from 'vue'
import { mount } from '@vue/test-utils'
import SeePopover from '../../uni_modules/see-u-ui/components/see-popover/see-popover.vue'

describe('SeePopover (MP-WEIXIN)', () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('点击透明遮罩关闭气泡，不向根节点冒泡导致立即重开', async () => {
    const wrapper = mount(SeePopover, {
      props: { title: '菜单', trigger: 'click', isCloseOnClickOutside: true },
      slots: { default: '<text>打开</text>', content: '<text>内容</text>' }
    })

    // 点击打开
    await wrapper.find('.see-popover').trigger('click')
    await nextTick()
    expect(wrapper.find('.see-popover__mask').exists()).toBe(true)
    expect(wrapper.find('.see-popover__content').attributes('aria-hidden')).toBe('false')
    expect(wrapper.emitted('onOpen')).toHaveLength(1)

    // 点击遮罩应关闭且保持关闭（不会冒泡触发 handleTriggerClick 重开）
    await wrapper.find('.see-popover__mask').trigger('click')
    await nextTick()
    expect(wrapper.find('.see-popover__mask').exists()).toBe(false)
    expect(wrapper.find('.see-popover__content').attributes('aria-hidden')).toBe('true')
    expect(wrapper.emitted('onClose')).toHaveLength(1)
    expect(wrapper.emitted('onOpen')).toHaveLength(1)
  })

  it('渲染 role="dialog"、aria-label、aria-hidden 及关闭按钮语义属性', async () => {
    const wrapper = mount(SeePopover, {
      props: { title: '操作说明', trigger: 'manual', show: true, isShowCloseBtn: true },
      slots: { default: '<text>触发</text>', content: '<text>正文</text>' }
    })
    await nextTick()

    const content = wrapper.find('.see-popover__content')
    expect(content.attributes('role')).toBe('dialog')
    expect(content.attributes('aria-label')).toBe('操作说明')
    expect(content.attributes('aria-hidden')).toBe('false')

    const closeBtn = wrapper.find('.see-popover__close')
    expect(closeBtn.attributes('role')).toBe('button')
    await closeBtn.trigger('click')
    await nextTick()
    expect(content.attributes('aria-hidden')).toBe('true')
  })

  it('trigger=manual 且初始 show=true 时在挂载后通过 selectorQuery 计算定位', async () => {
    const querySpy = vi.spyOn(uni, 'createSelectorQuery')
    const wrapper = mount(SeePopover, {
      props: { title: '初始展示', trigger: 'manual', show: true, position: 'bottom' },
      slots: { default: '<text>触发</text>' }
    })
    await nextTick()
    await nextTick()

    expect(querySpy).toHaveBeenCalled()
    const style = wrapper.find('.see-popover__content').attributes('style') || ''
    expect(style).toContain('top:')
    expect(style).toContain('left:')
  })

  it('超宽内容边界钳制不产生负的 top/left 坐标', async () => {
    vi.spyOn(uni, 'getSystemInfoSync').mockReturnValue({
      windowWidth: 320,
      windowHeight: 568
    } as any)
    vi.spyOn(uni, 'createSelectorQuery').mockReturnValue({
      in() {
        return this
      },
      select() {
        return this
      },
      boundingClientRect() {
        return this
      },
      exec(cb?: (res: any[]) => void) {
        cb?.([
          { top: 10, left: 10, right: 60, bottom: 40, width: 50, height: 30 },
          { top: 0, left: 0, right: 500, bottom: 600, width: 500, height: 600 }
        ])
      }
    } as any)

    const wrapper = mount(SeePopover, {
      props: { title: '超宽', trigger: 'click', position: 'top' },
      slots: { default: '<text>触发</text>' }
    })

    await wrapper.find('.see-popover').trigger('click')
    await nextTick()
    await nextTick()

    const style = wrapper.find('.see-popover__content').attributes('style') || ''
    expect(style).toContain('top: 16px')
    expect(style).toContain('left: 16px')
  })

  it('isDisabled=true 时点击不打开气泡', async () => {
    const wrapper = mount(SeePopover, {
      props: { title: '禁用', trigger: 'click', isDisabled: true },
      slots: { default: '<text>按钮</text>' }
    })
    await wrapper.find('.see-popover').trigger('click')
    await nextTick()
    expect(wrapper.emitted('onOpen')).toBeUndefined()
    expect(wrapper.find('.see-popover__mask').exists()).toBe(false)
  })
})
