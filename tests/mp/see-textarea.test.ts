/**
 * SeeTextarea 微信小程序（MP-WEIXIN）专项测试
 * 验证小程序端渲染、清除按钮语义、禁用 / 只读、无效 maxlength、null / NaN modelValue 与行数边界
 */
import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import SeeTextarea from '@/uni_modules/see-u-ui/components/see-textarea/see-textarea.vue'

describe('SeeTextarea (MP-WEIXIN)', () => {
  it('渲染占位符并在有值且可清除时显示清除按钮', () => {
    const w = mount(SeeTextarea, { props: { modelValue: 'hello', isClearable: true, placeholder: '请输入' } })
    expect(w.find('textarea').attributes('placeholder')).toBe('请输入')
    expect(w.find('.see-textarea__clear').exists()).toBe(true)
  })

  it('清除按钮带有 button 语义，点击后清空并发出 onClear', async () => {
    const w = mount(SeeTextarea, { props: { modelValue: 'hello', isClearable: true } })
    const clear = w.find('.see-textarea__clear')
    expect(clear.attributes('role')).toBe('button')
    await clear.trigger('click')
    expect(w.emitted('update:modelValue')?.[0]).toEqual([''])
    expect(w.emitted('onClear')).toHaveLength(1)
  })

  it('输入时同步 update:modelValue', async () => {
    const w = mount(SeeTextarea, { props: { modelValue: '' } })
    await w.find('textarea').trigger('input', { detail: { value: '你好' } })
    expect(w.emitted('update:modelValue')?.[0]).toEqual(['你好'])
  })

  it('禁用或只读时不显示清除按钮且 textarea 禁用', () => {
    for (const p of [{ isDisabled: true }, { isReadonly: true }]) {
      const w = mount(SeeTextarea, { props: { modelValue: 'x', isClearable: true, ...p } })
      expect(w.find('.see-textarea__clear').exists(), JSON.stringify(p)).toBe(false)
      expect(
        w
          .find('.see-textarea')
          .classes()
          .some((c) => c === 'is-disabled' || c === 'is-readonly'),
        JSON.stringify(p)
      ).toBe(true)
    }
  })

  it('null 或 NaN modelValue 视为空', () => {
    for (const v of [null, NaN]) {
      const w = mount(SeeTextarea, { props: { modelValue: v as never, isShowWordLimit: true, maxlength: 5 } })
      expect(w.find('.see-textarea__word-count').text(), String(v)).toBe('0/5')
    }
  })

  it('无效 maxlength 视为不限制，小数向下取整', () => {
    for (const m of [NaN, Infinity, 0]) {
      const w = mount(SeeTextarea, { props: { maxlength: m } })
      expect(w.find('textarea').attributes('maxlength'), String(m)).toBe('-1')
    }
    const f = mount(SeeTextarea, { props: { maxlength: 4.9, isShowWordLimit: true, modelValue: 'ab' } })
    expect(f.find('.see-textarea__word-count').text()).toBe('2/4')
  })

  it('rows 无效时回退为 3 行', () => {
    const w = mount(SeeTextarea, { props: { rows: NaN } })
    expect(w.find('.see-textarea__wrapper').attributes('style')).toContain('min-height: 72px')
  })
})
