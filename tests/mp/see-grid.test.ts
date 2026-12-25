/**
 * SeeGrid / SeeGridItem 微信小程序（MP-WEIXIN）专项测试
 * 验证小程序端点击事件、可点击项的 button 语义与 tabindex、非法与小数 columns，
 * 以及键盘处理仅在 H5 生效
 */
import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import { h, nextTick } from 'vue'
import SeeGrid from '../../uni_modules/see-u-ui/components/see-grid/see-grid.vue'
import SeeGridItem from '../../uni_modules/see-u-ui/components/see-grid/see-grid-item.vue'

const mountGrid = (gridProps: Record<string, unknown>, itemProps: Record<string, unknown> = {}) =>
  mount(SeeGrid, {
    props: gridProps,
    slots: { default: () => [h(SeeGridItem, { text: 'a', index: 0, ...itemProps }), h(SeeGridItem, { text: 'b', index: 1 })] }
  })
const widths = (w: ReturnType<typeof mount>) => w.findAll('.see-grid-item').map((i) => /width:\s*([^;]+)/.exec(i.attributes('style') || '')?.[1])

describe('SeeGrid (MP-WEIXIN)', () => {
  it('点击宫格项触发 onClick 并携带 index', async () => {
    const w = mountGrid({ isClickable: true })
    await w.findAll('.see-grid-item')[1].trigger('click')
    expect(w.findAllComponents(SeeGridItem)[1].emitted('onClick')?.[0]).toEqual([1])
  })

  it('可点击宫格项具有 button 语义并可聚焦', () => {
    const w = mountGrid({ isClickable: true })
    expect(w.findAll('.see-grid-item').map((i) => i.attributes('role'))).toEqual(['button', 'button'])
    expect(w.findAll('.see-grid-item').map((i) => i.attributes('tabindex'))).toEqual(['0', '0'])
  })

  it('不可点击宫格项不具有 button 语义', () => {
    const w = mountGrid({})
    expect(w.find('.see-grid-item').attributes('role')).toBeUndefined()
  })

  it('columns 非法时回退为 4 列', () => {
    for (const bad of [0, -2, NaN, Infinity]) {
      const w = mountGrid({ columns: bad })
      expect(widths(w)).toEqual(['25%', '25%'])
    }
  })

  it('columns 为小数时向下取整', () => {
    const w = mountGrid({ columns: 2.5 })
    expect(widths(w)).toEqual(['50%', '50%'])
  })

  it('小程序端不处理键盘事件', async () => {
    const w = mountGrid({ isClickable: true })
    w.findAll('.see-grid-item')[1].element.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }))
    await nextTick()
    expect(w.findAllComponents(SeeGridItem)[1].emitted('onClick')).toBeUndefined()
  })
})
