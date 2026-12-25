/**
 * SeeInput 微信小程序（MP-WEIXIN）专项测试
 * 验证小程序端渲染、清除与密码切换、禁用 / 只读、无效 maxlength、NaN modelValue 与 formatter 异常
 */
import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import SeeInput from '@/uni_modules/see-u-ui/components/see-input/see-input.vue'

describe('SeeInput (MP-WEIXIN)', () => {
  it('渲染占位符并在聚焦且有值时显示清除按钮', async () => {
    const w = mount(SeeInput, { props: { modelValue: 'hello', isClearable: true, placeholder: '请输入' } })
    expect(w.find('input').attributes('placeholder')).toBe('请输入')
    expect(w.find('.see-input__action').exists()).toBe(false)
    await w.find('input').trigger('focus')
    expect(w.find('.see-input__action').exists()).toBe(true)
  })

  it('点击清除按钮清空并发出 onClear', async () => {
    const w = mount(SeeInput, { props: { modelValue: 'hello', isClearable: true } })
    await w.find('input').trigger('focus')
    await w.find('.see-input__action').trigger('click')
    expect(w.emitted('update:modelValue')?.[0]).toEqual([''])
    expect(w.emitted('onClear')).toHaveLength(1)
  })

  it('禁用或只读时不显示清除按钮与密码切换按钮', async () => {
    for (const p of [{ isDisabled: true }, { isReadonly: true }]) {
      const w = mount(SeeInput, { props: { modelValue: 'x', isClearable: true, type: 'password', isShowPassword: true, ...p } })
      await w.find('input').trigger('focus')
      expect(w.find('.see-input__action').exists(), JSON.stringify(p)).toBe(false)
    }
  })

  it('密码切换按钮带有 button 语义并可切换密文', async () => {
    const w = mount(SeeInput, { props: { type: 'password', isShowPassword: true, modelValue: 'secret' } })
    const toggle = w.find('.see-input__action')
    expect(toggle.attributes('role')).toBe('button')
    expect(w.find('input').attributes('password')).toBe('true')
    await toggle.trigger('click')
    expect(w.find('input').attributes('password')).toBe('false')
  })

  it('无效 maxlength 视为不限制，小数 maxlength 向下取整', async () => {
    for (const maxlength of [NaN, Infinity]) {
      const w = mount(SeeInput, { props: { modelValue: '', maxlength } })
      expect(w.find('input').attributes('maxlength'), String(maxlength)).toBe('-1')
      await w.find('input').trigger('input', { detail: { value: 'abcdef' } })
      expect(w.emitted('update:modelValue')?.[0]).toEqual(['abcdef'])
    }
    const f = mount(SeeInput, { props: { modelValue: '', maxlength: 3.9 } })
    expect(f.find('input').attributes('maxlength')).toBe('3')
    await f.find('input').trigger('input', { detail: { value: 'abcdef' } })
    expect(f.emitted('update:modelValue')?.[0]).toEqual(['abc'])
  })

  it('数字类型输入同样受 maxlength 限制', async () => {
    const w = mount(SeeInput, { props: { modelValue: '', type: 'digit', maxlength: 4 } })
    await w.find('input').trigger('input', { detail: { value: '123456' } })
    expect(w.emitted('update:modelValue')?.[0]).toEqual([1234])
  })

  it('modelValue 为 NaN 时按空值显示', () => {
    const w = mount(SeeInput, { props: { modelValue: NaN, maxlength: 5, isShowWordLimit: true } })
    expect(w.find('input').attributes('value')).toBe('')
    expect(w.find('.see-input__word-num').text()).toBe('0')
  })

  it('formatter 返回 null 或抛错时仍能渲染', async () => {
    const n = mount(SeeInput, { props: { modelValue: 'abc', formatter: (() => null) as never } })
    expect(n.find('input').attributes('value') ?? '').toBe('')
    const b = mount(SeeInput, {
      props: {
        modelValue: 'abc',
        formatter: (() => {
          throw new Error('boom')
        }) as never
      }
    })
    expect(b.find('input').attributes('value')).toBe('abc')
  })
})
