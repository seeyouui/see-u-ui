/**
 * SeeAmountInput 微信小程序（MP-WEIXIN）专项测试
 * 验证小程序端渲染、清空按钮语义、父级 Form 禁用 / 只读联动、无效小数位与边界、非法金额规范化
 */
import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import { defineComponent, h } from 'vue'
import SeeAmountInput from '../../uni_modules/see-u-ui/components/see-amount-input/see-amount-input.vue'
import SeeForm from '../../uni_modules/see-u-ui/components/see-form/see-form.vue'

const KeyboardStub = defineComponent({
  name: 'SeeNumberKeyboard',
  props: { show: { type: Boolean, default: false }, modelValue: { type: String, default: '' } },
  emits: ['update:show', 'onInput', 'onDelete', 'onClose'],
  setup(props, { emit }) {
    return () =>
      props.show
        ? h('div', { class: 'stub-keyboard' }, [
            h('button', { class: 'k-1', onClick: () => emit('onInput', '1') }, '1'),
            h('button', { class: 'k-dot', onClick: () => emit('onInput', '.') }, '.')
          ])
        : null
  }
})

const mountAmount = (props: Record<string, unknown>) =>
  mount(SeeAmountInput, { props: props as never, global: { stubs: { SeeNumberKeyboard: KeyboardStub } } })

describe('SeeAmountInput (MP-WEIXIN)', () => {
  it('打开键盘并输入数字', async () => {
    const w = mountAmount({ modelValue: '' })
    await w.find('.see-amount-input__field').trigger('tap')
    await w.find('.k-1').trigger('click')
    expect(w.emitted('update:modelValue')?.[0]?.[0]).toBe('1')
  })

  it('清空按钮带有 button 语义与 tabindex，点击触发清空', async () => {
    const w = mountAmount({ modelValue: '12', isClearable: true })
    const clear = w.find('.see-amount-input__clear')
    expect(clear.attributes('role')).toBe('button')
    expect(clear.attributes('tabindex')).toBe('0')
    expect(w.find('.see-amount-input__field').attributes('tabindex')).toBe('0')
    await clear.trigger('tap')
    expect(w.emitted('onClear')).toHaveLength(1)
  })

  it('继承父级 Form 的禁用与只读状态', async () => {
    const disabledHost = defineComponent({
      setup: () => () => h(SeeForm, { isDisabled: true, model: {} } as never, () => h(SeeAmountInput, { modelValue: '1', isClearable: true }))
    })
    const d = mount(disabledHost, { global: { stubs: { SeeNumberKeyboard: KeyboardStub } } })
    await d.find('.see-amount-input__field').trigger('tap')
    expect(d.find('.stub-keyboard').exists()).toBe(false)
    expect(d.find('.see-amount-input__clear').exists()).toBe(false)
    expect(d.find('.see-amount-input').classes()).toContain('see-amount-input--disabled')
    expect(d.find('.see-amount-input__field').attributes('aria-disabled')).toBe('true')

    const readonlyHost = defineComponent({
      setup: () => () => h(SeeForm, { isReadonly: true, model: {} } as never, () => h(SeeAmountInput, { modelValue: '1', isClearable: true }))
    })
    const r = mount(readonlyHost, { global: { stubs: { SeeNumberKeyboard: KeyboardStub } } })
    expect(r.find('.see-amount-input__clear').exists()).toBe(false)
    expect(r.find('.see-amount-input__field').attributes('aria-readonly')).toBe('true')
  })

  it('无效 decimals 回退为 2，小数 decimals 向下取整', async () => {
    for (const decimals of [NaN, Infinity, -1, 2.7]) {
      const w = mountAmount({ modelValue: '1.23', decimals })
      await w.find('.see-amount-input__field').trigger('tap')
      await w.find('.k-1').trigger('click')
      expect(w.emitted('update:modelValue'), String(decimals)).toBeUndefined()
    }
  })

  it('无效 max 不参与限制', async () => {
    for (const max of [NaN, 'abc', -5]) {
      const w = mountAmount({ modelValue: '9', max })
      await w.find('.see-amount-input__field').trigger('tap')
      await w.find('.k-1').trigger('click')
      expect(w.emitted('update:modelValue')?.[0]?.[0], String(max)).toBe('91')
    }
  })

  it('规范化非数字、多个小数点与前导零的 modelValue', async () => {
    expect(mountAmount({ modelValue: '1.2.3' }).find('.see-amount-input__value').text()).toBe('1.23')
    expect(mountAmount({ modelValue: '007' }).find('.see-amount-input__value').text()).toBe('7')
    expect(mountAmount({ modelValue: '00.5' }).find('.see-amount-input__value').text()).toBe('0.5')
    expect(mountAmount({ modelValue: 12 }).find('.see-amount-input__value').text()).toBe('12')
    const abc = mountAmount({ modelValue: 'abc', isClearable: true })
    expect(abc.find('.see-amount-input__value').classes()).toContain('see-amount-input__value--placeholder')
    expect(abc.find('.see-amount-input__clear').exists()).toBe(false)
  })
})
