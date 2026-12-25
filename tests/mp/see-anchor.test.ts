/**
 * SeeAnchor 微信小程序（MP-WEIXIN）专项测试
 * 验证小程序分支根据 scrollTop 属性与页面滚动查询锚点位置并更新激活项、
 * 忽略过期或卸载后的查询回调、offsetTop 参与判断，以及锚点项可聚焦
 */
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { mount } from '@vue/test-utils'
import { nextTick } from 'vue'
import SeeAnchor from '../../uni_modules/see-u-ui/components/see-anchor/see-anchor.vue'

const triggerPageScroll = (scrollTop: number) => (globalThis as any).__triggerPageScroll(scrollTop)

const items = [
  { href: '#a', title: 'A' },
  { href: '#b', title: 'B' },
  { href: '#c', title: 'C' }
]

describe('SeeAnchor (MP-WEIXIN)', () => {
  /** 各锚点元素相对视口的 top */
  let tops: Record<string, number | null> = {}
  let deferred: Array<() => void> | null = null
  const g = globalThis as any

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
        const res = sels.map((sel) => {
          const top = tops[sel.slice(1)]
          return top === null || top === undefined ? null : { top, left: 0, width: 300, height: 200 }
        })
        sels.length = 0
        if (deferred) deferred.push(() => cb(res))
        else cb(res)
      }
    }
    return q
  }

  const flush = async () => {
    vi.advanceTimersByTime(40)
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

  const activeText = (w: any) => (w.find('.see-anchor__item--active').exists() ? w.find('.see-anchor__item--active').text() : '')

  beforeEach(() => {
    vi.useFakeTimers()
    tops = { a: 0, b: 400, c: 800 }
    deferred = null
    g.__pageScrollHandlers?.clear()
    vi.stubGlobal('uni', {
      createSelectorQuery: vi.fn(makeQuery),
      pageScrollTo: vi.fn()
    })
  })

  afterEach(() => {
    vi.unstubAllGlobals()
    vi.useRealTimers()
  })

  it('scrollTop 属性变化后按锚点位置更新激活项', async () => {
    const w = mount(SeeAnchor, { props: { items, scrollTop: 0 } })
    await flush()
    expect(activeText(w)).toBe('A')
    tops = { a: -500, b: -100, c: 300 }
    await w.setProps({ scrollTop: 500 })
    await flush()
    expect(activeText(w)).toBe('B')
    expect(w.emitted('onChange')?.at(-1)?.[0]).toBe('b')
    expect(w.emitted('update:modelValue')?.at(-1)?.[0]).toBe('b')
    tops = { a: -900, b: -500, c: -20 }
    await w.setProps({ scrollTop: 900 })
    await flush()
    expect(activeText(w)).toBe('C')
    w.unmount()
  })

  it('挂载时已传入 scrollTop 也会计算激活项', async () => {
    tops = { a: -500, b: -100, c: 300 }
    const w = mount(SeeAnchor, { props: { items, scrollTop: 500 } })
    await flush()
    expect(activeText(w)).toBe('B')
    w.unmount()
  })

  it('页面滚动时更新激活项', async () => {
    const w = mount(SeeAnchor, { props: { items } })
    await flush()
    tops = { a: -900, b: -500, c: -20 }
    triggerPageScroll(900)
    await flush()
    expect(activeText(w)).toBe('C')
    w.unmount()
  })

  it('offsetTop 参与激活判断', async () => {
    tops = { a: -300, b: 40, c: 500 }
    const w = mount(SeeAnchor, { props: { items, offsetTop: 50 } })
    await flush()
    triggerPageScroll(300)
    await flush()
    expect(activeText(w)).toBe('B')
    w.unmount()
  })

  it('较早发出的查询晚返回时不会覆盖较新的结果', async () => {
    const w = mount(SeeAnchor, { props: { items } })
    await flush()
    deferred = []
    tops = { a: -500, b: -100, c: 300 }
    await w.setProps({ scrollTop: 500 })
    await flush()
    const staleTops = { ...tops }
    tops = { a: -900, b: -500, c: -20 }
    await w.setProps({ scrollTop: 900 })
    await flush()
    const list = deferred || []
    deferred = null
    // 新查询先返回，旧查询后返回
    list[1]?.()
    await nextTick()
    expect(activeText(w)).toBe('C')
    // 旧查询的结果对应 B
    void staleTops
    const oldCb = list[0]
    tops = { a: -500, b: -100, c: 300 }
    oldCb?.()
    await nextTick()
    expect(activeText(w)).toBe('C')
    w.unmount()
  })

  it('卸载后返回的查询结果不会再触发事件', async () => {
    const w = mount(SeeAnchor, { props: { items } })
    await flush()
    deferred = []
    tops = { a: -900, b: -500, c: -20 }
    await w.setProps({ scrollTop: 900 })
    await flush()
    const before = w.emitted('onChange')?.length || 0
    w.unmount()
    await runDeferred()
    expect(w.emitted('onChange')?.length || 0).toBe(before)
  })

  it('卸载后待执行的滚动帧不会再发起查询', async () => {
    const w = mount(SeeAnchor, { props: { items } })
    await flush()
    const calls = (uni.createSelectorQuery as any).mock.calls.length
    await w.setProps({ scrollTop: 300 })
    w.unmount()
    await flush()
    expect((uni.createSelectorQuery as any).mock.calls.length).toBe(calls)
  })

  it('查询不到任何锚点元素时保持当前激活项', async () => {
    const w = mount(SeeAnchor, { props: { items } })
    await flush()
    tops = { a: null, b: null, c: null }
    await w.setProps({ scrollTop: 500 })
    await flush()
    expect(activeText(w)).toBe('A')
    w.unmount()
  })

  it('锚点项可聚焦', () => {
    const w = mount(SeeAnchor, { props: { items } })
    for (const item of w.findAll('.see-anchor__item')) {
      expect(item.attributes('tabindex')).toBe('0')
      expect(item.attributes('role')).toBe('link')
    }
    w.unmount()
  })
})
