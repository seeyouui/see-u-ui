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
