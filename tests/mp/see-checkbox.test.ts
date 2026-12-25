/**
 * SeeCheckbox / SeeCheckboxGroup 微信小程序（MP-WEIXIN）专项测试
 * 验证小程序端点击切换、Group 联动、min / max 限制、全选 / 取消全选、动态 label、
 * 非数组绑定值、禁用 / 只读（含 Form 联动）、无障碍属性，以及键盘处理仅在 H5 生效
 */
import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import { h, nextTick, defineComponent, provide, ref } from 'vue'
import SeeCheckbox from '../../uni_modules/see-u-ui/components/see-checkbox/see-checkbox.vue'
import SeeCheckboxGroup from '../../uni_modules/see-u-ui/components/see-checkbox-group/see-checkbox-group.vue'
import { formKey } from '../../uni_modules/see-u-ui/utils/shared/form-keys'

const group = (props: Record<string, unknown>, labels: string[] = ['a', 'b', 'c']) =>
  mount(SeeCheckboxGroup, {
    props,
    slots: { default: () => labels.map((label) => h(SeeCheckbox, { label })) }
  })
const last = (w: any) => w.emitted('update:modelValue')?.at(-1)?.[0]

describe('SeeCheckbox (MP-WEIXIN)', () => {
  it('点击切换并触发 update:modelValue / onChange', async () => {
    const w = mount(SeeCheckbox, { props: { modelValue: false } })
    await w.trigger('click')
    expect(last(w)).toBe(true)
    expect(w.emitted('onChange')?.[0]).toEqual([true])
  })

  it('暴露 checkbox 语义、半选状态与可聚焦状态', () => {
    const w = mount(SeeCheckbox, { props: { isIndeterminate: true } })
    expect(w.attributes('role')).toBe('checkbox')
    expect(w.attributes('aria-checked')).toBe('mixed')
    expect(w.attributes('tabindex')).toBe('0')
    expect(mount(SeeCheckbox, { props: { isDisabled: true } }).attributes('tabindex')).toBe('-1')
  })

  it('Group 内点击子项更新数组值，并遵守 max 限制', async () => {
    const g = group({ modelValue: ['a'] })
    await nextTick()
    await g.findAllComponents(SeeCheckbox)[1].trigger('click')
    expect(last(g)).toEqual(['a', 'b'])
    const m = group({ modelValue: ['a'], max: 1 })
    await nextTick()
    await m.findAllComponents(SeeCheckbox)[1].trigger('click')
    expect(m.emitted('update:modelValue')).toBeUndefined()
  })

  it('非数组绑定值不会导致渲染或点击报错', async () => {
    const g = group({ modelValue: null }, ['a'])
    await nextTick()
    await g.findComponent(SeeCheckbox).trigger('click')
    expect(last(g)).toEqual(['a'])
  })

  it('checkAll 受 max 限制时保留已选项并补足到 max 个，uncheckAll 受 min 限制时保留 min 个', async () => {
    const g = group({ modelValue: ['c'], max: 2 })
    await nextTick()
    ;(g.vm as any).checkAll()
    expect(last(g)).toEqual(['a', 'c'])
    const u = group({ modelValue: ['a', 'b'], min: 1 })
    await nextTick()
    ;(u.vm as any).uncheckAll()
    expect(last(u)).toEqual(['a'])
  })

  it('半选 / 全选状态只统计已注册的子项', async () => {
    const g = group({ modelValue: ['a', 'zz'] }, ['a', 'b'])
    await nextTick()
    expect((g.vm as any).isIndeterminate()).toBe(true)
    await g.setProps({ modelValue: ['a', 'b', 'zz'] })
    expect((g.vm as any).isAllChecked()).toBe(true)
  })

  it('子项 label 变化后重新注册', async () => {
    const label = ref('a')
    const Host = defineComponent({
      components: { SeeCheckboxGroup, SeeCheckbox },
      setup: () => ({ label }),
      template: '<SeeCheckboxGroup ref="g" :modelValue="[]"><SeeCheckbox :label="label" /></SeeCheckboxGroup>'
    })
    const w = mount(Host)
    await nextTick()
    label.value = 'b'
    await nextTick()
    expect((w.vm as any).$refs.g.getRegisteredLabels()).toEqual(['b'])
  })

  it('继承父级 Form 的禁用 / 只读状态', async () => {
    const Host = defineComponent({
      components: { SeeCheckbox },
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
      template: '<SeeCheckbox />'
    })
    for (const props of [
      { disabled: true, readonly: false },
      { disabled: false, readonly: true }
    ]) {
      const hst = mount(Host, { props })
      const c = hst.find('.see-checkbox')
      expect(c.attributes('aria-disabled')).toBe('true')
      expect(c.attributes('tabindex')).toBe('-1')
      await c.trigger('click')
      expect(hst.findComponent(SeeCheckbox).emitted('update:modelValue')).toBeUndefined()
    }
    expect(
      mount(Host, { props: { readonly: true } })
        .find('.see-checkbox')
        .attributes('aria-readonly')
    ).toBe('true')
  })

  it('小程序端不处理键盘事件', async () => {
    const w = mount(SeeCheckbox, { props: { modelValue: false } })
    await w.trigger('keydown', { key: 'Enter' })
    await w.trigger('keydown', { key: ' ' })
    expect(w.emitted('update:modelValue')).toBeUndefined()
  })
})
