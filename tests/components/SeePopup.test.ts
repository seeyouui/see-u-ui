import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { mount } from '@vue/test-utils'
import { nextTick, ref } from 'vue'
import SeePopup from '../../uni_modules/see-u-ui/components/see-popup/see-popup.vue'
import { useLockScroll } from '../../uni_modules/see-u-ui/utils/hooks/useLockScroll'

// 跟踪所有 wrapper 以便 afterEach 清理
let wrappers: any[] = []
const trackedMount = (...args: any[]) => {
  const w = (mount as any)(...args)
  wrappers.push(w)
  return w
}

describe('SeePopup 组件测试', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    wrappers = []
    document.body.innerHTML = ''
    document.body.removeAttribute('style')
  })

  afterEach(() => {
    // 清理所有 wrapper，触发 onUnmounted → unlockScroll
    wrappers.forEach((w) => {
      try {
        w.unmount()
      } catch {
        /* 忽略卸载异常 */
      }
    })
    wrappers = []
    // 清除用例临时设置的行内样式
    document.body.style.overflow = ''
    document.body.style.position = ''
    document.body.style.top = ''
    document.body.style.width = ''
  })

  describe('基本渲染', () => {
    it('show=false 时不渲染弹层 DOM', () => {
      document.body.innerHTML = ''
      const wrapper = trackedMount(SeePopup, { props: { show: false } })
      // 不挂到 body，确保隔离；Teleport 默认 disabled 或 hidden
      // 验证组件根 wrapper 内不应渲染 .see-popup
      expect(wrapper.find('.see-popup').exists()).toBe(false)
    })

    it('show=true 时渲染弹层根节点', async () => {
      document.body.innerHTML = ''
      trackedMount(SeePopup, { props: { show: true }, attachTo: document.body })
      await nextTick()
      expect(document.body.querySelector('.see-popup')).not.toBeNull()
    })
  })

  describe('Props 默认值', () => {
    it('默认 position 为 bottom', () => {
      const wrapper = mount(SeePopup)
      expect(wrapper.props('position')).toBe('bottom')
    })
    it('默认 zIndex 为 1000', () => {
      const wrapper = mount(SeePopup)
      expect(wrapper.props('zIndex')).toBe(1000)
    })
    it('默认 isOverlay=true / isCloseOnClickOverlay=true', () => {
      const wrapper = mount(SeePopup)
      expect(wrapper.props('isOverlay')).toBe(true)
      expect(wrapper.props('isCloseOnClickOverlay')).toBe(true)
    })
  })

  describe('Position 变体', () => {
    it.each(['top', 'bottom', 'left', 'right', 'center'] as const)('position=%s 时根节点带对应 position 类', async (pos) => {
      document.body.innerHTML = ''
      trackedMount(SeePopup, { props: { show: true, position: pos }, attachTo: document.body })
      await nextTick()
      expect(document.body.innerHTML).toContain(`see-popup--${pos}`)
    })
  })

  describe('插槽', () => {
    it('默认插槽内容应被渲染', async () => {
      document.body.innerHTML = ''
      trackedMount(SeePopup, {
        props: { show: true },
        slots: { default: '<text class="my-slot">弹层内容</text>' },
        attachTo: document.body
      })
      await nextTick()
      expect(document.body.querySelector('.my-slot')).not.toBeNull()
      expect(document.body.innerHTML).toContain('弹层内容')
    })
  })

  describe('v-model 与事件', () => {
    it('上次打开的遮罩异步确认不能关掉重新打开的弹层', async () => {
      let accept!: (ok: boolean) => void
      const beforeClose = () => new Promise<boolean>((resolve) => (accept = resolve))
      const popup = trackedMount(SeePopup, { props: { show: true, beforeClose } })
      document.querySelector<HTMLElement>('.see-popup__overlay')!.click()
      await popup.setProps({ show: false })
      await popup.setProps({ show: true })
      accept(true)
      await nextTick()
      expect(popup.emitted('onClose')).toHaveLength(1)
    })

    it('点击遮罩应 emit update:show false', async () => {
      const wrapper = trackedMount(SeePopup, {
        props: { show: true, isOverlay: true, isCloseOnClickOverlay: true }
      })
      await nextTick()
      // Teleport 到 body，需从 document 查找遮罩
      const overlay = document.body.querySelector('.see-popup__overlay') as HTMLElement | null
      expect(overlay).not.toBeNull()
      overlay!.dispatchEvent(new MouseEvent('click', { bubbles: true }))
      // emit 链路：update:show false（可能延迟）
      await new Promise((r) => setTimeout(r, 350))
      const emitted = wrapper.emitted('update:show')
      expect(emitted).toBeTruthy()
      expect(emitted![emitted!.length - 1]).toEqual([false])
    })

    it('isCloseOnClickOverlay=false 时点击遮罩不应关闭', async () => {
      const wrapper = trackedMount(SeePopup, {
        props: { show: true, isOverlay: true, isCloseOnClickOverlay: false }
      })
      await nextTick()
      const overlay = wrapper.find('.see-popup__overlay')
      if (overlay.exists()) {
        await overlay.trigger('click')
        await new Promise((r) => setTimeout(r, 50))
        const emitted = wrapper.emitted('update:show')
        const last = emitted ? emitted[emitted.length - 1] : undefined
        expect(last === undefined || last[0] === true).toBe(true)
      }
    })
  })

  describe('Expose 方法（regression: P0-9 命令式 API 同步 v-model）', () => {
    it('暴露 open/close 方法', () => {
      const wrapper = mount(SeePopup)
      const vm = wrapper.vm as any
      expect(typeof vm.open).toBe('function')
      expect(typeof vm.close).toBe('function')
    })

    it('[修复后通过] 调用命令式 open() 后，update:show 应同步为 true（regression: P0-9）', async () => {
      const wrapper = trackedMount(SeePopup, { props: { show: false } })
      const vm = wrapper.vm as any
      vm.open()
      await nextTick()
      // 修复后预期：emit('update:show', true)
      const emitted = wrapper.emitted('update:show')
      // 当前实现未必同步，此断言标识修复目标
      expect(emitted?.some((e: any) => e[0] === true)).toBe(true) // regression: P0-9
    })
  })

  describe('滚动锁泄漏（regression: P0-4 快速切换不应让 body 永久 fixed）', () => {
    it('与其它使用 useLockScroll 的组件共享锁，最后关闭时还原之前的页面', async () => {
      document.body.style.overflow = 'auto'
      document.documentElement.scrollTop = 125
      const popup = trackedMount(SeePopup, { props: { show: true } })
      const other = trackedMount({
        setup() {
          useLockScroll(ref(true))
          return () => null
        }
      })
      popup.unmount()
      expect(document.body.style.overflow).toBe('hidden')
      other.unmount()
      expect(document.body.style.overflow).toBe('auto')
      expect(document.documentElement.scrollTop).toBe(125)
      document.documentElement.scrollTop = 0
    })

    it('打开时可以动态切换 isLockScroll', async () => {
      const popup = trackedMount(SeePopup, { props: { show: true, isLockScroll: false } })
      expect(document.body.style.overflow).toBe('')
      await popup.setProps({ isLockScroll: true })
      expect(document.body.style.overflow).toBe('hidden')
      await popup.setProps({ isLockScroll: false })
      expect(document.body.style.overflow).toBe('')
    })

    it('从页面分离的弹层不能截获可见弹层的 Escape', async () => {
      const visible = trackedMount(SeePopup, { props: { show: true, zIndex: 2000 } })
      const detached = trackedMount(SeePopup, { props: { show: true, zIndex: 3000 } })
      await nextTick()
      const dialogs = document.querySelectorAll('.see-popup')
      dialogs[1].remove()
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }))
      expect(detached.emitted('onClose')).toBeUndefined()
      expect(visible.emitted('onClose')).toHaveLength(1)
    })

    it('相同层级按画面顺序处理 Escape，即使两个已挂载的弹窗按相反顺序打开', async () => {
      const first = trackedMount(SeePopup, { props: { show: false, title: 'first' } })
      const last = trackedMount(SeePopup, { props: { show: false, title: 'last' } })
      await last.setProps({ show: true })
      await first.setProps({ show: true })
      const dialogs = document.querySelectorAll<HTMLElement>('.see-popup')
      expect(dialogs[0].style.zIndex).toBe(dialogs[1].style.zIndex)
      expect(dialogs[1].querySelector('[role=dialog]')?.getAttribute('aria-label')).toBe('last')
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }))
      expect(first.emitted('onClose')).toBeUndefined()
      expect(last.emitted('onClose')).toHaveLength(1)
    })

    it('只让最上层弹窗处理 Escape，禁止返回时不穿透到下层', async () => {
      const top = trackedMount(SeePopup, { props: { show: true, zIndex: 2000, isCloseOnPressBack: false } })
      const lower = trackedMount(SeePopup, { props: { show: true, zIndex: 1000 } })
      const escape = () => document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }))
      escape()
      expect(lower.emitted('onClose')).toBeUndefined()
      expect(top.emitted('onClose')).toBeUndefined()
      await top.setProps({ isCloseOnPressBack: true })
      escape()
      escape()
      expect(top.emitted('onClose')).toHaveLength(1)
      expect(lower.emitted('onClose')).toBeUndefined()
      top.unmount()
      escape()
      expect(lower.emitted('onClose')).toHaveLength(1)
    })

    it('[修复后通过] 单次 open→close 后 body 应解锁', async () => {
      document.body.removeAttribute('style')
      const wrapper = trackedMount(SeePopup, { props: { show: false, isLockScroll: true } })

      await wrapper.setProps({ show: true })
      await nextTick()
      expect(document.body.style.overflow).toBe('hidden')

      // 通过 update:show 事件确认 close 动画完成
      await wrapper.setProps({ show: false })
      // 等待足够长的时间让 close 动画完成
      await new Promise((r) => setTimeout(r, 600))
      await nextTick()

      // 验证 close 流程完整执行（包括 timer 回调）
      expect(wrapper.emitted('onClosed')).toBeTruthy()
      // body 应解锁
      expect(document.body.style.overflow).toBe('')
      expect(document.body.style.position).toBe('')
    })

    it('[修复后通过] 快速 open→close→open→close 不应泄漏 lock 计数', async () => {
      document.body.removeAttribute('style')
      const wrapper = trackedMount(SeePopup, { props: { show: false, isLockScroll: true } })

      for (let i = 0; i < 3; i++) {
        await wrapper.setProps({ show: true })
        await nextTick()
        await new Promise((r) => setTimeout(r, 10))
        await wrapper.setProps({ show: false })
        await nextTick()
        await new Promise((r) => setTimeout(r, 500))
      }

      expect(document.body.style.overflow).toBe('')
      expect(document.body.style.position).toBe('')
    })

    it('未曾打开的弹窗卸载时，不应误解锁另一个已打开弹窗的全局滚动锁', async () => {
      document.body.removeAttribute('style')
      const openPopup = trackedMount(SeePopup, { props: { show: true, isLockScroll: true }, attachTo: document.body })
      await nextTick()
      expect(document.body.style.overflow).toBe('hidden')

      // 挂载并卸载一个从未打开过的弹窗
      const closedPopup = mount(SeePopup, { props: { show: false, isLockScroll: true } })
      await nextTick()
      closedPopup.unmount()

      // 已打开的弹窗仍应持有滚动锁
      expect(document.body.style.overflow).toBe('hidden')
      expect(document.body.style.position).toBe('fixed')

      // 关闭原弹窗后应正常解锁
      await openPopup.setProps({ show: false })
      await new Promise((r) => setTimeout(r, 400))
      await nextTick()
      expect(document.body.style.overflow).toBe('')
      expect(document.body.style.position).toBe('')
    })
  })
})
