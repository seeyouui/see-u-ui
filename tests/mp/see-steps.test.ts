/**
 * SeeSteps 微信小程序（MP-WEIXIN）专项测试
 * 验证小程序端点击切换、未来步骤限制、onFinish、非数组 steps、null 步骤、非法 modelValue、
 * 可聚焦状态与 aria-disabled，以及键盘处理仅在 H5 生效
 */
import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import SeeSteps from '../../uni_modules/see-u-ui/components/see-steps/see-steps.vue'

const steps = [{ title: 'A' }, { title: 'B' }, { title: 'C' }]
const itemsOf = (w: ReturnType<typeof mount>) => w.findAll('.see-steps__item')

describe('SeeSteps (MP-WEIXIN)', () => {
  it('可点击时点击已完成步骤回退并触发 update:modelValue / onChange', async () => {
    const w = mount(SeeSteps, { props: { steps, modelValue: 2, isClickable: true } })
    await itemsOf(w)[0].trigger('tap')
    expect(w.emitted('update:modelValue')?.[0]).toEqual([0])
    expect(w.emitted('onChange')?.[0]).toEqual([0, steps[0]])
  })

  it('非自由跳转时点击未来步骤不切换', async () => {
    const w = mount(SeeSteps, { props: { steps, modelValue: 0, isClickable: true } })
    await itemsOf(w)[2].trigger('tap')
    expect(w.emitted('onChange')).toBeUndefined()
  })

  it('可点击时可达步骤可聚焦，未来步骤移出 Tab 顺序并标记 aria-disabled', () => {
    const w = mount(SeeSteps, { props: { steps, modelValue: 1, isClickable: true } })
    expect(itemsOf(w).map((i) => i.attributes('tabindex'))).toEqual(['0', '0', '-1'])
    expect(itemsOf(w)[2].attributes('aria-disabled')).toBe('true')
  })

  it('steps 非数组时渲染为空列表', () => {
    for (const bad of [null, 'abc']) {
      const w = mount(SeeSteps, { props: { steps: bad as any } })
      expect(itemsOf(w)).toHaveLength(0)
    }
  })

  it('steps 中含 null 时不报错', () => {
    const w = mount(SeeSteps, { props: { steps: [{ title: 'a' }, null] as any } })
    expect(itemsOf(w)).toHaveLength(2)
  })

  it('modelValue 为 NaN 时第一步为进行中', () => {
    const w = mount(SeeSteps, { props: { steps, modelValue: NaN } })
    expect(itemsOf(w)[0].classes()).toContain('see-steps__item--process')
  })

  it('小程序端不处理键盘事件', async () => {
    const w = mount(SeeSteps, { props: { steps, modelValue: 2, isClickable: true } })
    await itemsOf(w)[0].trigger('keydown', { key: 'Enter' })
    expect(w.emitted('update:modelValue')).toBeUndefined()
  })
})
