/**
 * SeeRadio / SeeRadioGroup 微信小程序（MP-WEIXIN）专项测试
 * 验证小程序端点击选择、Group 联动、禁用 / 只读（含 Form 联动）、无障碍属性与 roving tabindex，
 * 以及键盘处理仅在 H5 生效
 */
import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import { h, nextTick, defineComponent, provide } from 'vue'
import SeeRadio from '../../uni_modules/see-u-ui/components/see-radio/see-radio.vue'
import SeeRadioGroup from '../../uni_modules/see-u-ui/components/see-radio-group/see-radio-group.vue'
import { formKey } from '../../uni_modules/see-u-ui/utils/shared/form-keys'

const group = (props: Record<string, unknown>) =>
  mount(SeeRadioGroup, {
    props,
    slots: {
      default: () => [h(SeeRadio, { label: 'a' }), h(SeeRadio, { label: 'b', isDisabled: true }), h(SeeRadio, { label: 'c' })]
    }
  })

describe('SeeRadio (MP-WEIXIN)', () => {
  it('独立使用时点击选中并触发 update:modelValue / onChange', async () => {
    const w = mount(SeeRadio, { props: { label: 'a', modelValue: '' } })
    await w.trigger('click')
    expect(w.emitted('update:modelValue')?.[0]).toEqual(['a'])
    expect(w.emitted('onChange')?.[0]).toEqual(['a'])
  })

  it('Group 内点击子项更新选中值，禁用子项不响应', async () => {
    const g = group({ modelValue: 'a' })
    await nextTick()
    const items = g.findAllComponents(SeeRadio)
    await items[1].trigger('click')
    expect(g.emitted('update:modelValue')).toBeUndefined()
    await items[2].trigger('click')
    expect(g.emitted('update:modelValue')?.[0]).toEqual(['c'])
    expect(g.emitted('onChange')?.[0]).toEqual(['c'])
  })

  it('暴露 radio / radiogroup 语义与 roving tabindex', async () => {
    const g = group({ modelValue: 'c' })
    await nextTick()
    await nextTick()
    expect(g.attributes('role')).toBe('radiogroup')
    const items = g.findAll('.see-radio')
    expect(items[0].attributes('role')).toBe('radio')
    expect(items.map((i) => i.attributes('tabindex'))).toEqual(['-1', '-1', '0'])
    expect(items[1].attributes('aria-disabled')).toBe('true')
  })

  it('Group 只读时子项标记 aria-readonly 且不可选中', async () => {
    const g = group({ modelValue: 'a', isReadonly: true })
    await nextTick()
    const c = g.findAll('.see-radio')[2]
    expect(c.attributes('aria-readonly')).toBe('true')
    expect(c.attributes('tabindex')).toBe('-1')
    await c.trigger('click')
    expect(g.emitted('update:modelValue')).toBeUndefined()
  })

  it('继承父级 Form 的禁用 / 只读状态', async () => {
    const Host = defineComponent({
      components: { SeeRadioGroup, SeeRadio },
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
      template: '<SeeRadioGroup modelValue="a"><SeeRadio label="a" /><SeeRadio label="c" /></SeeRadioGroup>'
    })
    for (const props of [
      { disabled: true, readonly: false },
      { disabled: false, readonly: true }
    ]) {
      const w = mount(Host, { props })
      await nextTick()
      const c = w.findAll('.see-radio')[1]
      expect(c.attributes('aria-disabled')).toBe('true')
      expect(c.attributes('tabindex')).toBe('-1')
      await c.trigger('click')
      expect(w.findComponent(SeeRadioGroup).emitted('update:modelValue')).toBeUndefined()
    }
  })

  it('动态移除选中项后，第一个可用项可聚焦', async () => {
    const { ref } = await import('vue')
    const show = ref(true)
    const Host = defineComponent({
      components: { SeeRadioGroup, SeeRadio },
      setup: () => ({ show }),
      template: '<SeeRadioGroup modelValue="c"><SeeRadio label="a" /><SeeRadio v-if="show" label="c" /></SeeRadioGroup>'
    })
    const w = mount(Host)
    await nextTick()
    await nextTick()
    show.value = false
    await nextTick()
    await nextTick()
    expect(w.find('.see-radio').attributes('tabindex')).toBe('0')
  })

  it('小程序端不处理键盘事件', async () => {
    const g = group({ modelValue: 'a' })
    await nextTick()
    await g.findAll('.see-radio')[0].trigger('keydown', { key: 'ArrowDown' })
    await g.findAll('.see-radio')[2].trigger('keydown', { key: 'Enter' })
    expect(g.emitted('update:modelValue')).toBeUndefined()
  })
})
