import { afterEach, describe, expect, it, vi } from 'vitest'
import { enableAutoUnmount, mount } from '@vue/test-utils'
import { nextTick } from 'vue'
import SeePopover from '../../uni_modules/see-u-ui/components/see-popover/see-popover.vue'
import SeeTooltip from '../../uni_modules/see-u-ui/components/see-tooltip/see-tooltip.vue'

enableAutoUnmount(afterEach)
const { innerWidth, innerHeight } = window
afterEach(() => {
  vi.restoreAllMocks()
  Object.assign(window, { innerWidth, innerHeight })
})

const anchor = { top: 250, left: 300, right: 380, bottom: 290, width: 80, height: 40 } as DOMRect
const box = { width: 140, height: 90 } as DOMRect

describe('H5 气泡定位', () => {
  it.each([SeePopover, SeeTooltip])('uni-app view 组件引用通过根节点测量，保留原生点击行为 %#', async (component) => {
    Object.assign(window, { innerWidth: 750 })
    const wrapper = mount(component, { props: { trigger: 'manual', show: true, position: 'right', offset: 10 }, attachTo: document.body })
    await nextTick()
    const trigger = wrapper.element as HTMLElement
    const content = wrapper.get('[aria-hidden]').element as HTMLElement
    vi.spyOn(trigger, 'getBoundingClientRect').mockReturnValue(anchor)
    vi.spyOn(content, 'getBoundingClientRect').mockReturnValue(box)
    // jsdom 把 view 编译为原生标签，uni-app H5 编译为以 $el 暴露节点的组件。
    const { setupState } = wrapper.vm.$ as unknown as { setupState: Record<string, unknown> }
    setupState.triggerRef = { $el: trigger }
    setupState.popoverRef = { $el: content }
    wrapper.vm.updatePosition()
    await nextTick()
    expect([content.style.top, content.style.left]).toEqual(['225px', '390px'])
    if (component === SeePopover) {
      trigger.click()
      expect(wrapper.emitted('onClose')).toBeUndefined()
      document.body.click()
      expect(wrapper.emitted('onClose')).toEqual([[]])
      expect(wrapper.emitted('update:show')).toEqual([[false]])
    }
  })

  it.each([
    ['top', 150, 270],
    ['top-left', 150, 300],
    ['top-right', 150, 240],
    ['bottom', 300, 270],
    ['bottom-left', 300, 300],
    ['bottom-right', 300, 240],
    ['left', 225, 150],
    ['left-top', 250, 150],
    ['left-bottom', 200, 150],
    ['right', 225, 390],
    ['right-top', 250, 390],
    ['right-bottom', 200, 390]
  ] as const)('原生节点 %s', async (position, top, left) => {
    Object.assign(window, { innerWidth: 750 })
    for (const component of [SeePopover, SeeTooltip]) {
      const wrapper = mount(component, { props: { trigger: 'manual', show: true, position, offset: 10 } })
      const content = wrapper.get('[aria-hidden]').element as HTMLElement
      vi.spyOn(wrapper.element, 'getBoundingClientRect').mockReturnValue(anchor)
      vi.spyOn(content, 'getBoundingClientRect').mockReturnValue(box)
      await nextTick()
      expect([content.style.top, content.style.left]).toEqual([top + 'px', left + 'px'])
      expect(content.className).toContain('__content--' + position)
    }
  })

  it('超出下边和右边时向内收，尺寸超过视口时保留左上边距', async () => {
    Object.assign(window, { innerWidth: 400, innerHeight: 320 })
    for (const component of [SeePopover, SeeTooltip]) {
      const wrapper = mount(component, { props: { trigger: 'manual', show: true, position: 'bottom' } })
      const content = wrapper.get('[aria-hidden]').element as HTMLElement
      vi.spyOn(wrapper.element, 'getBoundingClientRect').mockReturnValue(anchor)
      const measure = vi.spyOn(content, 'getBoundingClientRect').mockReturnValue(box)
      await nextTick()
      expect([content.style.top, content.style.left]).toEqual(['214px', '244px'])
      measure.mockReturnValue({ width: 500, height: 500 } as DOMRect)
      wrapper.vm.updatePosition()
      await nextTick()
      expect([content.style.top, content.style.left]).toEqual(['16px', '16px'])
    }
  })
})
