/**
 * SeeSwipeAction 微信小程序（MP-WEIXIN）专项测试
 * 验证小程序非 H5 分支（rAF 回退为 setTimeout）下的手势归位、已打开状态继续拖拽、
 * touchcancel、pageX 触点回退、禁用与卸载清理
 */
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { mount } from '@vue/test-utils'
import { nextTick } from 'vue'
import SeeSwipeAction from '../../uni_modules/see-u-ui/components/see-swipe-action/see-swipe-action.vue'

const right = [{ text: '删除', width: 80 }]
const left = [{ text: '置顶', width: 60 }]
const tx = (w: ReturnType<typeof mount>) => w.find('.see-swipe-action__content').attributes('style') || ''
const frame = () => new Promise((r) => setTimeout(r, 40))

async function swipe(
  c: { trigger: (event: string, options?: unknown) => Promise<void> },
  from: number,
  to: number,
  key: 'clientX' | 'pageX' = 'clientX'
) {
  const yKey = key === 'clientX' ? 'clientY' : 'pageY'
  await c.trigger('touchstart', { touches: [{ [key]: from, [yKey]: 10 }] })
  const step = to > from ? 8 : -8
  for (let x = from + step; step > 0 ? x < to : x > to; x += step) {
    await c.trigger('touchmove', { touches: [{ [key]: x, [yKey]: 10 }] })
  }
  await c.trigger('touchmove', { touches: [{ [key]: to, [yKey]: 10 }] })
  await frame()
}

describe('SeeSwipeAction (MP-WEIXIN)', () => {
  beforeEach(() => {
    vi.stubGlobal('uni', {
      $emit: vi.fn(),
      $on: vi.fn(),
      $off: vi.fn(),
      getSystemInfoSync: () => ({ windowWidth: 375, windowHeight: 667 })
    })
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('左滑超过阈值后打开右侧并在未达阈值时回弹到 0', async () => {
    const w = mount(SeeSwipeAction, { props: { rightActions: right } })
    const c = w.find('.see-swipe-action__content')
    await swipe(c, 100, 85)
    await c.trigger('touchend')
    await frame()
    expect(tx(w)).toContain('translateX(0px)')

    await swipe(c, 100, 40)
    await c.trigger('touchend')
    await frame()
    expect(tx(w)).toContain('translateX(-80px)')
    expect(w.emitted('onOpen')).toEqual([['right']])
    w.unmount()
  })

  it('仅提供 pageX/pageY 的触点也能正常滑动', async () => {
    const w = mount(SeeSwipeAction, { props: { rightActions: right } })
    const c = w.find('.see-swipe-action__content')
    await swipe(c, 100, 30, 'pageX')
    expect(tx(w)).toContain('translateX(-70px)')
    await c.trigger('touchend')
    await frame()
    expect(tx(w)).toContain('translateX(-80px)')
    w.unmount()
  })

  it('右侧已打开时向右拖回按当前位置关闭，不会误开左侧', async () => {
    const w = mount(SeeSwipeAction, { props: { rightActions: right, leftActions: left } })
    const c = w.find('.see-swipe-action__content')
    ;(w.vm as any).open('right')
    await nextTick()
    await swipe(c, 100, 160)
    expect(tx(w)).toContain('translateX(-20px)')
    await c.trigger('touchend')
    await frame()
    expect(tx(w)).toContain('translateX(0px)')
    expect(w.emitted('onOpen')).toEqual([['right']])
    expect(w.emitted('onClose')).toHaveLength(1)
    w.unmount()
  })

  it('touchcancel 后回到手势前的打开状态', async () => {
    const w = mount(SeeSwipeAction, { props: { rightActions: right } })
    const c = w.find('.see-swipe-action__content')
    ;(w.vm as any).open('right')
    await nextTick()
    await swipe(c, 100, 150)
    await c.trigger('touchcancel')
    await frame()
    expect(tx(w)).toContain('translateX(-80px)')
    expect(w.emitted('onClose')).toBeUndefined()
    w.unmount()
  })

  it('空触点事件被忽略，禁用后操作按钮不可点击', async () => {
    const w = mount(SeeSwipeAction, { props: { rightActions: right, isDisabled: true } })
    const c = w.find('.see-swipe-action__content')
    await c.trigger('touchstart', { touches: [] })
    await c.trigger('touchmove', { touches: [] })
    await c.trigger('touchend')
    await frame()
    expect(tx(w)).toContain('translateX(0px)')
    await w.find('.see-swipe-action__btn').trigger('click')
    expect(w.emitted('onClick')).toBeUndefined()
    expect(w.attributes('aria-disabled')).toBe('true')
    w.unmount()
  })

  it('拖拽途中卸载会清理待执行帧', async () => {
    const w = mount(SeeSwipeAction, { props: { rightActions: right } })
    const c = w.find('.see-swipe-action__content')
    await c.trigger('touchstart', { touches: [{ clientX: 100, clientY: 10 }] })
    await c.trigger('touchmove', { touches: [{ clientX: 20, clientY: 10 }] })
    w.unmount()
    await frame()
    expect(w.emitted('onOpen')).toBeUndefined()
  })
})
