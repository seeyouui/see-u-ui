/**
 * SeeCheckButton 微信小程序（MP-WEIXIN）专项测试
 * 验证小程序端单选 / 多选切换、max 限制、禁用、tabindex、aria-pressed、
 * 非数组 options、null 选项、非数组 modelValue，以及键盘处理仅在 H5 生效
 */
import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import SeeCheckButton from '../../uni_modules/see-u-ui/components/see-check-button/see-check-button.vue'

const opts = [
  { value: 'a', label: 'A' },
  { value: 'b', label: 'B' },
  { value: 'c', label: 'C', isDisabled: true }
]
const itemsOf = (w: ReturnType<typeof mount>) => w.findAll('.see-check-button__item')

describe('SeeCheckButton (MP-WEIXIN)', () => {
  it('单选点击切换并再次点击取消', async () => {
    const w = mount(SeeCheckButton, { props: { modelValue: 'a', options: opts } })
    await itemsOf(w)[1].trigger('tap')
    expect(w.emitted('update:modelValue')?.[0]).toEqual(['b'])
    await itemsOf(w)[0].trigger('tap')
    expect(w.emitted('update:modelValue')?.[1]).toEqual([undefined])
  })

  it('多选达到 max 后不能继续添加，但可以取消已选项', async () => {
    const w = mount(SeeCheckButton, { props: { modelValue: ['a', 'b'], options: opts, isMultiple: true, max: 2 } })
    await itemsOf(w)[2].trigger('tap')
    expect(w.emitted('update:modelValue')).toBeUndefined()
    await itemsOf(w)[0].trigger('tap')
    expect(w.emitted('update:modelValue')?.[0]).toEqual([['b']])
  })

  it('可用按钮可聚焦，禁用按钮与禁用组移出 Tab 顺序', () => {
    const w = mount(SeeCheckButton, { props: { options: opts } })
    expect(itemsOf(w).map((i) => i.attributes('tabindex'))).toEqual(['0', '0', '-1'])
    expect(itemsOf(w).map((i) => i.attributes('aria-disabled'))).toEqual(['false', 'false', 'true'])
    const d = mount(SeeCheckButton, { props: { options: opts, isDisabled: true } })
    expect(itemsOf(d).every((i) => i.attributes('tabindex') === '-1')).toBe(true)
  })

  it('options 非数组时渲染为空', () => {
    for (const bad of [null, 'abc']) {
      const w = mount(SeeCheckButton, { props: { options: bad as any } })
      expect(itemsOf(w)).toHaveLength(0)
    }
  })

  it('options 中含 null 时不报错并隐藏该项', () => {
    const w = mount(SeeCheckButton, { props: { options: [opts[0], null, opts[1]] as any } })
    expect(itemsOf(w)).toHaveLength(2)
  })

  it('多选时标量 modelValue 视为选中一项并保留', async () => {
    const w = mount(SeeCheckButton, { props: { options: opts, isMultiple: true, modelValue: 'a' as any } })
    expect(itemsOf(w)[0].attributes('aria-pressed')).toBe('true')
    await itemsOf(w)[1].trigger('tap')
    expect(w.emitted('update:modelValue')?.[0]).toEqual([['a', 'b']])
  })

  it('小程序端不处理键盘事件', async () => {
    const w = mount(SeeCheckButton, { props: { options: opts } })
    await itemsOf(w)[0].trigger('keydown', { key: 'Enter' })
    expect(w.emitted('update:modelValue')).toBeUndefined()
  })
})
