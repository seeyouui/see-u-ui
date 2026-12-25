/**
 * SeePagination 微信小程序（MP-WEIXIN）专项测试
 * 验证小程序端翻页、页码点击、每页条数切换、禁用、非法 total / pageSize / current / maxPages、
 * 按钮语义与 tabindex，以及键盘处理仅在 H5 生效
 */
import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import SeePagination from '../../uni_modules/see-u-ui/components/see-pagination/see-pagination.vue'

const pagesOf = (w: ReturnType<typeof mount>) => w.findAll('.see-pagination__page').map((p) => p.text())

describe('SeePagination (MP-WEIXIN)', () => {
  it('点击下一页 / 上一页 / 页码切换并触发事件', async () => {
    const w = mount(SeePagination, { props: { modelValue: 3, total: 100 } })
    const btns = w.findAll('.see-pagination__btn')
    await btns[1].trigger('tap')
    expect(w.emitted('update:modelValue')?.[0]).toEqual([4])
    await btns[0].trigger('tap')
    expect(w.emitted('update:modelValue')?.[1]).toEqual([2])
    await w.findAll('.see-pagination__page')[5].trigger('tap')
    expect(w.emitted('onChange')?.[2]).toEqual([6, 10])
  })

  it('禁用时点击页码不切换', async () => {
    const w = mount(SeePagination, { props: { modelValue: 2, total: 100, isDisabled: true } })
    await w.findAll('.see-pagination__page')[3].trigger('tap')
    expect(w.emitted('update:modelValue')).toBeUndefined()
  })

  it('按钮暴露 button 语义与 tabindex，禁用按钮移出 Tab 顺序', () => {
    const w = mount(SeePagination, { props: { modelValue: 1, total: 100 } })
    const btns = w.findAll('.see-pagination__btn')
    expect(btns[0].attributes('role')).toBe('button')
    expect(btns.map((b) => b.attributes('tabindex'))).toEqual(['-1', '0'])
  })

  it('pageSize 为 0 或负数时回退为默认每页条数', () => {
    for (const pageSize of [0, -5]) {
      const w = mount(SeePagination, { props: { modelValue: 1, total: 100, pageSize } })
      expect(pagesOf(w)).toEqual(['1', '2', '3', '4', '5', '6', '7', '...', '10'])
    }
  })

  it('current 越界时按最后一页处理，上一页回到倒数第二页', async () => {
    const w = mount(SeePagination, { props: { modelValue: 50, total: 100 } })
    await w.findAll('.see-pagination__btn')[0].trigger('tap')
    expect(w.emitted('update:modelValue')?.[0]).toEqual([9])
  })

  it('total 为 NaN 时只渲染一页', () => {
    const w = mount(SeePagination, { props: { modelValue: 1, total: NaN } })
    expect(pagesOf(w)).toEqual(['1'])
  })

  it('切换每页条数时触发 onChange', async () => {
    const w = mount(SeePagination, { props: { modelValue: 2, total: 200, isShowSizeChanger: true } })
    await w.findAll('.see-pagination__size-option')[1].trigger('tap')
    expect(w.emitted('onChange')?.[0]).toEqual([1, 20])
  })

  it('小程序端不处理键盘事件', async () => {
    const w = mount(SeePagination, { props: { modelValue: 3, total: 100 } })
    await w.findAll('.see-pagination__btn')[1].trigger('keydown', { key: 'Enter' })
    await w.findAll('.see-pagination__page')[5].trigger('keydown', { key: ' ' })
    expect(w.emitted('update:modelValue')).toBeUndefined()
  })
})
