/**
 * SeeTabs 微信小程序（MP-WEIXIN）专项测试
 * 验证小程序非 H5 分支下的 pane 属性更新顺序、移除激活标签后的选择、
 * 限定作用域的 selector query 测量指示器、scroll-view 滚动偏移修正与卸载清理
 */
import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import { defineComponent, h, nextTick, ref } from 'vue'
import SeeTabs from '../../uni_modules/see-u-ui/components/see-tabs/see-tabs.vue'
import SeeTabPane from '../../uni_modules/see-u-ui/components/see-tab-pane/see-tab-pane.vue'

type Cfg = { name: string; title: string; isDisabled?: boolean; badge?: number }

const Harness = defineComponent({
  props: {
    modelValue: { type: String, default: 'a' },
    tabsProps: { type: Object, default: () => ({}) },
    panes: {
      type: Array as () => Cfg[],
      default: () => [
        { name: 'a', title: 'A' },
        { name: 'b', title: 'B' },
        { name: 'c', title: 'C' }
      ]
    }
  },
  setup(props, { expose }) {
    const active = ref(props.modelValue)
    const tabsRef = ref()
    expose({
      removeTab: (n: string) => tabsRef.value?.removeTab(n),
      getActive: () => active.value
    })
    return () =>
      h(
        SeeTabs,
        {
          ref: tabsRef,
          modelValue: active.value,
          'onUpdate:modelValue': (v: string) => (active.value = v),
          ...props.tabsProps
        },
        () => props.panes.map((c) => h(SeeTabPane, { name: c.name, title: c.title, isDisabled: c.isDisabled, badge: c.badge }))
      )
  }
})

const order = (w: ReturnType<typeof mount>) => w.findAll('.see-tabs__tab').map((t) => t.find('.see-tabs__tab-text').text())
const activeText = (w: ReturnType<typeof mount>) => {
  const a = w.find('.see-tabs__tab--active')
  return a.exists() ? a.find('.see-tabs__tab-text').text() : ''
}
const wait = (ms = 40) => new Promise((r) => setTimeout(r, ms))

/** 模拟小程序 selector query：记录 in() 作用域，并按选择器返回矩形 */
function stubQuery(rects: Record<string, unknown>, log: string[]) {
  const q: any = {
    _sel: [] as string[],
    in: (scope: unknown) => {
      log.push(scope ? 'in:scope' : 'in:empty')
      return q
    },
    selectAll: (s: string) => {
      q._sel.push(s)
      return q
    },
    select: (s: string) => {
      q._sel.push(s)
      return q
    },
    boundingClientRect: () => q,
    exec: (cb: (res: unknown[]) => void) => cb(q._sel.map((s: string) => rects[s]))
  }
  ;(globalThis as any).uni = { ...(globalThis as any).uni, createSelectorQuery: () => q }
  return q
}

async function scrollTo(w: ReturnType<typeof mount>, scrollLeft: number) {
  const el = w.find('.see-tabs__scroll').element
  const ev = new Event('scroll')
  Object.defineProperty(ev, 'detail', { value: { scrollLeft } })
  el.dispatchEvent(ev)
  await nextTick()
}

describe('SeeTabs (MP-WEIXIN)', () => {
  it('点击 tab 切换，动态更新 pane badge 后顺序保持不变', async () => {
    const w = mount(Harness)
    await nextTick()
    await nextTick()
    await w.findAll('.see-tabs__tab')[1].trigger('tap')
    await nextTick()
    expect(activeText(w)).toBe('B')
    await w.setProps({
      panes: [
        { name: 'a', title: 'A' },
        { name: 'b', title: 'B', badge: 2 },
        { name: 'c', title: 'C' }
      ]
    })
    await nextTick()
    await nextTick()
    expect(order(w)).toEqual(['A', 'B', 'C'])
    expect(activeText(w)).toBe('B')
    w.unmount()
  })

  it('移除激活标签时跳过禁用的首个标签', async () => {
    const w = mount(Harness, {
      props: {
        modelValue: 'b',
        panes: [
          { name: 'a', title: 'A', isDisabled: true },
          { name: 'b', title: 'B' },
          { name: 'c', title: 'C' }
        ]
      }
    })
    await nextTick()
    await nextTick()
    ;(w.vm as any).removeTab('b')
    await nextTick()
    await nextTick()
    expect(order(w)).toEqual(['A', 'C'])
    expect(activeText(w)).toBe('C')
    expect((w.vm as any).getActive()).toBe('c')
    w.unmount()
  })

  it('禁用 tab 点击不切换', async () => {
    const w = mount(Harness, {
      props: {
        panes: [
          { name: 'a', title: 'A' },
          { name: 'b', title: 'B', isDisabled: true }
        ]
      }
    })
    await nextTick()
    await nextTick()
    await w.findAll('.see-tabs__tab')[1].trigger('tap')
    await nextTick()
    expect(activeText(w)).toBe('A')
    w.unmount()
  })

  it('通过限定作用域的 selector query 测量 tab，并按 scroll-view 偏移修正指示器', async () => {
    const log: string[] = []
    stubQuery(
      {
        '.see-tabs__tab': [
          { left: 10, width: 100 },
          { left: 110, width: 100 },
          { left: 210, width: 120 }
        ],
        '.see-tabs__nav-inner': { left: 10 }
      },
      log
    )
    const w = mount(Harness, { props: { modelValue: 'b', tabsProps: { isScrollable: true, lineWidth: 40 } } })
    await nextTick()
    await nextTick()
    await wait()
    expect(log).toContain('in:scope')
    // B: left 100 + (100 - 40) / 2 = 130
    expect(w.find('.see-tabs__indicator').attributes('style')).toContain('translateX(130px)')
    await scrollTo(w, 30)
    await wait()
    expect(w.find('.see-tabs__indicator').attributes('style')).toContain('translateX(100px)')
    w.unmount()
  })

  it('滚动后立即卸载不会因待执行帧报错', async () => {
    const log: string[] = []
    stubQuery({ '.see-tabs__tab': [{ left: 0, width: 100 }], '.see-tabs__nav-inner': { left: 0 } }, log)
    const w = mount(Harness, { props: { tabsProps: { isScrollable: true } } })
    await nextTick()
    await nextTick()
    await scrollTo(w, 50)
    w.unmount()
    await wait()
    await nextTick()
  })
})
