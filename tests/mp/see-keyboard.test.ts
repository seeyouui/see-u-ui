/**
 * SeeKeyboard 微信小程序（MP-WEIXIN）专项测试
 * 验证开关动画可打断、长按删除 delay/interval 分句柄清理、卸载清理
 */
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { nextTick } from 'vue'
import { mount } from '@vue/test-utils'
import SeeKeyboard from '../../uni_modules/see-u-ui/components/see-keyboard/see-keyboard.vue'

// KEYBOARD_ANIMATION_DURATION is typically 300 in this component
const ANIM = 300
const LONG_PRESS_DELAY = 500
const LONG_PRESS_INTERVAL = 100

describe('SeeKeyboard (MP-WEIXIN)', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('渲染 dialog 无障碍属性', async () => {
    const wrapper = mount(SeeKeyboard, { props: { modelValue: true, title: '安全键盘' } })
    await nextTick()
    const root = wrapper.find('.see-keyboard')
    expect(root.attributes('role')).toBe('dialog')
    expect(root.attributes('aria-modal')).toBe('true')
    expect(root.attributes('aria-label')).toBe('安全键盘')
  })

  it('打开动画进行中允许立即关闭（不因 isAnimating 锁被吞）', async () => {
    const wrapper = mount(SeeKeyboard, { props: { modelValue: false } })
    await wrapper.setProps({ modelValue: true })
    await nextTick()
    expect(wrapper.find('.see-keyboard').exists()).toBe(true)

    // 动画未结束就关闭
    await wrapper.setProps({ modelValue: false })
    await nextTick()
    expect(wrapper.find('.see-keyboard').exists()).toBe(false)
    expect(wrapper.emitted('onClose')).toBeTruthy()
  })

  it('长按删除在 delay 后开始连续 onDelete，松手后停止', async () => {
    const wrapper = mount(SeeKeyboard, { props: { modelValue: true, type: 'number' } })
    await nextTick()
    const keys = wrapper.findAll('.see-keyboard__key')
    expect(keys.length).toBeGreaterThan(0)
    const target = keys.find((k) => /删除|⌫/i.test(k.text()))
    expect(target).toBeTruthy()

    await target!.trigger('touchstart')
    vi.advanceTimersByTime(LONG_PRESS_DELAY - 10)
    expect(wrapper.emitted('onDelete')).toBeUndefined()

    vi.advanceTimersByTime(20)
    // delay 到达后 interval 首次触发前可能尚未 emit；再推进一个 interval
    vi.advanceTimersByTime(LONG_PRESS_INTERVAL)
    const afterStart = (wrapper.emitted('onDelete') || []).length
    expect(afterStart).toBeGreaterThanOrEqual(1)

    vi.advanceTimersByTime(LONG_PRESS_INTERVAL * 3)
    const during = (wrapper.emitted('onDelete') || []).length
    expect(during).toBeGreaterThan(afterStart)

    await target!.trigger('touchend')
    const afterEnd = (wrapper.emitted('onDelete') || []).length
    vi.advanceTimersByTime(LONG_PRESS_INTERVAL * 5)
    expect((wrapper.emitted('onDelete') || []).length).toBe(afterEnd)
  })

  it('卸载时清理动画与长按删除定时器', async () => {
    const wrapper = mount(SeeKeyboard, { props: { modelValue: true, type: 'number' } })
    await nextTick()
    const keys = wrapper.findAll('.see-keyboard__key')
    await keys[keys.length - 1].trigger('touchstart')
    const deletesBefore = (wrapper.emitted('onDelete') || []).length
    const closesBefore = (wrapper.emitted('onClose') || []).length
    wrapper.unmount()
    vi.advanceTimersByTime(ANIM + LONG_PRESS_DELAY + LONG_PRESS_INTERVAL * 5)
    // 卸载后长按删除/关闭定时器不得再触发 emit
    expect((wrapper.emitted('onDelete') || []).length).toBe(deletesBefore)
    expect((wrapper.emitted('onClose') || []).length).toBe(closesBefore)
  })
})
