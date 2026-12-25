import { h, nextTick } from 'vue'
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mount } from '@vue/test-utils'
import SeeGrid from '../../uni_modules/see-u-ui/components/see-grid/see-grid.vue'
import SeeGridItem from '../../uni_modules/see-u-ui/components/see-grid/see-grid-item.vue'

describe('SeeGrid 组件测试', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  describe('基本渲染', () => {
    it('应该能够正常渲染', () => {
      const wrapper = mount(SeeGrid, {
        slots: { default: '<text>内容</text>' }
      })
      expect(wrapper.exists()).toBe(true)
      expect(wrapper.find('.see-grid').exists()).toBe(true)
    })
  })

  describe('Props 默认值', () => {
    it('应该有正确的默认值', () => {
      const wrapper = mount(SeeGrid)
      expect(wrapper.props('columns')).toBe(4)
      expect(wrapper.props('gap')).toBe(0)
      expect(wrapper.props('border')).toBe(false)
      expect(wrapper.props('isSquare')).toBe(false)
      expect(wrapper.props('isClickable')).toBe(false)
    })
  })

  describe('样式', () => {
    it('应该应用 gap', () => {
      const wrapper = mount(SeeGrid, {
        props: { gap: 16 }
      })
      const style = wrapper.find('.see-grid').attributes('style')
      expect(style).toContain('gap: 16rpx')
    })

    it('应该应用字符串 gap', () => {
      const wrapper = mount(SeeGrid, {
        props: { gap: '20rpx' }
      })
      const style = wrapper.find('.see-grid').attributes('style')
      expect(style).toContain('gap: 20rpx')
    })

    it('border=true 应该添加边框', () => {
      const wrapper = mount(SeeGrid, {
        props: { border: true }
      })
      expect(wrapper.find('.see-grid--border').exists()).toBe(true)
      const style = wrapper.find('.see-grid').attributes('style')
      expect(style).toContain('border-top')
      expect(style).toContain('border-left')
    })
  })

  describe('CSS 类名', () => {
    it('isSquare=true 应该添加 square 类', () => {
      const wrapper = mount(SeeGrid, {
        props: { isSquare: true }
      })
      expect(wrapper.find('.see-grid--square').exists()).toBe(true)
    })
  })
})

describe('SeeGridItem 组件测试', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  describe('基本渲染', () => {
    it('应该能够正常渲染', () => {
      const wrapper = mount(SeeGridItem)
      expect(wrapper.exists()).toBe(true)
      expect(wrapper.find('.see-grid-item').exists()).toBe(true)
    })
  })

  describe('Props', () => {
    it('应该渲染 icon', () => {
      const wrapper = mount(SeeGridItem, {
        props: { icon: '📱' }
      })
      expect(wrapper.find('.see-grid-item__icon').text()).toBe('📱')
    })

    it('应该渲染 text', () => {
      const wrapper = mount(SeeGridItem, {
        props: { text: '宫格项' }
      })
      expect(wrapper.find('.see-grid-item__text').text()).toBe('宫格项')
    })

    it('应该应用自定义 iconSize', () => {
      const wrapper = mount(SeeGridItem, {
        props: { icon: '📱', iconSize: '60rpx' }
      })
      const icon = wrapper.find('.see-grid-item__icon')
      expect(icon.attributes('style')).toContain('font-size: 60rpx')
    })
  })

  describe('事件', () => {
    it('点击应该触发 onClick 事件', async () => {
      const wrapper = mount(SeeGridItem, {
        props: { index: 2 }
      })
      await wrapper.find('.see-grid-item').trigger('click')
      expect(wrapper.emitted('onClick')).toBeTruthy()
      expect(wrapper.emitted('onClick')![0]).toEqual([2])
    })
  })

  describe('插槽', () => {
    it('应该渲染 default 插槽', () => {
      const wrapper = mount(SeeGridItem, {
        slots: { default: '<text>自定义内容</text>' }
      })
      expect(wrapper.html()).toContain('自定义内容')
    })

    it('应该渲染 icon 插槽', () => {
      const wrapper = mount(SeeGridItem, {
        slots: { icon: '<text>自定义图标</text>' }
      })
      expect(wrapper.html()).toContain('自定义图标')
    })

    it('应该渲染 text 插槽', () => {
      const wrapper = mount(SeeGridItem, {
        slots: { text: '<text>自定义文字</text>' }
      })
      expect(wrapper.html()).toContain('自定义文字')
    })
  })
})

describe('SeeGrid keyboard, a11y and columns edge cases', () => {
  const mountGrid = (gridProps: Record<string, unknown>) =>
    mount(SeeGrid, {
      props: gridProps,
      slots: { default: () => [h(SeeGridItem, { text: 'a', index: 0 }), h(SeeGridItem, { text: 'b', index: 1 })] }
    })
  const widths = (w: ReturnType<typeof mount>) => w.findAll('.see-grid-item').map((i) => /width:\s*([^;]+)/.exec(i.attributes('style') || '')?.[1])
  const fire = async (w: ReturnType<typeof mount>, key: string, repeat = false) => {
    const ev = new KeyboardEvent('keydown', { key, repeat, bubbles: true, cancelable: true })
    w.findAll('.see-grid-item')[1].element.dispatchEvent(ev)
    await nextTick()
    return ev
  }

  it('gives clickable items button semantics and a tabindex', () => {
    const w = mountGrid({ isClickable: true })
    const items = w.findAll('.see-grid-item')
    expect(items.map((i) => i.attributes('role'))).toEqual(['button', 'button'])
    expect(items.map((i) => i.attributes('tabindex'))).toEqual(['0', '0'])
  })

  it('does not make non-clickable items buttons', () => {
    const w = mountGrid({})
    expect(w.find('.see-grid-item').attributes('role')).toBeUndefined()
    expect(w.find('.see-grid-item').attributes('tabindex')).toBeUndefined()
  })

  it('activates a clickable item with Enter or Space, prevents the default action and ignores repeated keydown', async () => {
    const w = mountGrid({ isClickable: true })
    await fire(w, ' ', true)
    expect(w.findAllComponents(SeeGridItem)[1].emitted('onClick')).toBeUndefined()
    const ev = await fire(w, ' ')
    expect(ev.defaultPrevented).toBe(true)
    expect(w.findAllComponents(SeeGridItem)[1].emitted('onClick')?.[0]).toEqual([1])
    await fire(w, 'Enter')
    expect(w.findAllComponents(SeeGridItem)[1].emitted('onClick')).toHaveLength(2)
  })

  it('ignores keyboard activation when the grid is not clickable', async () => {
    const w = mountGrid({})
    await fire(w, 'Enter')
    expect(w.findAllComponents(SeeGridItem)[1].emitted('onClick')).toBeUndefined()
  })

  it('falls back to 4 columns when columns is invalid', () => {
    for (const bad of [0, -2, NaN, Infinity, 'abc']) {
      const w = mountGrid({ columns: bad })
      expect(widths(w)).toEqual(['25%', '25%'])
    }
  })

  it('floors a fractional columns value', () => {
    const w = mountGrid({ columns: 2.5 })
    expect(widths(w)).toEqual(['50%', '50%'])
  })

  it('falls back to 4 columns for a standalone item with invalid columns', () => {
    const w = mount(SeeGridItem, { props: { text: 'a' } })
    expect(/width:\s*([^;]+)/.exec(w.attributes('style') || '')?.[1]).toBe('25%')
  })
})
