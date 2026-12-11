import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { mount } from '@vue/test-utils'
import { nextTick } from 'vue'
import SeeCascader from '../../uni_modules/see-u-ui/components/see-cascader/see-cascader.vue'
import type { CascaderOption } from '../../uni_modules/see-u-ui/components/see-cascader/type'

const options: CascaderOption[] = [
  {
    value: 'zhejiang',
    text: '浙江',
    children: [
      {
        value: 'hangzhou',
        text: '杭州',
        children: [
          { value: 'xihu', text: '西湖区' },
          { value: 'yuhang', text: '余杭区' }
        ]
      }
    ]
  },
  {
    value: 'jiangsu',
    text: '江苏',
    children: [{ value: 'nanjing', text: '南京', children: [{ value: 'xuanwu', text: '玄武区' }] }]
  }
]

describe('SeeCascader', () => {
  beforeEach(() => {
    vi.stubGlobal('uni', {})
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('renders trigger with placeholder', () => {
    const wrapper = mount(SeeCascader, { props: { options } })
    expect(wrapper.find('.see-cascader__trigger').exists()).toBe(true)
    expect(['请选择', 'Please select']).toContain(wrapper.find('.see-cascader__trigger-text').text())
  })

  it('shows selected path with default separator', async () => {
    const wrapper = mount(SeeCascader, {
      props: { options, modelValue: ['zhejiang', 'hangzhou', 'xihu'] }
    })
    await nextTick()
    expect(wrapper.find('.see-cascader__trigger-text').text()).toBe('浙江 / 杭州 / 西湖区')
  })

  it('supports custom separator', async () => {
    const wrapper = mount(SeeCascader, {
      props: { options, modelValue: ['zhejiang', 'hangzhou', 'xihu'], separator: ' > ' }
    })
    await nextTick()
    expect(wrapper.find('.see-cascader__trigger-text').text()).toBe('浙江 > 杭州 > 西湖区')
  })

  it('shows clear button when isClearable and has value', async () => {
    const wrapper = mount(SeeCascader, {
      props: { options, modelValue: ['zhejiang', 'hangzhou', 'xihu'], isClearable: true }
    })
    await nextTick()
    expect(wrapper.find('.see-cascader__clear').exists()).toBe(true)
  })

  it('clears value and emits onClear', async () => {
    const wrapper = mount(SeeCascader, {
      props: { options, modelValue: ['zhejiang', 'hangzhou', 'xihu'], isClearable: true }
    })
    await nextTick()
    await wrapper.find('.see-cascader__clear').trigger('click')
    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual([[]])
    expect(wrapper.emitted('onChange')?.[0]).toEqual([[]])
    expect(wrapper.emitted('onClear')).toBeTruthy()
  })

  it('auto confirms on leaf by default', async () => {
    const wrapper = mount(SeeCascader, { props: { options } })
    await wrapper.find('.see-cascader__trigger').trigger('click')
    await nextTick()
    const optionsEls = wrapper.findAll('.see-cascader__option')
    await optionsEls[0].trigger('click') // 浙江
    await nextTick()
    await wrapper.findAll('.see-cascader__option')[0].trigger('click') // 杭州
    await nextTick()
    await wrapper.findAll('.see-cascader__option')[0].trigger('click') // 西湖区 leaf
    await nextTick()
    expect(wrapper.emitted('onConfirm')?.[0]?.[0]).toEqual(['zhejiang', 'hangzhou', 'xihu'])
    expect(wrapper.find('.see-cascader__overlay').exists()).toBe(false)
  })

  it('does not auto confirm leaf when isCloseOnSelectLeaf is false', async () => {
    const wrapper = mount(SeeCascader, {
      props: { options, isCloseOnSelectLeaf: false }
    })
    await wrapper.find('.see-cascader__trigger').trigger('click')
    await nextTick()
    await wrapper.findAll('.see-cascader__option')[0].trigger('click')
    await nextTick()
    await wrapper.findAll('.see-cascader__option')[0].trigger('click')
    await nextTick()
    await wrapper.findAll('.see-cascader__option')[0].trigger('click')
    await nextTick()
    expect(wrapper.emitted('onConfirm')).toBeFalsy()
    expect(wrapper.find('.see-cascader__overlay').exists()).toBe(true)
    await wrapper.find('.see-cascader__toolbar-btn.is-confirm').trigger('click')
    expect(wrapper.emitted('onConfirm')?.[0]?.[0]).toEqual(['zhejiang', 'hangzhou', 'xihu'])
  })
})
