import { describe, it, expect, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import { h, markRaw, nextTick, reactive, watch } from 'vue'
import SeeCheckbox from '../../uni_modules/see-u-ui/components/see-checkbox/see-checkbox.vue'
import SeeCheckboxGroup from '../../uni_modules/see-u-ui/components/see-checkbox-group/see-checkbox-group.vue'
import { checkboxGroupKey } from '../../uni_modules/see-u-ui/utils/shared/form-keys'

const group = (props: Record<string, unknown>, labels: (string | number | boolean)[] = ['a', 'b', 'c']) =>
  mount(SeeCheckboxGroup, {
    props,
    slots: { default: () => labels.map((label) => h(SeeCheckbox, { label })) }
  })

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

  it('supports a custom group that provides modelValue and toggle without a membership index', async () => {
    const toggle = vi.fn()
    const context = reactive({
      modelValue: [1],
      isDisabled: false,
      isReadonly: false,
      min: 0,
      max: 1,
      size: 'default' as const,
      isBorder: false,
      checkedColor: '',
      register: vi.fn(),
      unregister: vi.fn(),
      toggle
    })
    const box = mount(SeeCheckbox, { props: { label: 2 }, global: { provide: { [checkboxGroupKey]: context } } })
    await box.trigger('click')
    expect(toggle).not.toHaveBeenCalled()
    context.modelValue[0] = 2
    await nextTick()
    expect(box.vm.isChecked()).toBe(true)
    await box.trigger('click')
    expect(toggle).toHaveBeenCalledWith(2)
    box.unmount()
    expect(context.unregister).toHaveBeenCalledWith(2)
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
    const wrapper = group({ modelValue: ['a'], max: 1 }, ['a', 'b'])
    await wrapper.findAllComponents(SeeCheckbox)[1].trigger('click')
    expect(wrapper.emitted('update:modelValue')).toBeFalsy()
  })

  it('shares membership checks across children and observes edits in place', async () => {
    const read = vi.fn(() => 0)
    const modelValue = reactive([0, 1, 2])
    Object.defineProperty(modelValue, 0, { get: read, configurable: true, enumerable: true })
    const g = group(
      { modelValue },
      Array.from({ length: 20 }, (_, i) => i)
    )
    expect(read.mock.calls.length).toBeLessThan(10)
    read.mockClear()
    modelValue.push(15)
    await nextTick()
    expect(g.findAll('[role=checkbox]')[15].attributes('aria-checked')).toBe('true')
    expect(g.vm.isIndeterminate()).toBe(true)
    expect(g.vm.isAllChecked()).toBe(false)
    g.vm.checkAll()
    expect(g.emitted('onChange')?.[0][0]).toEqual(Array.from({ length: 20 }, (_, i) => i))
    expect(read.mock.calls.length).toBeLessThan(10)
    g.unmount()
  })

  it('respects duplicate external values, mixed types and max without exposing mutable internal arrays', () => {
    const modelValue = markRaw<(string | number | boolean)[]>(['x', 'x', 7, true, 7])
    const g = group({ modelValue, max: 5 }, [false, 7, 7, true, '7'])
    g.vm.getRegisteredLabels().pop()
    g.vm.getCheckedValues().pop()
    expect(g.vm.getRegisteredLabels()).toEqual([false, 7, true, '7'])
    expect(g.vm.getCheckedValues()).toEqual(['x', 'x', 7, true, 7])
    g.vm.checkAll()
    expect(g.emitted('update:modelValue')).toEqual([[['x', 'x', false, 7, true]]])
    expect(g.vm.isAllChecked()).toBe(false)
    modelValue.push(false, '7')
    expect(g.vm.isAllChecked()).toBe(true)
    g.unmount()
  })

  it('reads changes made to the original array when children are added or relabeled', async () => {
    const raw = Array.from({ length: 500 }, (_, i) => i)
    const labels = reactive([1])
    const g = group({ modelValue: reactive(raw) }, labels)
    await nextTick()
    raw[0] = 500
    labels.push(500)
    await nextTick()
    expect(g.findAllComponents(SeeCheckbox)[1].attributes('aria-checked')).toBe('true')
    raw[1] = 501
    labels[0] = 501
    await nextTick()
    const first = g.findComponent(SeeCheckbox)
    expect(first.attributes('aria-checked')).toBe('true')
    expect(g.vm.isAllChecked()).toBe(true)
    await first.trigger('click')
    expect(g.emitted('onChange')).toEqual([[raw.filter((value) => value !== 501)]])
    g.unmount()
  })

  it('reads new labels even when a post-render watcher edits the source array in the same tick', async () => {
    const raw = [0, 1, 2]
    const modelValue = reactive(raw)
    const labels = reactive([0])
    const g = group({ modelValue }, labels)
    const stop = watch(
      () => modelValue[0],
      () => {
        raw[1] = 103
        labels.push(103)
      },
      { flush: 'post' }
    )
    modelValue[0] = 99
    await nextTick()
    stop()
    expect(g.findAll('[role=checkbox]').map((box) => box.attributes('aria-checked'))).toEqual(['false', 'true'])
    g.unmount()
  })

  it('unregisters the last NaN and preserves the first signed zero when labels repeat', async () => {
    const labels = reactive([-0, 0, Number.NaN, Number.NaN])
    const g = group({ modelValue: [0, Number.NaN] }, labels)
    expect(g.vm.getRegisteredLabels()).toEqual([-0, Number.NaN])
    labels.pop()
    await nextTick()
    expect(g.vm.getRegisteredLabels()).toEqual([-0, Number.NaN])
    labels.pop()
    await nextTick()
    expect(g.vm.getRegisteredLabels()).toEqual([-0])
    await g.setProps({ modelValue: [] })
    g.vm.checkAll()
    expect(g.emitted('update:modelValue')).toEqual([[[-0]]])
    g.unmount()
  })

  it('toggles NaN off and on without emitting a redundant select-all update', async () => {
    const g = group({ modelValue: [Number.NaN] }, [Number.NaN])
    const box = g.findComponent(SeeCheckbox)
    await box.trigger('click')
    expect(g.emitted('update:modelValue')).toEqual([[[]]])
    await g.setProps({ modelValue: [] })
    await box.trigger('click')
    await g.setProps({ modelValue: [Number.NaN] })
    g.vm.checkAll()
    expect(g.emitted('onChange')).toEqual([[[]], [[Number.NaN]]])
    expect(g.vm.isAllChecked()).toBe(true)
    g.unmount()
  })
})

describe('SeeCheckbox keyboard, focus and group edge cases', () => {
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
    g.vm.checkAll()
    expect(g.emitted('update:modelValue')?.[0]?.[0]).toEqual(['a', 'c'])
  })

  it('uncheckAll keeps min selected items', async () => {
    const g = group({ modelValue: ['a', 'b', 'c'], min: 1 })
    await nextTick()
    g.vm.uncheckAll()
    expect(g.emitted('update:modelValue')?.[0]?.[0]).toEqual(['a'])
  })

  it('computes all-checked and indeterminate from registered items only', async () => {
    const g = group({ modelValue: ['a', 'zz'] }, ['a', 'b'])
    await nextTick()
    expect(g.vm.isIndeterminate()).toBe(true)
    expect(g.vm.isAllChecked()).toBe(false)
    await g.setProps({ modelValue: ['a', 'b', 'zz'] })
    expect(g.vm.isAllChecked()).toBe(true)
    expect(g.vm.isIndeterminate()).toBe(false)
  })

  it('re-registers a child when its label changes', async () => {
    const labels = reactive(['a'])
    const g = group({ modelValue: [] }, labels)
    labels[0] = 'b'
    await nextTick()
    expect(g.vm.getRegisteredLabels()).toEqual(['b'])
  })

  it('keeps a duplicated label registered until every instance unmounts', async () => {
    const labels = reactive(['a', 'b', 'a'])
    const g = group({ modelValue: [] }, labels)
    labels.pop()
    await nextTick()
    expect(g.vm.getRegisteredLabels()).toEqual(['a', 'b'])
    labels[0] = 'b'
    await nextTick()
    expect(g.vm.getRegisteredLabels()).toEqual(['b'])
    labels.push('a')
    await nextTick()
    expect(g.vm.getRegisteredLabels()).toEqual(['b', 'a'])
  })
})
