import { describe, it, expect, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import { nextTick, reactive } from 'vue'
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

  it('does not scan the keyword list for each segment when only the text changes', async () => {
    const keywords = Array.from({ length: 128 }, (_, i) => 'SKU-' + (1000 + i))
    const wrapper = mount(SeeHighlight, { props: { sourceString: keywords[0], keywords } })
    const plain = 'unmatched prefix '
    const lower = vi.spyOn(String.prototype, 'toLowerCase')
    try {
      await wrapper.setProps({ sourceString: plain + 'sku-1127' })
      const inputs = lower.mock.contexts.map(String)
      expect(inputs.filter((text) => text === plain)).toHaveLength(1)
      expect(inputs).not.toContain(keywords[0])
    } finally {
      lower.mockRestore()
    }
    expect(wrapper.get('.see-highlight__mark').text()).toBe('sku-1127')
  })

  it('keeps alternation order and click indexes with duplicates and reactive edits', async () => {
    const raw = ['ab', 'a', 'ab', '']
    const keywords = reactive(raw)
    const wrapper = mount(SeeHighlight, { props: { sourceString: '', keywords } })
    const marks = () => wrapper.findAll('.see-highlight__mark').map((node) => node.text())
    raw[0] = 'z'
    await wrapper.setProps({ sourceString: 'ab aba', isCaseSensitive: true })
    expect(marks()).toEqual(['ab', 'ab', 'a'])
    keywords.splice(0, 1, 'a')
    await nextTick()
    expect(marks()).toEqual(['a', 'a', 'a'])
    for (const node of wrapper.findAll('.see-highlight__seg')) await node.trigger('tap')
    expect(wrapper.emitted('onClickHighlight')).toEqual([0, 1, 2].map((index) => [{ text: 'a', index }]))
  })

  it('keeps literal classification after custom regex splitting and invalid pattern fallback', async () => {
    const wrapper = mount(SeeHighlight, { props: { sourceString: 'foo bar f.o', keywords: ['f.o', 'bar'], isAutoEscape: false } })
    const marks = () => wrapper.findAll('.see-highlight__mark').map((node) => node.text())
    expect(marks()).toEqual(['bar', 'f.o'])
    await wrapper.setProps({ sourceString: '+ foo +', keywords: '+' })
    expect(wrapper.get('.see-highlight__plain').text()).toBe('+ foo +')
    expect(marks()).toEqual([])
    await wrapper.setProps({ isAutoEscape: true })
    expect(marks()).toEqual(['+', '+'])
    await wrapper.setProps({ sourceString: 'Σςσ', keywords: ['Σ'] })
    expect(marks()).toEqual(['Σ', 'σ'])
    await wrapper.setProps({ isCaseSensitive: true })
    expect(marks()).toEqual(['Σ'])
  })
})
