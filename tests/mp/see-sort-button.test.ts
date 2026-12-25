/**
 * SeeSortButton 微信小程序（MP-WEIXIN）专项测试
 * 验证小程序端点击循环切换、禁用状态、tabindex、非法 modelValue，以及键盘处理仅在 H5 生效
 */
import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import { nextTick } from 'vue'
import SeeSortButton from '../../uni_modules/see-u-ui/components/see-sort-button/see-sort-button.vue'

describe('SeeSortButton (MP-WEIXIN)', () => {
  it('点击按 未排序 -> 升序 -> 降序 -> 未排序 循环', async () => {
    const w = mount(SeeSortButton, { props: { title: '价格', modelValue: '' } })
    await w.trigger('tap')
    expect(w.emitted('update:modelValue')?.[0]).toEqual(['asc'])
    await w.setProps({ modelValue: 'desc' })
    await w.trigger('tap')
    expect(w.emitted('update:modelValue')?.[1]).toEqual([''])
  })

  it('禁用时点击不触发事件', async () => {
    const w = mount(SeeSortButton, { props: { title: '价格', isDisabled: true } })
    await w.trigger('tap')
    expect(w.emitted('update:modelValue')).toBeUndefined()
  })

  it('可聚焦，禁用时移出 Tab 顺序', () => {
    expect(mount(SeeSortButton).attributes('tabindex')).toBe('0')
    const d = mount(SeeSortButton, { props: { isDisabled: true } })
    expect(d.attributes('tabindex')).toBe('-1')
    expect(d.attributes('aria-disabled')).toBe('true')
  })

  it('modelValue 非法时按未排序处理，点击后切换为升序', async () => {
    for (const bad of ['foo', 'ASC', 1]) {
      const w = mount(SeeSortButton, { props: { title: '价格', modelValue: bad } as any })
      expect(w.attributes('aria-sort')).toBe('none')
      expect(w.classes()).not.toContain('is-active')
      await w.trigger('tap')
      expect(w.emitted('update:modelValue')?.[0]).toEqual(['asc'])
    }
  })

  it('小程序端不处理键盘事件', async () => {
    const w = mount(SeeSortButton, { props: { title: '价格' } })
    w.element.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }))
    await nextTick()
    expect(w.emitted('update:modelValue')).toBeUndefined()
  })
})
