import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import { h } from 'vue'
import SeeCellGroup from '../../uni_modules/see-u-ui/components/see-cell-group/see-cell-group.vue'
import SeeCell from '../../uni_modules/see-u-ui/components/see-cell/see-cell.vue'

describe('SeeCellGroup', () => {
  it('renders title and cells', () => {
    const wrapper = mount(SeeCellGroup, {
      props: { title: '设置' },
      slots: {
        default: () => [h(SeeCell, { title: '昵称', value: 'Mike' }), h(SeeCell, { title: '手机号' })]
      }
    })
    expect(wrapper.text()).toContain('设置')
    expect(wrapper.text()).toContain('昵称')
    expect(wrapper.text()).toContain('Mike')
    expect(wrapper.text()).toContain('手机号')
    expect(wrapper.attributes('role')).toBe('group')
    expect(wrapper.attributes('aria-label')).toBe('设置')
  })

  it('applies inset class', () => {
    const wrapper = mount(SeeCellGroup, {
      props: { title: '账号', isInset: true }
    })
    expect(wrapper.classes()).toContain('see-cell-group--inset')
    expect(wrapper.classes()).toContain('see-cell-group--inset-border')
  })

  it('hides outer border when border=false', () => {
    const wrapper = mount(SeeCellGroup, {
      props: { border: false }
    })
    expect(wrapper.classes()).not.toContain('see-cell-group--border')
    expect(wrapper.classes()).not.toContain('see-cell-group--inset-border')
  })

  it('supports title slot', () => {
    const wrapper = mount(SeeCellGroup, {
      slots: {
        title: () => h('text', { class: 'custom' }, '自定义标题')
      }
    })
    expect(wrapper.find('.see-cell-group__title').text()).toContain('自定义标题')
  })

  it('uses ariaLabel when title empty', () => {
    const wrapper = mount(SeeCellGroup, {
      props: { ariaLabel: '列表分组' }
    })
    expect(wrapper.attributes('aria-label')).toBe('列表分组')
  })

  it('default border class on non-inset', () => {
    const wrapper = mount(SeeCellGroup, {})
    expect(wrapper.classes()).toContain('see-cell-group--border')
  })
})
