import { describe, it, expect, beforeEach } from 'vitest'
import { mount } from '@vue/test-utils'
import { nextTick } from 'vue'
import SeeTreeSelect from '../../uni_modules/see-u-ui/components/see-tree-select/see-tree-select.vue'

const items = [
  {
    title: '浙江',
    children: [
      { id: 1, title: '杭州' },
      { id: 2, title: '温州' },
      { id: 3, title: '宁波', isDisabled: true }
    ]
  },
  {
    title: '江苏',
    children: [
      { id: 5, title: '南京' },
      { id: 6, title: '无锡' }
    ]
  }
]

describe('SeeTreeSelect', () => {
  beforeEach(() => {
    document.body.innerHTML = ''
  })

  it('renders sidebar and children', async () => {
    const wrapper = mount(SeeTreeSelect, {
      props: { items, modelValue: 1, mainActiveIndex: 0 }
    })
    await nextTick()
    expect(wrapper.find('.see-tree-select').exists()).toBe(true)
    expect(wrapper.find('.see-tree-select').attributes('role')).toBe('navigation')
    const opts = wrapper.findAll('.see-tree-select__item')
    expect(opts.length).toBe(3)
    expect(opts[0].attributes('aria-selected')).toBe('true')
    expect(opts[2].attributes('aria-disabled')).toBe('true')
  })

  it('emits update:modelValue on single select', async () => {
    const wrapper = mount(SeeTreeSelect, {
      props: { items, modelValue: 1, mainActiveIndex: 0 }
    })
    await nextTick()
    await wrapper.findAll('.see-tree-select__item')[1].trigger('tap')
    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual([2])
    expect(wrapper.emitted('onChange')?.[0]).toEqual([2])
  })

  it('supports multiple select with max', async () => {
    const wrapper = mount(SeeTreeSelect, {
      props: {
        items,
        modelValue: [1],
        isMultiple: true,
        max: 2,
        mainActiveIndex: 0
      }
    })
    await nextTick()
    await wrapper.findAll('.see-tree-select__item')[1].trigger('tap')
    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual([[1, 2]])

    await wrapper.setProps({ modelValue: [1, 2] })
    await nextTick()
    // third enabled? only 杭州/温州 enabled among first two; 宁波 disabled
    // clicking 宁波 should not change
    await wrapper.findAll('.see-tree-select__item')[2].trigger('tap')
    const emits = wrapper.emitted('update:modelValue') || []
    expect(emits[emits.length - 1]).toEqual([[1, 2]])
  })

  it('shows empty state when no children', async () => {
    const wrapper = mount(SeeTreeSelect, {
      props: {
        items: [{ title: '空', children: [] }],
        mainActiveIndex: 0
      }
    })
    await nextTick()
    expect(wrapper.find('.see-tree-select__empty').exists()).toBe(true)
  })
})
