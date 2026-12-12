import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import SeeDescriptions from '../../uni_modules/see-u-ui/components/see-descriptions/see-descriptions.vue'

const items = [
  { label: '姓名', value: '张三' },
  { label: '手机', value: '138****0000' },
  { label: '隐藏', value: 'x', isHidden: true }
]

describe('SeeDescriptions', () => {
  it('renders title and visible items only', () => {
    const wrapper = mount(SeeDescriptions, {
      props: { title: '用户信息', items }
    })
    expect(wrapper.text()).toContain('用户信息')
    expect(wrapper.text()).toContain('姓名')
    expect(wrapper.text()).toContain('张三')
    expect(wrapper.findAll('.see-descriptions__item')).toHaveLength(2)
  })

  it('shows colon after labels by default', () => {
    const wrapper = mount(SeeDescriptions, { props: { items } })
    expect(wrapper.text()).toContain('姓名：')
  })

  it('hides colon when colon=false', () => {
    const wrapper = mount(SeeDescriptions, { props: { items, colon: false } })
    expect(wrapper.text()).not.toContain('姓名：')
    expect(wrapper.text()).toContain('姓名')
  })

  it('applies bordered / vertical / size classes', () => {
    const wrapper = mount(SeeDescriptions, {
      props: { items, bordered: true, layout: 'vertical', size: 'large' }
    })
    const cls = wrapper.find('.see-descriptions').classes().join(' ')
    expect(cls).toContain('see-descriptions--bordered')
    expect(cls).toContain('see-descriptions--vertical')
    expect(cls).toContain('see-descriptions--large')
  })

  it('emits onClickItem', async () => {
    const wrapper = mount(SeeDescriptions, { props: { items } })
    await wrapper.findAll('.see-descriptions__item')[0].trigger('tap')
    expect(wrapper.emitted('onClickItem')).toBeTruthy()
    expect(wrapper.emitted('onClickItem')![0][0]).toMatchObject({
      index: 0,
      item: { label: '姓名', value: '张三' }
    })
  })

  it('supports title and item slots', () => {
    const wrapper = mount(SeeDescriptions, {
      props: { items: [{ label: '状态', value: 'ok', key: 'status' }] },
      slots: {
        title: () => '自定义标题',
        item: (props: { item: { value?: string | number } }) => '*' + String(props.item.value ?? '') + '*'
      }
    })
    expect(wrapper.text()).toContain('自定义标题')
    expect(wrapper.text()).toContain('*ok*')
  })
})
