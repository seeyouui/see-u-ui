import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import SeeCheckList from '../../uni_modules/see-u-ui/components/see-check-list/see-check-list.vue'

const options = [
  { value: 1, title: '苹果' },
  { value: 2, title: '香蕉' },
  { value: 3, title: '橙子', isDisabled: true }
]

describe('SeeCheckList', () => {
  it('renders options and listbox role', () => {
    const wrapper = mount(SeeCheckList, {
      props: { title: '水果', options, modelValue: [1] }
    })
    expect(wrapper.find('.see-check-list').attributes('role')).toBe('listbox')
    expect(wrapper.attributes('aria-multiselectable') || wrapper.find('.see-check-list').attributes('aria-multiselectable')).toBe('true')
    expect(wrapper.text()).toContain('水果')
    expect(wrapper.text()).toContain('苹果')
    expect(wrapper.text()).toContain('香蕉')
    expect(wrapper.text()).toContain('✓')
  })

  it('toggles multiple selection', async () => {
    const wrapper = mount(SeeCheckList, {
      props: { options, modelValue: [1] }
    })
    const cells = wrapper.findAll('.see-cell')
    await cells[1].trigger('click')
    // Cell emits onClick via @click handler
    await cells[1].trigger('tap')
    // Prefer listening emitted from component after cell click
    // see-cell uses @click -> emit onClick; VTU may need the cell's click
    const emitted = wrapper.emitted('update:modelValue')
    if (!emitted) {
      await cells[1].trigger('click')
    }
    const updates = wrapper.emitted('update:modelValue')
    expect(updates).toBeTruthy()
    const last = updates![updates!.length - 1][0] as Array<string | number>
    expect(last).toContain(1)
    expect(last).toContain(2)
  })

  it('single select replaces value', async () => {
    const wrapper = mount(SeeCheckList, {
      props: { options, modelValue: 1, multiple: false }
    })
    await wrapper.findAll('.see-cell')[1].trigger('click')
    await wrapper.findAll('.see-cell')[1].trigger('tap')
    const updates = wrapper.emitted('update:modelValue')
    expect(updates).toBeTruthy()
    expect(updates![updates!.length - 1][0]).toBe(2)
  })

  it('respects max', async () => {
    const wrapper = mount(SeeCheckList, {
      props: { options, modelValue: [1, 2], max: 2 }
    })
    await wrapper.findAll('.see-cell')[0].trigger('click') // unselect 1 first path
    // try select disabled path separately; for max: start with [1] and try add 2 then 3 disabled
    const w2 = mount(SeeCheckList, {
      props: {
        options: [
          { value: 1, title: 'A' },
          { value: 2, title: 'B' },
          { value: 3, title: 'C' }
        ],
        modelValue: [1, 2],
        max: 2
      }
    })
    await w2.findAll('.see-cell')[2].trigger('click')
    await w2.findAll('.see-cell')[2].trigger('tap')
    // should not emit new value with 3 items
    const updates = w2.emitted('update:modelValue')
    if (updates) {
      const last = updates[updates.length - 1][0] as any[]
      expect(last.length).toBeLessThanOrEqual(2)
    } else {
      expect(updates).toBeFalsy()
    }
  })

  it('emits onDisabledClick for disabled option', async () => {
    const wrapper = mount(SeeCheckList, {
      props: { options, modelValue: [] }
    })
    await wrapper.findAll('.see-cell')[2].trigger('click')
    await wrapper.findAll('.see-cell')[2].trigger('tap')
    expect(wrapper.emitted('onDisabledClick')?.[0]?.[0]).toMatchObject({ value: 3 })
  })

  it('applies inset via cell-group', () => {
    const wrapper = mount(SeeCheckList, {
      props: { options, isInset: true, title: '组' }
    })
    expect(wrapper.find('.see-cell-group--inset').exists()).toBe(true)
  })
})

// ==================== 回归：键盘、无效数据、禁用 / 只读 ====================
import { nextTick, h, defineComponent, provide } from 'vue'
import { formKey } from '../../uni_modules/see-u-ui/utils/shared/form-keys'

const kbOptions = [
  { value: 1, title: 'A' },
  { value: 2, title: 'B' },
  { value: 3, title: 'C', isDisabled: true },
  { value: 4, title: 'D' }
]
const pressKey = async (el: Element, key: string, extra: Record<string, unknown> = {}) => {
  const ev = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true, ...extra })
  el.dispatchEvent(ev)
  await nextTick()
  await nextTick()
  return ev
}
const checkedFlags = (wrapper: ReturnType<typeof mount>) =>
  wrapper.findAll('.see-cell').map((c) => c.classes().includes('see-check-list__item--checked'))

describe('SeeCheckList regressions', () => {
  it('gives options a roving tabindex and removes disabled options from the tab order', () => {
    const wrapper = mount(SeeCheckList, { props: { options: kbOptions, modelValue: [2] } })
    expect(wrapper.findAll('.see-cell').map((c) => c.attributes('tabindex'))).toEqual(['-1', '0', '-1', '-1'])
    const first = mount(SeeCheckList, { props: { options: kbOptions, modelValue: [] } })
    expect(first.findAll('.see-cell').map((c) => c.attributes('tabindex'))).toEqual(['0', '-1', '-1', '-1'])
  })

  it('toggles with Enter or Space on H5, prevents default and ignores repeated keys', async () => {
    const wrapper = mount(SeeCheckList, { props: { options: kbOptions, modelValue: [1] } })
    const cells = wrapper.findAll('.see-cell')
    const ev = await pressKey(cells[1].element, ' ')
    expect(ev.defaultPrevented).toBe(true)
    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual([[1, 2]])
    await pressKey(cells[3].element, 'Enter', { repeat: true })
    expect(wrapper.emitted('update:modelValue')).toHaveLength(1)
    await pressKey(cells[3].element, 'Enter')
    expect(wrapper.emitted('update:modelValue')?.[1]).toEqual([[1, 4]])
  })

  it('moves focus between enabled options with Arrow keys, Home and End', async () => {
    const wrapper = mount(SeeCheckList, { props: { options: kbOptions, modelValue: [1] }, attachTo: document.body })
    const cells = wrapper.findAll('.see-cell')
    await pressKey(cells[0].element, 'ArrowDown')
    expect(document.activeElement?.getAttribute('data-index')).toBe('1')
    await pressKey(cells[1].element, 'ArrowDown')
    expect(document.activeElement?.getAttribute('data-index')).toBe('3')
    await pressKey(cells[3].element, 'ArrowDown')
    expect(document.activeElement?.getAttribute('data-index')).toBe('0')
    await pressKey(cells[0].element, 'End')
    expect(document.activeElement?.getAttribute('data-index')).toBe('3')
    await pressKey(cells[3].element, 'Home')
    expect(document.activeElement?.getAttribute('data-index')).toBe('0')
    await pressKey(cells[0].element, 'ArrowUp')
    expect(document.activeElement?.getAttribute('data-index')).toBe('3')
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()
    wrapper.unmount()
  })

  it('renders no options when options is not an array and skips null or non-object entries', () => {
    const str = mount(SeeCheckList, { props: { options: 'ab' } as never })
    expect(str.findAll('.see-cell')).toHaveLength(0)
    const nul = mount(SeeCheckList, { props: { options: null } as never })
    expect(nul.findAll('.see-cell')).toHaveLength(0)
    const mixed = mount(SeeCheckList, { props: { options: [null, { value: 1, title: 'A' }, 'x'] } as never })
    expect(mixed.findAll('.see-cell')).toHaveLength(1)
    expect(mixed.text()).toContain('A')
  })

  it('shows only the first value in single mode when modelValue is an array', async () => {
    const wrapper = mount(SeeCheckList, { props: { options: kbOptions, modelValue: [2, 1], multiple: false } })
    expect(checkedFlags(wrapper)).toEqual([false, true, false, false])
  })

  it('keeps a scalar modelValue as one selected value in multiple mode', async () => {
    const wrapper = mount(SeeCheckList, { props: { options: kbOptions, modelValue: 1 } })
    expect(checkedFlags(wrapper)).toEqual([true, false, false, false])
    await wrapper.findAll('.see-cell')[1].trigger('click')
    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual([[1, 2]])
  })

  it('floors a fractional max', async () => {
    const wrapper = mount(SeeCheckList, {
      props: {
        options: kbOptions,
        modelValue: [1],
        max: 1.5
      }
    })
    await wrapper.findAll('.see-cell')[1].trigger('click')
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()
  })

  it('does not change the selection when disabled or readonly', async () => {
    for (const flag of ['isDisabled', 'isReadonly']) {
      const wrapper = mount(SeeCheckList, { props: { options: kbOptions, modelValue: [1], [flag]: true } })
      await wrapper.findAll('.see-cell')[1].trigger('click')
      await pressKey(wrapper.findAll('.see-cell')[1].element, 'Enter')
      expect(wrapper.emitted('update:modelValue')).toBeUndefined()
      expect(wrapper.findAll('.see-cell').map((c) => c.attributes('tabindex'))).toEqual(['-1', '-1', '-1', '-1'])
    }
    const ro = mount(SeeCheckList, { props: { options: kbOptions, isReadonly: true } })
    expect(ro.find('.see-check-list').attributes('aria-readonly')).toBe('true')
  })

  it('inherits disabled and readonly from a parent Form', async () => {
    for (const state of [{ isDisabled: true }, { isReadonly: true }]) {
      const Parent = defineComponent({
        setup() {
          provide(formKey, { props: state } as never)
          return () => h(SeeCheckList, { options: kbOptions, modelValue: [1] })
        }
      })
      const parent = mount(Parent)
      await parent.findAll('.see-cell')[1].trigger('click')
      expect(parent.findComponent(SeeCheckList).emitted('update:modelValue')).toBeUndefined()
    }
  })
})
