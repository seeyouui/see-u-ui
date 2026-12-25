import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import { h, nextTick } from 'vue'
import SeeCheckbox from '../../uni_modules/see-u-ui/components/see-checkbox/see-checkbox.vue'
import SeeCheckboxGroup from '../../uni_modules/see-u-ui/components/see-checkbox-group/see-checkbox-group.vue'

describe('SeeCheckbox', () => {
  it('renders checkbox role unchecked by default', () => {
    const wrapper = mount(SeeCheckbox)
    expect(wrapper.attributes('role')).toBe('checkbox')
    expect(wrapper.attributes('aria-checked')).toBe('false')
  })

  it('reflects modelValue checked state', () => {
    const wrapper = mount(SeeCheckbox, { props: { modelValue: true } })
    expect(wrapper.attributes('aria-checked')).toBe('true')
    expect(wrapper.classes()).toContain('is-checked')
  })

  it('toggles and emits on click', async () => {
    const wrapper = mount(SeeCheckbox, { props: { modelValue: false } })
    await wrapper.trigger('click')
    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual([true])
    expect(wrapper.emitted('onChange')?.[0]).toEqual([true])
  })

  it('supports indeterminate mixed state', () => {
    const wrapper = mount(SeeCheckbox, { props: { modelValue: false, isIndeterminate: true } })
    expect(wrapper.attributes('aria-checked')).toBe('mixed')
    expect(wrapper.classes()).toContain('is-indeterminate')
  })

  it('does not toggle when disabled', async () => {
    const wrapper = mount(SeeCheckbox, { props: { modelValue: false, isDisabled: true } })
    expect(wrapper.attributes('aria-disabled')).toBe('true')
    await wrapper.trigger('click')
    expect(wrapper.emitted('update:modelValue')).toBeFalsy()
  })

  it('applies size class', () => {
    const wrapper = mount(SeeCheckbox, { props: { size: 'large' } })
    expect(wrapper.classes()).toContain('see-checkbox--large')
  })
})

describe('SeeCheckboxGroup', () => {
  it('renders group role and syncs child selection', async () => {
    const wrapper = mount(SeeCheckboxGroup, {
      props: { modelValue: ['a'] },
      slots: {
        default: () => [h(SeeCheckbox, { label: 'a' }, () => 'A'), h(SeeCheckbox, { label: 'b' }, () => 'B')]
      }
    })
    expect(wrapper.attributes('role')).toBe('group')
    const items = wrapper.findAllComponents(SeeCheckbox)
    expect(items[0].attributes('aria-checked')).toBe('true')
    expect(items[1].attributes('aria-checked')).toBe('false')
    await items[1].trigger('click')
    await nextTick()
    expect(wrapper.emitted('update:modelValue')?.[0]?.[0]).toEqual(['a', 'b'])
  })

  it('respects max selection', async () => {
    const wrapper = mount(SeeCheckboxGroup, {
      props: { modelValue: ['a'], max: 1 },
      slots: {
        default: () => [h(SeeCheckbox, { label: 'a' }), h(SeeCheckbox, { label: 'b' })]
      }
    })
    await wrapper.findAllComponents(SeeCheckbox)[1].trigger('click')
    expect(wrapper.emitted('update:modelValue')).toBeFalsy()
  })
})

describe('SeeCheckbox keyboard, focus and group edge cases', () => {
  const group = (props: Record<string, unknown>, labels: (string | number)[] = ['a', 'b', 'c']) =>
    mount(SeeCheckboxGroup, {
      props,
      slots: { default: () => labels.map((label) => h(SeeCheckbox, { label })) }
    })

  it('is focusable and removed from the tab order when disabled or readonly', async () => {
    expect(mount(SeeCheckbox).attributes('tabindex')).toBe('0')
    expect(mount(SeeCheckbox, { props: { isDisabled: true } }).attributes('tabindex')).toBe('-1')
    const g = group({ modelValue: [], isReadonly: true }, ['a'])
    await nextTick()
    const box = g.findComponent(SeeCheckbox)
    expect(box.attributes('tabindex')).toBe('-1')
    expect(box.attributes('aria-readonly')).toBe('true')
    expect(box.attributes('aria-disabled')).toBe('true')
  })

  it('toggles with Enter and Space on H5 and ignores repeats and other keys', async () => {
    const w = mount(SeeCheckbox, { props: { modelValue: false } })
    await w.trigger('keydown', { key: 'Enter' })
    expect(w.emitted('update:modelValue')?.[0]).toEqual([true])
    expect(w.emitted('onChange')?.[0]).toEqual([true])
    await w.setProps({ modelValue: true })
    await w.trigger('keydown', { key: ' ' })
    expect(w.emitted('update:modelValue')?.[1]).toEqual([false])
    await w.trigger('keydown', { key: 'a' })
    await w.trigger('keydown', { key: ' ', repeat: true })
    expect(w.emitted('update:modelValue')?.length).toBe(2)
  })

  it('prevents the default Space scroll on keydown', async () => {
    const w = mount(SeeCheckbox)
    let prevented = false
    await w.trigger('keydown', { key: ' ', preventDefault: () => (prevented = true) })
    expect(prevented).toBe(true)
  })

  it('does not toggle from the keyboard when disabled', async () => {
    const w = mount(SeeCheckbox, { props: { isDisabled: true } })
    await w.trigger('keydown', { key: 'Enter' })
    expect(w.emitted('update:modelValue')).toBeUndefined()
  })

  it('toggles a grouped checkbox from the keyboard and respects max', async () => {
    const g = group({ modelValue: ['a'], max: 1 })
    await nextTick()
    const items = g.findAllComponents(SeeCheckbox)
    await items[0].trigger('keydown', { key: ' ' })
    expect(g.emitted('update:modelValue')?.[0]?.[0]).toEqual([])
    await items[1].trigger('keydown', { key: 'Enter' })
    expect(g.emitted('update:modelValue')).toHaveLength(1)
  })

  it('tolerates a null model value in the group', async () => {
    const g = group({ modelValue: null }, ['a'])
    await nextTick()
    expect(g.findComponent(SeeCheckbox).attributes('aria-checked')).toBe('false')
    await g.findComponent(SeeCheckbox).trigger('click')
    expect(g.emitted('update:modelValue')?.[0]?.[0]).toEqual(['a'])
  })

  it('checkAll selects up to max, keeping already checked items', async () => {
    const g = group({ modelValue: ['c'], max: 2 })
    await nextTick()
    ;(g.vm as any).checkAll()
    expect(g.emitted('update:modelValue')?.[0]?.[0]).toEqual(['a', 'c'])
  })

  it('uncheckAll keeps min selected items', async () => {
    const g = group({ modelValue: ['a', 'b', 'c'], min: 1 })
    await nextTick()
    ;(g.vm as any).uncheckAll()
    expect(g.emitted('update:modelValue')?.[0]?.[0]).toEqual(['a'])
  })

  it('computes all-checked and indeterminate from registered items only', async () => {
    const g = group({ modelValue: ['a', 'zz'] }, ['a', 'b'])
    await nextTick()
    expect((g.vm as any).isIndeterminate()).toBe(true)
    expect((g.vm as any).isAllChecked()).toBe(false)
    await g.setProps({ modelValue: ['a', 'b', 'zz'] })
    expect((g.vm as any).isAllChecked()).toBe(true)
    expect((g.vm as any).isIndeterminate()).toBe(false)
  })

  it('re-registers a child when its label changes', async () => {
    const { ref, defineComponent } = await import('vue')
    const label = ref<string>('a')
    const Host = defineComponent({
      components: { SeeCheckboxGroup, SeeCheckbox },
      setup: () => ({ label }),
      template: '<SeeCheckboxGroup ref="g" :modelValue="[]"><SeeCheckbox :label="label" /></SeeCheckboxGroup>'
    })
    const w = mount(Host)
    await nextTick()
    label.value = 'b'
    await nextTick()
    const g = w.findComponent(SeeCheckboxGroup).vm as any
    expect(g.getRegisteredLabels()).toEqual(['b'])
  })

  it('keeps a duplicated label registered until every instance unmounts', async () => {
    const { ref, defineComponent } = await import('vue')
    const showSecond = ref(true)
    const Host = defineComponent({
      components: { SeeCheckboxGroup, SeeCheckbox },
      setup: () => ({ showSecond }),
      template:
        '<SeeCheckboxGroup ref="g" :modelValue="[]"><SeeCheckbox label="a" /><SeeCheckbox v-if="showSecond" label="a" /><SeeCheckbox label="b" /></SeeCheckboxGroup>'
    })
    const w = mount(Host)
    await nextTick()
    showSecond.value = false
    await nextTick()
    const g = w.findComponent(SeeCheckboxGroup).vm as any
    expect(g.getRegisteredLabels()).toEqual(['a', 'b'])
  })
})
