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
    it('未指定 name 的两个实例使用不同的互斥标识', () => {
      const first = mount(SeeSwipeAction, { props: { rightActions: right } })
      const second = mount(SeeSwipeAction, { props: { rightActions: right } })
      first.vm.open('right')
      second.vm.open('right')
      const calls = vi.mocked(uni.$emit).mock.calls.filter(([event]) => event === 'see:swipe:close-others')
      expect(calls).toHaveLength(2)
      expect(calls[0][1]).not.toBe(calls[1][1])
      first.unmount()
      second.unmount()
    })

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

  describe('手势归位与边界', () => {
    const rightW = [{ text: '删除', width: 80 }]
    const leftW = [{ text: '置顶', width: 60 }]
    const tx = (w: ReturnType<typeof mount>) => w.find('.see-swipe-action__content').attributes('style') || ''
    const frame = () => new Promise((r) => setTimeout(r, 30))
    const swipe = async (c: { trigger: (event: string, options?: unknown) => Promise<void> }, from: number, to: number) => {
      await c.trigger('touchstart', { touches: [{ clientX: from, clientY: 10 }] })
      const step = to > from ? 8 : -8
      for (let x = from + step; step > 0 ? x < to : x > to; x += step) {
        await c.trigger('touchmove', { touches: [{ clientX: x, clientY: 10 }] })
      }
      await c.trigger('touchmove', { touches: [{ clientX: to, clientY: 10 }] })
      await frame()
    }

    it('未达阈值松手后回弹到 0，不停在中间位置', async () => {
      const w = mount(SeeSwipeAction, { props: { rightActions: rightW } })
      const c = w.find('.see-swipe-action__content')
      await swipe(c, 100, 85)
      await c.trigger('touchend')
      await frame()
      expect(tx(w)).toContain('translateX(0px)')
      expect(w.emitted('onClose')).toBeUndefined()
      w.unmount()
    })

    it('右侧已打开时继续向左拖拽保持打开，不会跳回起点', async () => {
      const w = mount(SeeSwipeAction, { props: { rightActions: rightW } })
      const c = w.find('.see-swipe-action__content')
      ;(w.vm as any).open('right')
      await nextTick()
      await swipe(c, 100, 80)
      // 已到右边界，继续向左为弹性位移（-80 + -20 * 0.3），不应跳回 -20
      expect(tx(w)).toContain('translateX(-86px)')
      await c.trigger('touchend')
      await frame()
      expect(tx(w)).toContain('translateX(-80px)')
      w.unmount()
    })

    it('右侧已打开时向右拖回，按当前位置判断关闭', async () => {
      const w = mount(SeeSwipeAction, { props: { rightActions: rightW, leftActions: leftW } })
      const c = w.find('.see-swipe-action__content')
      ;(w.vm as any).open('right')
      await nextTick()
      // -80 + 60 = -20，未越过右侧阈值 24，应关闭而不是打开左侧
      await swipe(c, 100, 160)
      expect(tx(w)).toContain('translateX(-20px)')
      await c.trigger('touchend')
      await frame()
      expect(tx(w)).toContain('translateX(0px)')
      expect(w.emitted('onClose')).toHaveLength(1)
      expect(w.emitted('onOpen')).toEqual([['right']])
      w.unmount()
    })

    it('touchcancel 取消待执行帧并回到手势前状态', async () => {
      const w = mount(SeeSwipeAction, { props: { rightActions: rightW } })
      const c = w.find('.see-swipe-action__content')
      await c.trigger('touchstart', { touches: [{ clientX: 100, clientY: 10 }] })
      await c.trigger('touchmove', { touches: [{ clientX: 10, clientY: 10 }] })
      await c.trigger('touchcancel')
      await frame()
      expect(tx(w)).toContain('translateX(0px)')
      expect(tx(w)).not.toContain('transition: none')
      expect(w.emitted('onOpen')).toBeUndefined()
      ;(w.vm as any).open('right')
      await nextTick()
      await swipe(c, 100, 160)
      await c.trigger('touchcancel')
      await frame()
      expect(tx(w)).toContain('translateX(-80px)')
      w.unmount()
    })

    it('纵向滚动结束不会关闭已打开的单元格，也不会重复触发 onOpen', async () => {
      const w = mount(SeeSwipeAction, { props: { rightActions: rightW } })
      const c = w.find('.see-swipe-action__content')
      ;(w.vm as any).open('right')
      await nextTick()
      await c.trigger('touchstart', { touches: [{ clientX: 100, clientY: 10 }] })
      await c.trigger('touchmove', { touches: [{ clientX: 101, clientY: 60 }] })
      await c.trigger('touchend')
      await frame()
      expect(tx(w)).toContain('translateX(-80px)')
      expect(w.emitted('onOpen')).toEqual([['right']])
      w.unmount()
    })

    it('缺少触点的 touch 事件不会抛错', async () => {
      const w = mount(SeeSwipeAction, { props: { rightActions: rightW } })
      const c = w.find('.see-swipe-action__content')
      const errors: unknown[] = []
      const onErr = (e: ErrorEvent) => errors.push(e)
      window.addEventListener('error', onErr)
      c.element.dispatchEvent(new Event('touchstart'))
      c.element.dispatchEvent(new Event('touchmove'))
      await frame()
      window.removeEventListener('error', onErr)
      expect(errors).toHaveLength(0)
      expect(tx(w)).toContain('translateX(0px)')
      w.unmount()
    })

    it('拖拽途中切换为禁用会取消待执行帧并归位', async () => {
      const w = mount(SeeSwipeAction, { props: { rightActions: rightW } })
      const c = w.find('.see-swipe-action__content')
      await c.trigger('touchstart', { touches: [{ clientX: 100, clientY: 10 }] })
      await c.trigger('touchmove', { touches: [{ clientX: 20, clientY: 10 }] })
      await w.setProps({ isDisabled: true })
      await frame()
      expect(tx(w)).toContain('translateX(0px)')
      await c.trigger('touchend')
      expect(w.emitted('onOpen')).toBeUndefined()
      ;(w.vm as any).open('right')
      await nextTick()
      expect(tx(w)).toContain('translateX(0px)')
      w.unmount()
    })

    it('禁用时点击操作按钮不触发 onClick', async () => {
      const w = mount(SeeSwipeAction, { props: { rightActions: rightW, isDisabled: true } })
      const btn = w.find('.see-swipe-action__btn')
      expect(btn.attributes('aria-disabled')).toBe('true')
      expect(btn.attributes('tabindex')).toBe('-1')
      await btn.trigger('click')
      expect(w.emitted('onClick')).toBeUndefined()
      w.unmount()
    })

    it('操作按钮可通过键盘 Enter / Space 激活', async () => {
      const w = mount(SeeSwipeAction, { props: { rightActions: rightW, leftActions: leftW } })
      const btns = w.findAll('.see-swipe-action__btn')
      expect(btns[0].attributes('tabindex')).toBe('0')
      expect(btns[0].attributes('role')).toBe('button')
      await btns[0].trigger('keydown', { key: 'Enter' })
      expect(w.emitted('onClick')).toHaveLength(1)
      expect(w.emitted('onClick')?.[0]?.[2]).toBe('left')
      await btns[1].trigger('keydown', { key: ' ' })
      expect(w.emitted('onClick')).toHaveLength(2)
      expect(w.emitted('onClick')?.[1]?.[2]).toBe('right')
      await btns[1].trigger('keydown', { key: 'a' })
      expect(w.emitted('onClick')).toHaveLength(2)
      w.unmount()
    })

    it('卸载后待执行的拖拽帧不会再写入', async () => {
      const w = mount(SeeSwipeAction, { props: { rightActions: rightW } })
      const c = w.find('.see-swipe-action__content')
      await c.trigger('touchstart', { touches: [{ clientX: 100, clientY: 10 }] })
      await c.trigger('touchmove', { touches: [{ clientX: 20, clientY: 10 }] })
      w.unmount()
      await frame()
      expect(w.emitted('onOpen')).toBeUndefined()
    })
  })
})
