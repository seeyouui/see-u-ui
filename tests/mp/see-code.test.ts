/**
 * SeeCode 微信小程序（MP-WEIXIN）专项测试
 * 验证小程序端渲染、容器焦点语义、无效 length、非字符串与超长 modelValue、gap 边界与禁用状态
 */
import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import SeeCode from '@/uni_modules/see-u-ui/components/see-code/see-code.vue'

type VM = { getValue: () => string }

describe('SeeCode (MP-WEIXIN)', () => {
  it('默认渲染 4 个格子并带有 group 语义与 tabindex', () => {
    const w = mount(SeeCode, { props: { modelValue: '12' } })
    expect(w.find('.see-code').attributes('role')).toBe('group')
    expect(w.find('.see-code').attributes('tabindex')).toBe('0')
    expect(w.findAll('.see-code__cell')).toHaveLength(4)
  })

  it('输入时触发 update:modelValue 与 onComplete', async () => {
    const w = mount(SeeCode, { props: { modelValue: '', length: 4 } })
    await w.find('input').trigger('input', { detail: { value: '1234' } })
    expect(w.emitted('update:modelValue')?.[0]).toEqual(['1234'])
    expect(w.emitted('onComplete')?.[0]).toEqual(['1234'])
  })

  it('length 无效时回退为 4，小数向下取整', () => {
    for (const length of [NaN, Infinity, 0, -2, null]) {
      const w = mount(SeeCode, { props: { modelValue: '', length: length as never } })
      expect(w.findAll('.see-code__cell'), String(length)).toHaveLength(4)
    }
    const f = mount(SeeCode, { props: { modelValue: '', length: 5.8 } })
    expect(f.findAll('.see-code__cell')).toHaveLength(5)
  })

  it('数字 modelValue 正常显示，null 视为空，超长值截断到 length', () => {
    const n = mount(SeeCode, { props: { modelValue: 1234 as never, length: 4 } })
    expect(n.findAll('.see-code__cell').map((t) => t.text())).toEqual(['1', '2', '3', '4'])
    const z = mount(SeeCode, { props: { modelValue: null as never, length: 4 } })
    expect((z.vm as unknown as VM).getValue()).toBe('')
    const long = mount(SeeCode, { props: { modelValue: '123456', length: 4 } })
    expect((long.vm as unknown as VM).getValue()).toBe('1234')
  })

  it('gap 无效或为负数时回退为 10', () => {
    for (const gap of [NaN, Infinity, -5]) {
      const w = mount(SeeCode, { props: { gap } })
      expect(w.find('.see-code').attributes('style'), String(gap)).toContain('gap: 10rpx')
    }
  })

  it('禁用时容器移出 Tab 顺序并带有 aria-disabled', () => {
    const w = mount(SeeCode, { props: { modelValue: '', isDisabled: true } })
    expect(w.find('.see-code').attributes('tabindex')).toBe('-1')
    expect(w.find('.see-code').attributes('aria-disabled')).toBe('true')
  })
})
