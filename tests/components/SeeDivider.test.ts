import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import SeeDivider from '../../uni_modules/see-u-ui/components/see-divider/see-divider.vue'

describe('SeeDivider', () => {
  it('renders separator role', () => {
    const wrapper = mount(SeeDivider)
    expect(wrapper.attributes('role')).toBe('separator')
    expect(wrapper.attributes('aria-orientation')).toBe('horizontal')
  })

  it('renders content text', () => {
    const wrapper = mount(SeeDivider, { props: { content: '文本' } })
    expect(wrapper.text()).toContain('文本')
    expect(wrapper.classes()).toContain('see-divider--with-content')
    expect(wrapper.classes()).toContain('see-divider--content-center')
  })

  it('supports content position', () => {
    const left = mount(SeeDivider, { props: { content: '左', contentPosition: 'left' } })
    expect(left.classes()).toContain('see-divider--content-left')
    const right = mount(SeeDivider, { props: { content: '右', contentPosition: 'right' } })
    expect(right.classes()).toContain('see-divider--content-right')
  })

  it('supports dashed and hairline classes', () => {
    const wrapper = mount(SeeDivider, { props: { isDashed: true, isHairline: true } })
    expect(wrapper.classes()).toContain('see-divider--dashed')
    expect(wrapper.classes()).toContain('see-divider--hairline')
  })

  it('vertical mode hides content and sets orientation', () => {
    const wrapper = mount(SeeDivider, { props: { isVertical: true, content: '隐藏' } })
    expect(wrapper.classes()).toContain('see-divider--vertical')
    expect(wrapper.attributes('aria-orientation')).toBe('vertical')
    expect(wrapper.text()).not.toContain('隐藏')
  })

  it('slot content works', () => {
    const wrapper = mount(SeeDivider, {
      slots: { default: '<text class="x">插槽</text>' }
    })
    expect(wrapper.text()).toContain('插槽')
  })

  it('ariaLabel passthrough', () => {
    const wrapper = mount(SeeDivider, { props: { ariaLabel: '章节分隔' } })
    expect(wrapper.attributes('aria-label')).toBe('章节分隔')
  })
})
