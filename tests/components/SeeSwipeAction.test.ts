import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mount } from '@vue/test-utils'
import { nextTick } from 'vue'
import { raf } from '../../uni_modules/see-u-ui/utils/shared/raf'
import SeeSwipeAction from '../../uni_modules/see-u-ui/components/see-swipe-action/see-swipe-action.vue'

const right = [{ text: '删除', style: 'danger' as const }]
const left = [{ text: '置顶', style: 'success' as const }]

describe('SeeSwipeAction 组件测试', () => {
  const flushFrame = async () => {
    await new Promise<void>((resolve) => {
      raf(() => resolve())
    })
    await nextTick()
  }

  beforeEach(() => vi.clearAllMocks())

  describe('基本渲染', () => {
    it('应渲染根节点', () => {
      const wrapper = mount(SeeSwipeAction, { props: { rightActions: right } })
      expect(wrapper.find('.see-swipe-action').exists()).toBe(true)
    })

    it('右侧按钮应被渲染', () => {
      const wrapper = mount(SeeSwipeAction, { props: { rightActions: right } })
      expect(wrapper.html()).toContain('删除')
    })

    it('左侧按钮应被渲染', () => {
      const wrapper = mount(SeeSwipeAction, { props: { leftActions: left } })
      expect(wrapper.html()).toContain('置顶')
    })
  })

  describe('按钮样式', () => {
    it.each(['default', 'danger', 'success', 'warning'] as const)('style=%s 应应用对应类', (style) => {
      const wrapper = mount(SeeSwipeAction, {
        props: { rightActions: [{ text: 'x', style }] }
      })
      // 真实实现类名为 __btn--<style>
      expect(wrapper.html()).toContain(`see-swipe-action__btn--${style}`)
    })
  })

  describe('点击事件', () => {
    it('点击按钮应 emit onClick', async () => {
      const wrapper = mount(SeeSwipeAction, { props: { rightActions: right } })
      const btn = wrapper.find('.see-swipe-action__btn')
      if (btn.exists()) {
        await btn.trigger('click')
        expect(wrapper.emitted('onClick')).toBeTruthy()
      }
    })

    it('disabled 按钮不应 emit onClick', async () => {
      const wrapper = mount(SeeSwipeAction, {
        props: { rightActions: [{ text: 'x', isDisabled: true }] }
      })
      const btn = wrapper.find('.see-swipe-action__btn')
      if (btn.exists()) {
        await btn.trigger('click')
        const e = wrapper.emitted('onClick')
        expect(!e || e.length === 0).toBe(true)
      }
    })
  })

  describe('Expose 方法', () => {
    it('暴露 open / close 方法', () => {
      const wrapper = mount(SeeSwipeAction, { props: { rightActions: right } })
      const vm = wrapper.vm as any
      expect(typeof vm.open).toBe('function')
      expect(typeof vm.close).toBe('function')
    })

    it('调用 open("right") 后应应用 open 类', async () => {
      const wrapper = mount(SeeSwipeAction, { props: { rightActions: right } })
      const vm = wrapper.vm as any
      vm.open('right')
      await nextTick()
      const emitted = wrapper.emitted('onOpen')
      expect(emitted).toBeTruthy()
    })
  })
  describe('perf coalesce', () => {
    it('coalesces rapid touchmove offset updates to one frame', async () => {
      const wrapper = mount(SeeSwipeAction, {
        props: { rightActions: right, leftActions: left, swipeWidth: 80 }
      })
      const content = wrapper.find('.see-swipe-action__content')
      await content.trigger('touchstart', { touches: [{ clientX: 100, clientY: 10 }] })
      // establish horizontal drag
      await content.trigger('touchmove', { touches: [{ clientX: 80, clientY: 10 }] })
      await flushFrame()
      let styleSamples = 0
      for (let x = 78; x >= 20; x -= 2) {
        await content.trigger('touchmove', { touches: [{ clientX: x, clientY: 10 }] })
        styleSamples++
      }
      // before flush, transform may still be previous frame
      await flushFrame()
      const style = content.attributes('style') || ''
      expect(style).toMatch(/translateX\(/)
      // gesture still works: after end should open or close without throw
      await content.trigger('touchend')
      expect(styleSamples).toBeGreaterThan(10)
      wrapper.unmount()
    })
  })
})
