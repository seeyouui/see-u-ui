/**
 * SeePasswordInput 微信小程序（MP-WEIXIN）专项测试
 * 验证小程序端渲染、无效 length、非字符串与超长 modelValue、gap 边界与禁用状态
 */
import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import SeePasswordInput from '@/uni_modules/see-u-ui/components/see-password-input/see-password-input.vue'

type VM = { getValue: () => string }

describe('SeePasswordInput (MP-WEIXIN)', () => {
  it('默认渲染 6 个格子并带有 group 语义', () => {
    const w = mount(SeePasswordInput, { props: { modelValue: '12' } })
    expect(w.find('.see-password-input').attributes('role')).toBe('group')
    expect(w.findAll('.see-code__cell')).toHaveLength(6)
  })

  it('输入时转发 update:modelValue', async () => {
    const w = mount(SeePasswordInput, { props: { modelValue: '' } })
    await w.find('input').trigger('input', { detail: { value: '123' } })
    expect(w.emitted('update:modelValue')?.[0]).toEqual(['123'])
  })

  it('length 无效时回退为 6，小数向下取整', () => {
    for (const length of [NaN, Infinity, 0, -2]) {
      const w = mount(SeePasswordInput, { props: { modelValue: '', length } })
      expect(w.findAll('.see-code__cell'), String(length)).toHaveLength(6)
    }
    const f = mount(SeePasswordInput, { props: { modelValue: '', length: 4.8 } })
    expect(f.findAll('.see-code__cell')).toHaveLength(4)
  })

  it('数字 modelValue 正常显示，超长值截断到 length', () => {
    const n = mount(SeePasswordInput, { props: { modelValue: 1234 as never, isMask: false } })
    expect(n.findAll('.see-code__text').map((t) => t.text())).toEqual(['1', '2', '3', '4'])
    const long = mount(SeePasswordInput, { props: { modelValue: '12345678', length: 6 } })
    expect((long.vm as unknown as VM).getValue()).toBe('123456')
  })

  it('gap 无效或为负数时回退为 16', () => {
    for (const gap of [NaN, Infinity, -5]) {
      const w = mount(SeePasswordInput, { props: { gap } })
      expect(w.find('.see-code').attributes('style'), String(gap)).toContain('gap: 16rpx')
    }
  })

  it('禁用时不可聚焦', () => {
    const w = mount(SeePasswordInput, { props: { modelValue: '', isDisabled: true } })
    expect(w.attributes('tabindex')).toBe('-1')
  })
})
