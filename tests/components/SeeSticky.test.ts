import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { mount } from '@vue/test-utils'
import { nextTick } from 'vue'
import SeeSticky from '../../uni_modules/see-u-ui/components/see-sticky/see-sticky.vue'

describe('SeeSticky', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    // @ts-expect-error uni mock
    globalThis.uni = {
      createSelectorQuery: () => {
        const rects: any[] = []
        const q: any = {
          in() {
            return q
          },
          select(sel: string) {
            q._sel = sel
            return q
          },
          boundingClientRect() {
            if (String(q._sel).includes('placeholder')) {
              rects.push({ top: -10, bottom: 30, left: 12, width: 300, height: 40 })
            } else if (String(q._sel).includes('see-sticky') && !String(q._sel).includes('placeholder')) {
              rects.push({ top: -10, bottom: 30, left: 12, width: 300, height: 40 })
            } else {
              rects.push({ top: -20, bottom: 200, left: 0, width: 375, height: 220 })
            }
            return q
          },
          exec(cb: (res: any) => void) {
            cb([...rects])
            rects.length = 0
          }
        }
        return q
      }
    }
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('renders placeholder and content', () => {
    const wrapper = mount(SeeSticky, { slots: { default: () => 'Sticky' } })
    expect(wrapper.find('.see-sticky__placeholder').exists()).toBe(true)
    expect(wrapper.text()).toContain('Sticky')
  })

  it('exposes check()', () => {
    const wrapper = mount(SeeSticky)
    const vm = wrapper.vm as unknown as { check: (n?: number) => void }
    expect(typeof vm.check).toBe('function')
  })

  it('becomes fixed when placeholder above offsetTop', async () => {
    const wrapper = mount(SeeSticky, { props: { offsetTop: 0 } })
    const vm = wrapper.vm as unknown as { check: (n?: number) => void }
    vm.check(80)
    await nextTick()
    vi.runAllTimers()
    await nextTick()
    // allow promise microtasks from measureRects
    await Promise.resolve()
    await nextTick()
    expect(wrapper.find('.see-sticky--fixed').exists()).toBe(true)
  })

  it('does not fix when disabled', async () => {
    const wrapper = mount(SeeSticky, { props: { isEnabled: false } })
    const vm = wrapper.vm as unknown as { check: (n?: number) => void }
    vm.check(80)
    await nextTick()
    vi.runAllTimers()
    await Promise.resolve()
    await nextTick()
    expect(wrapper.find('.see-sticky--fixed').exists()).toBe(false)
  })

  it('reacts to scrollTop prop', async () => {
    const wrapper = mount(SeeSticky, { props: { scrollTop: 0 } })
    await wrapper.setProps({ scrollTop: 120 })
    await nextTick()
    vi.runAllTimers()
    await Promise.resolve()
    await nextTick()
    expect(wrapper.find('.see-sticky--fixed').exists()).toBe(true)
  })
})

describe('SeeSticky lifecycle and edge cases', () => {
  let placeholderTop = -10
  let deferred: Array<() => void> | null = null

  const makeQuery = () => {
    const sels: string[] = []
    const q: any = {
      in() {
        return q
      },
      select(sel: string) {
        sels.push(sel)
        return q
      },
      boundingClientRect() {
        return q
      },
      exec(cb: (res: any) => void) {
        const res = sels.map(() => ({ top: placeholderTop, bottom: placeholderTop + 40, left: 12, width: 300, height: 40 }))
        sels.length = 0
        if (deferred) deferred.push(() => cb(res))
        else cb(res)
      }
    }
    return q
  }

  const flush = async () => {
    vi.runAllTimers()
    await Promise.resolve()
    await nextTick()
    await Promise.resolve()
    await nextTick()
  }

  beforeEach(() => {
    vi.useFakeTimers()
    placeholderTop = -10
    deferred = null
    // @ts-expect-error uni mock
    globalThis.uni = { createSelectorQuery: makeQuery }
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  const fixedTop = (w: ReturnType<typeof mount>) => w.find('.see-sticky').attributes('style') || ''

  it('updates fixed top when offsetTop changes', async () => {
    const w = mount(SeeSticky, { props: { offsetTop: 0 } })
    ;(w.vm as any).check(80)
    await flush()
    expect(w.find('.see-sticky--fixed').exists()).toBe(true)
    await w.setProps({ offsetTop: 20 })
    await flush()
    expect(fixedTop(w)).toContain('top: 20px')
    w.unmount()
  })

  it('re-measures with the latest scroll position that arrived during a pending measure', async () => {
    deferred = []
    placeholderTop = 10
    const w = mount(SeeSticky, { props: { offsetTop: 0 } })
    const vm = w.vm as any
    vm.check(0)
    vi.runAllTimers()
    expect(deferred.length).toBe(1)
    // 第一次测量尚未返回时又滚动到吸顶位置
    placeholderTop = -10
    vm.check(50)
    deferred.shift()!()
    await flush()
    expect(deferred.length).toBe(1)
    deferred.shift()!()
    await flush()
    expect(w.find('.see-sticky--fixed').exists()).toBe(true)
    expect(w.emitted('onScroll')?.at(-1)?.[0]).toEqual({ isFixed: true, scrollTop: 50 })
    w.unmount()
  })

  it('cancels the pending scroll frame on unmount', async () => {
    const w = mount(SeeSticky)
    ;(w.vm as any).check(80)
    const cancel = vi.spyOn(globalThis, 'cancelAnimationFrame')
    w.unmount()
    expect(cancel).toHaveBeenCalled()
    cancel.mockRestore()
  })

  it('removes the H5 window scroll listener on unmount', () => {
    const remove = vi.spyOn(window, 'removeEventListener')
    const w = mount(SeeSticky)
    w.unmount()
    expect(remove.mock.calls.map((c) => c[0])).toContain('scroll')
    remove.mockRestore()
  })
})
