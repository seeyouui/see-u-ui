import { describe, it, expect, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import { nextTick } from 'vue'
import SeeLoadMore from '../../uni_modules/see-u-ui/components/see-load-more/see-load-more.vue'

vi.mock('../../uni_modules/see-u-ui/locale', () => ({
  useI18n: () => ({
    t: (key: string) =>
      ({
        'loadMore.more': '加载更多',
        'loadMore.loading': '加载中...',
        'loadMore.finished': '没有更多了',
        'loadMore.error': '加载失败，点击重试'
      })[key] || key
  })
}))

describe('SeeLoadMore', () => {
  it('renders more state by default', () => {
    const wrapper = mount(SeeLoadMore)
    expect(wrapper.text()).toContain('加载更多')
    expect(wrapper.classes()).toContain('see-load-more--more')
    expect(wrapper.attributes('role')).toBe('button')
  })

  it('renders loading with aria-busy', () => {
    const wrapper = mount(SeeLoadMore, { props: { status: 'loading' } })
    expect(wrapper.text()).toContain('加载中...')
    expect(wrapper.attributes('aria-busy')).toBe('true')
    expect(wrapper.attributes('role')).toBe('status')
  })

  it('renders finished and error texts', () => {
    const finished = mount(SeeLoadMore, { props: { status: 'finished' } })
    expect(finished.text()).toContain('没有更多了')
    const error = mount(SeeLoadMore, { props: { status: 'error' } })
    expect(error.text()).toContain('加载失败，点击重试')
    expect(error.attributes('role')).toBe('button')
  })

  it('supports custom texts and line/dot', () => {
    const line = mount(SeeLoadMore, { props: { status: 'finished', isLine: true, finishedText: '到底啦' } })
    expect(line.text()).toContain('到底啦')
    expect(line.findAll('.see-load-more__line')).toHaveLength(2)

    const dot = mount(SeeLoadMore, { props: { status: 'finished', isDot: true } })
    expect(dot.find('.see-load-more__dot').exists()).toBe(true)
    expect(dot.text()).not.toContain('没有更多了')
  })

  it('emits onLoad for more and error when clickable', async () => {
    const more = mount(SeeLoadMore, { props: { status: 'more' } })
    await more.trigger('tap')
    expect(more.emitted('onLoad')).toHaveLength(1)
    expect(more.emitted('onClick')?.[0]?.[0]).toBe('more')

    const error = mount(SeeLoadMore, { props: { status: 'error' } })
    await error.trigger('tap')
    expect(error.emitted('onLoad')).toHaveLength(1)
  })

  it('does not emit onLoad while loading or finished', async () => {
    const loading = mount(SeeLoadMore, { props: { status: 'loading' } })
    await loading.trigger('tap')
    expect(loading.emitted('onLoad')).toBeUndefined()
    expect(loading.emitted('onClick')?.[0]?.[0]).toBe('loading')

    const finished = mount(SeeLoadMore, { props: { status: 'finished' } })
    await finished.trigger('tap')
    expect(finished.emitted('onLoad')).toBeUndefined()
  })

  it('respects isClickable=false', async () => {
    const wrapper = mount(SeeLoadMore, { props: { status: 'more', isClickable: false } })
    expect(wrapper.attributes('role')).toBe('status')
    await wrapper.trigger('tap')
    expect(wrapper.emitted('onLoad')).toBeUndefined()
  })
})
