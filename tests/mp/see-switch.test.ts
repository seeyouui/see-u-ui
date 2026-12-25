/**
 * SeeSwitch 微信小程序（MP-WEIXIN）专项测试
 * 验证小程序端点击切换、自定义值、禁用 / 只读（含 Form 联动）、无障碍属性，以及键盘处理仅在 H5 生效
 */
import { describe, it, expect } from 'vitest'
import { defineComponent, provide } from 'vue'
import { mount } from '@vue/test-utils'
import SeeSwitch from '../../uni_modules/see-u-ui/components/see-switch/see-switch.vue'
import { formKey } from '../../uni_modules/see-u-ui/utils/shared/form-keys'

const lastValue = (w: ReturnType<typeof mount>) => w.emitted('update:modelValue')?.at(-1)?.[0]

describe('SeeSwitch (MP-WEIXIN)', () => {
  it('点击切换并触发 update:modelValue / onChange / onClick', async () => {
    const w = mount(SeeSwitch, { props: { modelValue: false } })
    await w.trigger('click')
    expect(lastValue(w)).toBe(true)
    expect(w.emitted('onChange')?.[0]).toEqual([true])
    expect(w.emitted('onClick')?.length).toBe(1)
  })

  it('支持自定义 activeValue / inactiveValue', async () => {
    const w = mount(SeeSwitch, { props: { modelValue: 1, activeValue: 1, inactiveValue: 0 } })
    expect(w.attributes('aria-checked')).toBe('true')
    await w.trigger('click')
    expect(lastValue(w)).toBe(0)
  })

  it('禁用与只读时点击不切换', async () => {
    const d = mount(SeeSwitch, { props: { isDisabled: true } })
    await d.trigger('click')
    expect(d.emitted('update:modelValue')).toBeUndefined()
    const r = mount(SeeSwitch, { props: { isReadonly: true } })
    await r.trigger('click')
    expect(r.emitted('update:modelValue')).toBeUndefined()
  })

  it('继承父级 Form 的禁用 / 只读状态', async () => {
    const Host = defineComponent({
      components: { SeeSwitch },
      props: { disabled: Boolean, readonly: Boolean },
      setup(props) {
        provide(formKey, {
          props: {
            get isDisabled() {
              return props.disabled
            },
            get isReadonly() {
              return props.readonly
            }
          }
        } as any)
      },
      template: '<SeeSwitch />'
    })
    for (const props of [
      { disabled: true, readonly: false },
      { disabled: false, readonly: true }
    ]) {
      const h = mount(Host, { props })
      const s = h.find('.see-switch')
      expect(s.attributes('aria-disabled')).toBe('true')
      expect(s.attributes('tabindex')).toBe('-1')
      await s.trigger('click')
      expect(h.findComponent(SeeSwitch).emitted('update:modelValue')).toBeUndefined()
    }
  })

  it('暴露 switch 语义与可聚焦状态', () => {
    const w = mount(SeeSwitch, { props: { modelValue: true } })
    expect(w.attributes('role')).toBe('switch')
    expect(w.attributes('aria-checked')).toBe('true')
    expect(w.attributes('tabindex')).toBe('0')
    expect(mount(SeeSwitch, { props: { isDisabled: true } }).attributes('tabindex')).toBe('-1')
  })

  it('小程序端不处理键盘事件', async () => {
    const w = mount(SeeSwitch, { props: { modelValue: false } })
    await w.trigger('keydown', { key: 'Enter' })
    await w.trigger('keydown', { key: ' ' })
    expect(w.emitted('update:modelValue')).toBeUndefined()
  })
})
