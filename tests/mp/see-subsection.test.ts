/**
 * SeeSubsection 微信小程序（MP-WEIXIN）专项测试
 * 验证小程序端点击切换、禁用、tablist / tab 语义、aria 状态、roving tabindex、
 * 非数组 options、null 选项、pill 滑块，以及键盘处理仅在 H5 生效
 */
import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import SeeSubsection from '../../uni_modules/see-u-ui/components/see-subsection/see-subsection.vue'

const opts = [
  { label: 'A', value: 'a' },
  { label: 'B', value: 'b', isDisabled: true },
  { label: 'C', value: 'c' }
]
const itemsOf = (w: ReturnType<typeof mount>) => w.findAll('.see-subsection__item')

describe('SeeSubsection (MP-WEIXIN)', () => {
  it('点击选项触发 update:modelValue / onChange', async () => {
    const w = mount(SeeSubsection, { props: { modelValue: 'a', options: opts } })
    await itemsOf(w)[2].trigger('tap')
    expect(w.emitted('update:modelValue')?.[0]).toEqual(['c'])
    expect(w.emitted('onChange')?.[0]).toEqual(['c', opts[2]])
  })

  it('禁用选项与整体禁用不响应点击', async () => {
    const w = mount(SeeSubsection, { props: { modelValue: 'a', options: opts } })
    await itemsOf(w)[1].trigger('tap')
    expect(w.emitted('onChange')).toBeUndefined()
    const d = mount(SeeSubsection, { props: { modelValue: 'a', options: opts, isDisabled: true } })
    await itemsOf(d)[2].trigger('tap')
    expect(d.emitted('onChange')).toBeUndefined()
  })

  it('提供 tablist / tab 语义、aria-selected、aria-disabled 与 roving tabindex', () => {
    const w = mount(SeeSubsection, { props: { modelValue: 'c', options: opts } })
    expect(w.find('.see-subsection').attributes('role')).toBe('tablist')
    expect(itemsOf(w).map((i) => i.attributes('role'))).toEqual(['tab', 'tab', 'tab'])
    expect(itemsOf(w).map((i) => i.attributes('aria-selected'))).toEqual(['false', 'false', 'true'])
    expect(itemsOf(w).map((i) => i.attributes('aria-disabled'))).toEqual(['false', 'true', 'false'])
    expect(itemsOf(w).map((i) => i.attributes('tabindex'))).toEqual(['-1', '-1', '0'])
  })

  it('options 非数组时渲染为空列表', () => {
    for (const bad of [null, 'abc']) {
      const w = mount(SeeSubsection, { props: { options: bad as any } })
      expect(itemsOf(w)).toHaveLength(0)
    }
  })

  it('options 中含 null 时不报错并隐藏该项', () => {
    const w = mount(SeeSubsection, { props: { modelValue: 'a', options: [opts[0], null, opts[2]] as any } })
    expect(itemsOf(w)).toHaveLength(2)
  })

  it('pill 滑块按可见选项等分', () => {
    const w = mount(SeeSubsection, { props: { modelValue: 'c', options: [opts[0], null, opts[2]] as any, type: 'pill' } })
    const style = w.get<HTMLElement>('.see-subsection__slider').element.style
    const expected = document.createElement('div').style
    expected.width = 'calc((100% - 8rpx) / 2)'
    expect(expected.width).toBeTruthy()
    expect(style.width).toBe(expected.width)
    expect(style.transform).toBe(`translateX(${expected.width})`)
  })

  it('小程序端不处理键盘事件', async () => {
    const w = mount(SeeSubsection, { props: { modelValue: 'a', options: opts } })
    await itemsOf(w)[2].trigger('keydown', { key: 'Enter' })
    await itemsOf(w)[0].trigger('keydown', { key: 'ArrowRight' })
    expect(w.emitted('update:modelValue')).toBeUndefined()
  })
})
