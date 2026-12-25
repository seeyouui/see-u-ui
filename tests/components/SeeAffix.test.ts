import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { mount } from '@vue/test-utils'
import { nextTick } from 'vue'
import SeeAffix from '../../uni_modules/see-u-ui/components/see-affix/see-affix.vue'

describe('SeeAffix', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    Object.defineProperty(window, 'innerHeight', { value: 667, writable: true, configurable: true })
    // @ts-expect-error uni mock
    globalThis.uni = {
      getSystemInfoSync: () => ({ windowHeight: 667, screenHeight: 667 }),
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
            } else if (String(q._sel).includes('see-affix') && !String(q._sel).includes('placeholder')) {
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
    const wrapper = mount(SeeAffix, { slots: { default: () => 'Affix' } })
    expect(wrapper.find('.see-affix__placeholder').exists()).toBe(true)
    expect(wrapper.text()).toContain('Affix')
  })

  it('exposes check()', () => {
    const wrapper = mount(SeeAffix)
    const vm = wrapper.vm as unknown as { check: (n?: number) => void }
    expect(typeof vm.check).toBe('function')
  })

  it('becomes fixed at top when placeholder above offsetTop', async () => {
    const wrapper = mount(SeeAffix, { props: { offsetTop: 0 } })
    const vm = wrapper.vm as unknown as { check: (n?: number) => void }
    vm.check(80)
    await nextTick()
    vi.runAllTimers()
    await nextTick()
    await Promise.resolve()
    await nextTick()
    expect(wrapper.find('.see-affix--fixed').exists()).toBe(true)
  })

  it('does not fix when disabled', async () => {
    const wrapper = mount(SeeAffix, { props: { isEnabled: false } })
    const vm = wrapper.vm as unknown as { check: (n?: number) => void }
    vm.check(80)
    await nextTick()
    vi.runAllTimers()
    await Promise.resolve()
    await nextTick()
    expect(wrapper.find('.see-affix--fixed').exists()).toBe(false)
  })

  it('emits onChange when fixed state flips', async () => {
    const wrapper = mount(SeeAffix, { props: { offsetTop: 0 } })
    const vm = wrapper.vm as unknown as { check: (n?: number) => void }
    vm.check(80)
    await nextTick()
    vi.runAllTimers()
    await Promise.resolve()
    await nextTick()
    expect(wrapper.emitted('onChange')).toBeTruthy()
    expect(wrapper.emitted('onChange')![0]).toEqual([true])
  })

  it('uses bottom mode when offsetBottom is set', async () => {
    // placeholder bottom 700 > 667 - 0 → fixed bottom
    // @ts-expect-error uni mock override
    globalThis.uni.createSelectorQuery = () => {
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
            rects.push({ top: 660, bottom: 700, left: 12, width: 300, height: 40 })
          } else {
            rects.push({ top: 660, bottom: 700, left: 12, width: 300, height: 40 })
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

    const wrapper = mount(SeeAffix, { props: { offsetBottom: 0 } })
    const vm = wrapper.vm as unknown as { check: (n?: number) => void }
    vm.check(10)
    await nextTick()
    vi.runAllTimers()
    await Promise.resolve()
    await nextTick()
    expect(wrapper.find('.see-affix--fixed').exists()).toBe(true)
    expect(wrapper.find('.see-affix--bottom').exists()).toBe(true)
  })
})

describe('SeeAffix lifecycle and re-measure', () => {
  let deferred: Array<() => void> | null = null
  let placeholderTop = -10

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
        const res = sels.map((sel) =>
          sel.startsWith('#')
            ? { top: -20, bottom: 200, left: 0, width: 375, height: 220 }
            : { top: placeholderTop, bottom: placeholderTop + 40, left: 12, width: 300, height: 40 }
        )
        sels.length = 0
        if (deferred) deferred.push(() => cb(res))
        else cb(res)
      }
    }
    return q
  }

  const flush = async () => {
    vi.advanceTimersByTime(20)
    await Promise.resolve()
    await nextTick()
    await Promise.resolve()
    await nextTick()
  }

  const runDeferred = async () => {
    const list = deferred || []
    deferred = null
    list.forEach((fn) => fn())
    await Promise.resolve()
    await nextTick()
  }

  beforeEach(() => {
    vi.useFakeTimers()
    deferred = null
    placeholderTop = -10
    // @ts-expect-error uni mock override
    globalThis.uni.createSelectorQuery = makeQuery
  })

  it('cancels the pending scroll frame on unmount', async () => {
    const wrapper = mount(SeeAffix)
    const vm = wrapper.vm as unknown as { check: (n?: number) => void }
    vm.check(80)
    const cancel = vi.spyOn(window, 'cancelAnimationFrame')
    wrapper.unmount()
    expect(cancel).toHaveBeenCalled()
    cancel.mockRestore()
    await flush()
    expect(wrapper.emitted('onScroll')).toBeUndefined()
  })

  it('ignores a measure callback that resolves after unmount', async () => {
    deferred = []
    const onScroll = vi.fn()
    const onChange = vi.fn()
    // 父组件保持挂载，卸载后子组件的 emit 仍能被父级监听记录
    const parent = mount({
      components: { SeeAffix },
      data: () => ({ show: true }),
      methods: { onScroll, onChange },
      template: '<SeeAffix v-if="show" ref="affix" @on-scroll="onScroll" @on-change="onChange" />'
    })
    const child = parent.findComponent(SeeAffix)
    ;(child.vm as unknown as { check: (n?: number) => void }).check(80)
    vi.advanceTimersByTime(20)
    expect(deferred.length).toBe(1)
    await parent.setData({ show: false })
    expect(parent.findComponent(SeeAffix).exists()).toBe(false)
    await runDeferred()
    expect(onScroll).not.toHaveBeenCalled()
    expect(onChange).not.toHaveBeenCalled()
    parent.unmount()
  })

  it('re-measures the latest scroll position that arrived during a pending measure', async () => {
    deferred = []
    placeholderTop = 10
    const wrapper = mount(SeeAffix, { props: { offsetTop: 0 } })
    const vm = wrapper.vm as unknown as { check: (n?: number) => void }
    vm.check(0)
    vi.advanceTimersByTime(20)
    expect(deferred.length).toBe(1)
    placeholderTop = -10
    vm.check(60)
    await runDeferred()
    deferred = []
    await flush()
    expect(deferred.length).toBe(1)
    await runDeferred()
    await flush()
    expect(wrapper.find('.see-affix--fixed').exists()).toBe(true)
    expect(wrapper.emitted('onScroll')?.at(-1)?.[0]).toEqual({ isFixed: true, scrollTop: 60 })
  })

  it('re-measures when offsetTop changes', async () => {
    const wrapper = mount(SeeAffix, { props: { offsetTop: 0 } })
    const vm = wrapper.vm as unknown as { check: (n?: number) => void }
    vm.check(80)
    await flush()
    expect(wrapper.find('.see-affix').attributes('style') || '').toContain('top: 0px')
    await wrapper.setProps({ offsetTop: 16 })
    await flush()
    expect(wrapper.find('.see-affix').attributes('style') || '').toContain('top: 16px')
  })

  it('emits onChange(false) when disabled while fixed', async () => {
    const wrapper = mount(SeeAffix, { props: { offsetTop: 0 } })
    const vm = wrapper.vm as unknown as { check: (n?: number) => void }
    vm.check(80)
    await flush()
    expect(wrapper.find('.see-affix--fixed').exists()).toBe(true)
    await wrapper.setProps({ isEnabled: false })
    await nextTick()
    expect(wrapper.find('.see-affix--fixed').exists()).toBe(false)
    expect(wrapper.emitted('onChange')?.at(-1)).toEqual([false])
  })

  it('removes the window scroll listener on unmount', () => {
    const remove = vi.spyOn(window, 'removeEventListener')
    const wrapper = mount(SeeAffix)
    wrapper.unmount()
    expect(remove.mock.calls.some((c) => c[0] === 'scroll')).toBe(true)
    remove.mockRestore()
  })
})
