import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mount } from '@vue/test-utils'
import SeePagination from '../../uni_modules/see-u-ui/components/see-pagination/see-pagination.vue'

describe('SeePagination', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  // ========== 基础渲染 ==========

  it('基础渲染', () => {
    const wrapper = mount(SeePagination, {
      props: { modelValue: 1, total: 100 }
    })
    expect(wrapper.find('.see-pagination').exists()).toBe(true)
  })

  // ========== button 模式 ==========

  it('button 模式渲染页码', () => {
    const wrapper = mount(SeePagination, {
      props: { modelValue: 1, total: 100, mode: 'button' }
    })
    expect(wrapper.find('.see-pagination__current').exists()).toBe(true)
    expect(wrapper.text()).toContain('1')
  })

  it('button 模式显示总页数', () => {
    const wrapper = mount(SeePagination, {
      props: { modelValue: 1, total: 100, pageSize: 10, mode: 'button' }
    })
    expect(wrapper.text()).toContain('10')
  })

  // ========== simple 模式 ==========

  it('simple 模式渲染', () => {
    const wrapper = mount(SeePagination, {
      props: { modelValue: 1, total: 100, mode: 'simple' }
    })
    expect(wrapper.find('.see-pagination__simple-text').exists()).toBe(true)
    expect(wrapper.text()).toContain('1 / 10')
  })

  // ========== number 模式 ==========

  it('number 模式渲染页码', () => {
    const wrapper = mount(SeePagination, {
      props: { modelValue: 1, total: 100, pageSize: 10, mode: 'number' }
    })
    expect(wrapper.findAll('.see-pagination__page').length).toBeGreaterThan(0)
  })

  it('number 模式总页数少于 maxPages 时全部显示', () => {
    const wrapper = mount(SeePagination, {
      props: { modelValue: 1, total: 50, pageSize: 10, mode: 'number', maxPages: 7 }
    })
    // 5 页全部显示
    expect(wrapper.findAll('.see-pagination__page').length).toBe(5)
  })

  it('number 模式总页数大于 maxPages 时显示省略号', () => {
    const wrapper = mount(SeePagination, {
      props: { modelValue: 5, total: 200, pageSize: 10, mode: 'number', maxPages: 7 }
    })
    // 应该有省略号
    const ellipsis = wrapper.findAll('.see-pagination__page--ellipsis')
    expect(ellipsis.length).toBeGreaterThan(0)
  })

  it('当前页码高亮', () => {
    const wrapper = mount(SeePagination, {
      props: { modelValue: 3, total: 100, pageSize: 10, mode: 'number' }
    })
    const activePage = wrapper.find('.see-pagination__page--active')
    expect(activePage.exists()).toBe(true)
    expect(activePage.text()).toBe('3')
  })

  // ========== 翻页 ==========

  it('点击下一页触发 onChange', async () => {
    const wrapper = mount(SeePagination, {
      props: { modelValue: 1, total: 100, pageSize: 10, mode: 'button' }
    })
    const nextBtn = wrapper.findAll('.see-pagination__btn')[1]
    await nextBtn.trigger('tap')
    expect(wrapper.emitted('onChange')).toBeTruthy()
    expect(wrapper.emitted('onChange')![0]).toEqual([2, 10])
  })

  it('点击上一页触发 onChange', async () => {
    const wrapper = mount(SeePagination, {
      props: { modelValue: 5, total: 100, pageSize: 10, mode: 'button' }
    })
    const prevBtn = wrapper.findAll('.see-pagination__btn')[0]
    await prevBtn.trigger('tap')
    expect(wrapper.emitted('onChange')).toBeTruthy()
    expect(wrapper.emitted('onChange')![0]).toEqual([4, 10])
  })

  it('第一页时上一页禁用', async () => {
    const wrapper = mount(SeePagination, {
      props: { modelValue: 1, total: 100, pageSize: 10, mode: 'button' }
    })
    const prevBtn = wrapper.findAll('.see-pagination__btn')[0]
    expect(prevBtn.classes()).toContain('see-pagination__btn--disabled')
    await prevBtn.trigger('tap')
    expect(wrapper.emitted('onChange')).toBeFalsy()
  })

  it('最后一页时下一页禁用', async () => {
    const wrapper = mount(SeePagination, {
      props: { modelValue: 10, total: 100, pageSize: 10, mode: 'button' }
    })
    const nextBtn = wrapper.findAll('.see-pagination__btn')[1]
    expect(nextBtn.classes()).toContain('see-pagination__btn--disabled')
    await nextBtn.trigger('tap')
    expect(wrapper.emitted('onChange')).toBeFalsy()
  })

  // ========== number 模式点击页码 ==========

  it('number 模式点击页码触发 onChange', async () => {
    const wrapper = mount(SeePagination, {
      props: { modelValue: 1, total: 50, pageSize: 10, mode: 'number' }
    })
    const pages = wrapper.findAll('.see-pagination__page')
    await pages[2].trigger('tap') // 点击第 3 页
    expect(wrapper.emitted('onChange')).toBeTruthy()
  })

  it('number 模式点击省略号不触发', async () => {
    const wrapper = mount(SeePagination, {
      props: { modelValue: 5, total: 200, pageSize: 10, mode: 'number', maxPages: 7 }
    })
    const ellipsis = wrapper.find('.see-pagination__page--ellipsis')
    if (ellipsis.exists()) {
      await ellipsis.trigger('tap')
      expect(wrapper.emitted('onChange')).toBeFalsy()
    }
  })

  // ========== 总数显示 ==========

  it('isShowTotal 显示总数', () => {
    const wrapper = mount(SeePagination, {
      props: { modelValue: 1, total: 100, isShowTotal: true }
    })
    expect(wrapper.text()).toContain('100 items')
  })

  // ========== 自定义文字 ==========

  it('自定义 prevText 和 nextText', () => {
    const wrapper = mount(SeePagination, {
      props: { modelValue: 5, total: 100, mode: 'button', prevText: '上一页', nextText: '下一页' }
    })
    expect(wrapper.text()).toContain('上一页')
    expect(wrapper.text()).toContain('下一页')
  })

  // ========== 禁用 ==========

  it('全局禁用不响应点击', async () => {
    const wrapper = mount(SeePagination, {
      props: { modelValue: 5, total: 100, mode: 'button', isDisabled: true }
    })
    const nextBtn = wrapper.findAll('.see-pagination__btn')[1]
    await nextBtn.trigger('tap')
    expect(wrapper.emitted('onChange')).toBeFalsy()
  })

  // ========== 空状态 ==========

  it('total=0 时不崩溃', () => {
    const wrapper = mount(SeePagination, {
      props: { modelValue: 1, total: 0 }
    })
    expect(wrapper.find('.see-pagination').exists()).toBe(true)
  })

  // ========== 分页算法验证 ==========

  it('分页算法：第一页居前显示', () => {
    const wrapper = mount(SeePagination, {
      props: { modelValue: 1, total: 200, pageSize: 10, mode: 'number', maxPages: 7 }
    })
    const pages = wrapper.findAll('.see-pagination__page')
    expect(pages[0].text()).toBe('1')
  })

  it('分页算法：最后一页居后显示', () => {
    const wrapper = mount(SeePagination, {
      props: { modelValue: 20, total: 200, pageSize: 10, mode: 'number', maxPages: 7 }
    })
    const pages = wrapper.findAll('.see-pagination__page')
    expect(pages[pages.length - 1].text()).toBe('20')
  })

  it('renders size changer options and emits onChange with new size', async () => {
    const wrapper = mount(SeePagination, {
      props: {
        modelValue: 2,
        total: 200,
        pageSize: 10,
        isShowSizeChanger: true,
        pageSizeOptions: [10, 20, 50]
      }
    })
    const opts = wrapper.findAll('.see-pagination__size-option')
    expect(opts).toHaveLength(3)
    expect(opts[0].classes()).toContain('see-pagination__size-option--active')
    await opts[1].trigger('tap')
    expect(wrapper.emitted('onChange')?.[0]).toEqual([1, 20])
  })

  it('respects maxPages when rendering page buttons', () => {
    const wrapper = mount(SeePagination, {
      props: { modelValue: 1, total: 500, pageSize: 10, maxPages: 5, mode: 'number' }
    })
    // first page: 1..5 + ellipsis + last => numeric buttons <= maxPages+1 (last)
    const nums = wrapper.findAll('.see-pagination__page').filter((n) => !n.classes().includes('see-pagination__page--ellipsis'))
    expect(nums.length).toBeLessThanOrEqual(6)
    expect(wrapper.find('.see-pagination__page--ellipsis').exists()).toBe(true)
  })

  it('disables interaction when isDisabled', async () => {
    const wrapper = mount(SeePagination, {
      props: { modelValue: 2, total: 100, pageSize: 10, isDisabled: true }
    })
    expect(wrapper.find('.see-pagination').classes()).toContain('see-pagination--disabled')
  })
})

describe('SeePagination keyboard and edge cases', () => {
  const pagesOf = (w: ReturnType<typeof mount>) => w.findAll('.see-pagination__page').map((p) => p.text())

  it('makes prev, next, page and size buttons focusable and removes disabled ones from the tab order', () => {
    const w = mount(SeePagination, { props: { modelValue: 1, total: 100, isShowSizeChanger: true } })
    const btns = w.findAll('.see-pagination__btn')
    expect(btns[0].attributes('role')).toBe('button')
    expect(btns[0].attributes('tabindex')).toBe('-1')
    expect(btns[0].attributes('aria-disabled')).toBe('true')
    expect(btns[1].attributes('tabindex')).toBe('0')
    const pages = w.findAll('.see-pagination__page')
    expect(pages[0].attributes('tabindex')).toBe('0')
    expect(pages[0].attributes('aria-current')).toBe('page')
    const ellipsis = pages.find((p) => p.classes().includes('see-pagination__page--ellipsis'))!
    expect(ellipsis.attributes('tabindex')).toBeUndefined()
    expect(w.findAll('.see-pagination__size-option').map((o) => o.attributes('tabindex'))).toEqual(['0', '0', '0', '0'])
  })

  it('removes every control from the tab order when disabled', () => {
    const w = mount(SeePagination, { props: { modelValue: 3, total: 100, isDisabled: true, isShowSizeChanger: true } })
    expect(w.findAll('.see-pagination__btn').map((b) => b.attributes('tabindex'))).toEqual(['-1', '-1'])
    expect(w.findAll('.see-pagination__page').filter((p) => p.attributes('tabindex') === '0')).toHaveLength(0)
    expect(w.findAll('.see-pagination__size-option').every((o) => o.attributes('tabindex') === '-1')).toBe(true)
  })

  it('activates prev, next, page and size buttons with Enter or Space', async () => {
    const w = mount(SeePagination, { props: { modelValue: 3, total: 100, isShowSizeChanger: true } })
    const btns = w.findAll('.see-pagination__btn')
    await btns[1].trigger('keydown', { key: 'Enter' })
    expect(w.emitted('update:modelValue')?.[0]).toEqual([4])
    await btns[0].trigger('keydown', { key: ' ' })
    expect(w.emitted('update:modelValue')?.[1]).toEqual([2])
    await w.findAll('.see-pagination__page')[5].trigger('keydown', { key: 'Enter' })
    expect(w.emitted('update:modelValue')?.[2]).toEqual([6])
    await w.findAll('.see-pagination__size-option')[1].trigger('keydown', { key: 'Enter' })
    expect(w.emitted('onChange')?.[3]).toEqual([2, 20])
  })

  it('ignores repeated keydown and unrelated keys', async () => {
    const w = mount(SeePagination, { props: { modelValue: 3, total: 100 } })
    const next = w.findAll('.see-pagination__btn')[1]
    await next.trigger('keydown', { key: 'Enter', repeat: true })
    await next.trigger('keydown', { key: 'a' })
    expect(w.emitted('update:modelValue')).toBeUndefined()
  })

  it('does not change the page when a disabled page button is clicked', async () => {
    const w = mount(SeePagination, { props: { modelValue: 2, total: 100, isDisabled: true } })
    await w.findAll('.see-pagination__page')[3].trigger('tap')
    expect(w.emitted('update:modelValue')).toBeUndefined()
  })

  it('does not re-emit when the current page is clicked', async () => {
    const w = mount(SeePagination, { props: { modelValue: 2, total: 100 } })
    await w.findAll('.see-pagination__page')[1].trigger('tap')
    expect(w.emitted('update:modelValue')).toBeUndefined()
    expect(w.emitted('onChange')).toBeUndefined()
  })

  it('falls back to one page when pageSize is 0, negative or NaN', async () => {
    for (const pageSize of [0, -5, NaN]) {
      const w = mount(SeePagination, { props: { modelValue: 1, total: 100, pageSize } })
      expect(pagesOf(w)).toEqual(['1', '2', '3', '4', '5', '6', '7', '...', '10'])
    }
  })

  it('renders a single page when total is NaN or negative and next does not emit NaN', async () => {
    for (const total of [NaN, -10]) {
      const w = mount(SeePagination, { props: { modelValue: 1, total } })
      expect(pagesOf(w)).toEqual(['1'])
      await w.findAll('.see-pagination__btn')[1].trigger('tap')
      expect(w.emitted('update:modelValue')).toBeUndefined()
    }
  })

  it('treats an out-of-range current page as the last page', async () => {
    const w = mount(SeePagination, { props: { modelValue: 50, total: 100 } })
    const active = w.findAll('.see-pagination__page').find((p) => p.classes().includes('see-pagination__page--active'))
    expect(active?.text()).toBe('10')
    expect(w.findAll('.see-pagination__btn')[1].attributes('aria-disabled')).toBe('true')
    await w.findAll('.see-pagination__btn')[0].trigger('tap')
    expect(w.emitted('update:modelValue')?.[0]).toEqual([9])
  })

  it('treats a current page of 0, negative or NaN as the first page', async () => {
    for (const modelValue of [0, -3, NaN]) {
      const w = mount(SeePagination, { props: { modelValue, total: 100, mode: 'simple' } })
      expect(w.find('.see-pagination__simple-text').text()).toBe('1 / 10')
      await w.findAll('.see-pagination__btn')[1].trigger('tap')
      expect(w.emitted('update:modelValue')?.[0]).toEqual([2])
      expect(w.findAll('.see-pagination__btn')[0].attributes('tabindex')).toBe('-1')
    }
  })

  it('falls back to the default maxPages when it is invalid', () => {
    for (const maxPages of [0, -3, NaN]) {
      const w = mount(SeePagination, { props: { modelValue: 1, total: 100, maxPages } })
      expect(pagesOf(w)).toEqual(['1', '2', '3', '4', '5', '6', '7', '...', '10'])
    }
  })

  it('ignores invalid size options and a non-array pageSizeOptions', async () => {
    const w = mount(SeePagination, {
      props: { modelValue: 1, total: 100, isShowSizeChanger: true, pageSizeOptions: [0, -1, 20, NaN] }
    })
    expect(w.findAll('.see-pagination__size-option').map((o) => o.text())).toEqual(['20'])
    const n = mount(SeePagination, {
      props: { modelValue: 1, total: 100, isShowSizeChanger: true, pageSizeOptions: null as any }
    })
    expect(n.findAll('.see-pagination__size-option')).toHaveLength(0)
  })

  it('renders number mode for an unknown mode', () => {
    const w = mount(SeePagination, { props: { modelValue: 1, total: 100, mode: 'weird' as any } })
    expect(pagesOf(w).length).toBeGreaterThan(0)
  })
})
