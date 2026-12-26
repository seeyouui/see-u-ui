import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { ref, defineComponent, h, effectScope } from 'vue'
import { mount, enableAutoUnmount } from '@vue/test-utils'
import { useLockScroll, resetLockScroll } from '../../uni_modules/see-u-ui/utils/hooks/useLockScroll'

/**
 * useLockScroll 单元测试
 * 涵盖：基础锁/解锁、多实例锁计数、resetLockScroll 与新锁不互相干扰
 */

const mountWithLock = (locked: any) => {
  const Comp = defineComponent({
    setup() {
      const api = useLockScroll(locked)
      return () => h('div', { class: 'host' }, [api.locked.value ? 'locked' : 'unlocked'])
    }
  })
  return mount(Comp)
}

// 每个 test 自动 unmount，避免实例堆积影响下一个 test
enableAutoUnmount(afterEach)

const cleanBody = () => {
  document.body.removeAttribute('style')
}

const isUnlocked = () => {
  const p = document.body.style.position
  return p === '' || p === undefined || !document.body.hasAttribute('style') || p !== 'fixed'
}

describe('useLockScroll', () => {
  beforeEach(() => {
    resetLockScroll()
    cleanBody()
  })

  afterEach(() => {
    resetLockScroll()
    cleanBody()
  })

  it('isLocked=true 时立即锁定 body', () => {
    const locked = ref(true)
    mountWithLock(locked)
    expect(document.body.style.position).toBe('fixed')
  })

  it('isLocked 由 true 切回 false 时解锁', async () => {
    const locked = ref(true)
    const wrapper = mountWithLock(locked)
    expect(document.body.style.position).toBe('fixed')
    locked.value = false
    await wrapper.vm.$nextTick()
    await Promise.resolve()
    expect(isUnlocked()).toBe(true)
  })

  it('多实例锁应保持 body 一直锁住直到全部解锁', async () => {
    const a = ref(true)
    const b = ref(true)
    const wA = mountWithLock(a)
    const wB = mountWithLock(b)
    a.value = false
    await wA.vm.$nextTick()
    expect(document.body.style.position).toBe('fixed')
    b.value = false
    await wB.vm.$nextTick()
    await Promise.resolve()
    expect(isUnlocked()).toBe(true)
  })

  it('组件卸载时自动解锁', async () => {
    const locked = ref(true)
    const wrapper = mountWithLock(locked)
    expect(document.body.style.position).toBe('fixed')
    wrapper.unmount()
    await Promise.resolve()
    expect(isUnlocked()).toBe(true)
  })

  it('resetLockScroll 不应破坏后续新锁的工作（regression: P2 useLockScroll reset）', async () => {
    const a = ref(true)
    const previous = mountWithLock(a)
    resetLockScroll()
    expect(isUnlocked()).toBe(true)

    const b = ref(true)
    mountWithLock(b)
    previous.unmount()
    expect(document.body.style.position).toBe('fixed')
  })

  it('解锁还原原有行内样式及优先级，保留锁定期间其他属性的变化', () => {
    const style = document.body.style
    style.cssText = 'position: relative; top: 7px; width: 92% !important; overflow: auto'
    const wrapper = mountWithLock(ref(true))
    style.color = 'red'
    wrapper.unmount()
    expect(style.position).toBe('relative')
    expect(style.top).toBe('7px')
    expect(style.width).toBe('92%')
    expect(style.getPropertyPriority('width')).toBe('important')
    expect(style.overflow).toBe('auto')
    expect(style.color).toBe('red')
  })

  it('手动重置只还原行内样式，不改变新页面的滚动位置', () => {
    document.body.style.overflow = 'auto'
    document.documentElement.scrollTop = 120
    const wrapper = mountWithLock(ref(true))
    document.documentElement.scrollTop = 47
    resetLockScroll()
    wrapper.unmount()
    expect(document.body.style.overflow).toBe('auto')
    expect(document.documentElement.scrollTop).toBe(47)
    document.documentElement.scrollTop = 0
  })

  describe('非 H5 环境（无 document）', () => {
    afterEach(() => {
      vi.unstubAllGlobals()
    })

    it('resetLockScroll 不应抛错', () => {
      vi.stubGlobal('document', undefined)
      expect(() => resetLockScroll()).not.toThrow()
    })

    it('lock / unlock 不应访问 DOM，且状态正常切换', () => {
      vi.stubGlobal('document', undefined)
      const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
      const scope = effectScope()
      const api = scope.run(() => useLockScroll(ref(true)))!
      expect(api.locked.value).toBe(true)
      expect(() => api.unlock()).not.toThrow()
      expect(api.locked.value).toBe(false)
      scope.stop()
      warn.mockRestore()
    })
  })
})
