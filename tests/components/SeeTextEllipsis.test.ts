import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { mount } from '@vue/test-utils'
import { nextTick } from 'vue'
import SeeTextEllipsis from '../../uni_modules/see-u-ui/components/see-text-ellipsis/see-text-ellipsis.vue'
import type { SeeTextEllipsisExpose } from '../../uni_modules/see-u-ui/components/see-text-ellipsis/type'

const LONG =
  'SeeYouUI 是面向 uni-app 的跨端 Vue3 组件库，覆盖 H5、小程序与 App。文本省略组件可以对过长内容按行数裁切，并提供展开与收起，适合商品详情、评论列表与公告摘要等场景。'

describe('SeeTextEllipsis', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })
  afterEach(() => {
    vi.useRealTimers()
  })

  it('renders content', () => {
    const wrapper = mount(SeeTextEllipsis, { props: { content: 'hello' } })
    expect(wrapper.text()).toContain('hello')
    expect(wrapper.find('.see-text-ellipsis').exists()).toBe(true)
  })

  it('applies line-clamp style when collapsed at end', () => {
    const wrapper = mount(SeeTextEllipsis, { props: { content: LONG, rows: 2 } })
    const style = wrapper.find('.see-text-ellipsis__content').attributes('style') || ''
    expect(style).toContain('line-clamp')
  })

  it('middle position truncates with dots when not expandable', () => {
    const wrapper = mount(SeeTextEllipsis, {
      props: { content: LONG, position: 'middle', isExpandable: false }
    })
    const text = wrapper.find('.see-text-ellipsis__content').text()
    expect(text).toContain('...')
    expect(text.length).toBeLessThan(LONG.length)
  })

  it('toggle expose expands and emits events', async () => {
    const wrapper = mount(SeeTextEllipsis, { props: { content: LONG, rows: 1 } })
    const exposed = wrapper.vm as unknown as SeeTextEllipsisExpose
    exposed.toggle(true)
    await nextTick()
    expect(wrapper.emitted('onExpand')).toBeTruthy()
    expect(wrapper.emitted('onClickAction')?.[0]).toEqual([true])
    const style = wrapper.find('.see-text-ellipsis__content').attributes('style') || ''
    expect(style.includes('-webkit-line-clamp')).toBe(false)

    await wrapper.find('.see-text-ellipsis__action').trigger('tap')
    await nextTick()
    expect(wrapper.emitted('onCollapse')).toBeTruthy()
  })

  it('hides action when isExpandable=false', () => {
    const wrapper = mount(SeeTextEllipsis, {
      props: { content: LONG, isExpandable: false }
    })
    expect(wrapper.find('.see-text-ellipsis__action').exists()).toBe(false)
  })

  it('start position truncates with dots prefix', () => {
    const wrapper = mount(SeeTextEllipsis, {
      props: { content: LONG, position: 'start', isExpandable: false, dots: '…' }
    })
    const text = wrapper.find('.see-text-ellipsis__content').text()
    expect(text.startsWith('…')).toBe(true)
    expect(text.length).toBeLessThan(LONG.length)
  })

  it('respects customClass on root', () => {
    const wrapper = mount(SeeTextEllipsis, {
      props: { content: 'x', customClass: 'my-te' }
    })
    expect(wrapper.find('.see-text-ellipsis').classes()).toContain('my-te')
  })
})
