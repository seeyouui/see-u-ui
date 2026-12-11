import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import SeeHighlight from '../../uni_modules/see-u-ui/components/see-highlight/see-highlight.vue'

describe('SeeHighlight', () => {
  it('renders plain text when no keywords', () => {
    const wrapper = mount(SeeHighlight, {
      props: { sourceString: 'hello world' }
    })
    expect(wrapper.text()).toBe('hello world')
    expect(wrapper.find('.see-highlight__mark').exists()).toBe(false)
  })

  it('highlights a single keyword', () => {
    const wrapper = mount(SeeHighlight, {
      props: { sourceString: '欢迎使用 SeeYouUI 组件库', keywords: 'SeeYouUI' }
    })
    const marks = wrapper.findAll('.see-highlight__mark')
    expect(marks).toHaveLength(1)
    expect(marks[0].text()).toBe('SeeYouUI')
    expect(wrapper.attributes('role')).toBe('text')
  })

  it('supports multiple keywords case-insensitively by default', () => {
    const wrapper = mount(SeeHighlight, {
      props: {
        sourceString: 'Vue3 and uni-app and VUE3',
        keywords: ['Vue3', 'uni-app']
      }
    })
    const marks = wrapper.findAll('.see-highlight__mark')
    expect(marks.map((m) => m.text())).toEqual(['Vue3', 'uni-app', 'VUE3'])
  })

  it('respects isCaseSensitive', () => {
    const wrapper = mount(SeeHighlight, {
      props: {
        sourceString: 'SeeYouUI / seeyouui',
        keywords: 'SeeYouUI',
        isCaseSensitive: true
      }
    })
    const marks = wrapper.findAll('.see-highlight__mark')
    expect(marks).toHaveLength(1)
    expect(marks[0].text()).toBe('SeeYouUI')
  })

  it('auto-escapes regex special characters', () => {
    const wrapper = mount(SeeHighlight, {
      props: { sourceString: 'price is $5.00 (ok)', keywords: '$5.00' }
    })
    expect(wrapper.find('.see-highlight__mark').text()).toBe('$5.00')
  })

  it('emits onClickHighlight for marked segments only', async () => {
    const wrapper = mount(SeeHighlight, {
      props: { sourceString: 'a SeeYouUI b', keywords: 'SeeYouUI' }
    })
    await wrapper.find('.see-highlight__mark').trigger('tap')
    expect(wrapper.emitted('onClickHighlight')?.[0]?.[0]).toEqual({ text: 'SeeYouUI', index: 0 })
  })
})
