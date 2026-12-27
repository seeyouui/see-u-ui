import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { mount } from '@vue/test-utils'
import { nextTick, reactive } from 'vue'
import SeeIndexList from '../../uni_modules/see-u-ui/components/see-index-list/see-index-list.vue'

const mockData = [
  { index: 'A', name: 'Alice' },
  { index: 'A', name: 'Andy' },
  { index: 'B', name: 'Bob' },
  { index: 'C', name: 'Charlie' },
  { index: 'D', name: 'David' }
]

describe('SeeIndexList', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('基础渲染', () => {
    const wrapper = mount(SeeIndexList, {
      props: { data: mockData }
    })
    expect(wrapper.find('.see-index-list').exists()).toBe(true)
  })

  it('渲染数据项', () => {
    const wrapper = mount(SeeIndexList, {
      props: { data: mockData }
    })
    expect(wrapper.text()).toContain('Alice')
    expect(wrapper.text()).toContain('Bob')
  })

  it('按索引分组', () => {
    const wrapper = mount(SeeIndexList, {
      props: { data: mockData }
    })
    // 应该有 A, B, C, D 四个分组标题
    expect(wrapper.findAll('.see-index-list__header').length).toBe(4)
  })

  it('分组标题显示正确', () => {
    const wrapper = mount(SeeIndexList, {
      props: { data: mockData }
    })
    const headers = wrapper.findAll('.see-index-list__header-text')
    expect(headers[0].text()).toBe('A')
    expect(headers[1].text()).toBe('B')
  })

  it('分组内项目数量正确', () => {
    const wrapper = mount(SeeIndexList, {
      props: { data: mockData }
    })
    // A 组有 2 个项目
    const items = wrapper.findAll('.see-index-list__item')
    expect(items.length).toBe(5)
  })

  it('右侧导航条渲染', () => {
    const wrapper = mount(SeeIndexList, {
      props: { data: mockData }
    })
    expect(wrapper.find('.see-index-list__nav').exists()).toBe(true)
    expect(wrapper.findAll('.see-index-list__nav-item').length).toBe(4)
  })

  it('点击项目触发 onSelect', async () => {
    const wrapper = mount(SeeIndexList, {
      props: { data: mockData }
    })
    await wrapper.find('.see-index-list__item').trigger('tap')
    expect(wrapper.emitted('onSelect')).toBeTruthy()
    expect(wrapper.emitted('onSelect')![0]).toEqual([mockData[0]])
  })

  it('搜索框显示', () => {
    const wrapper = mount(SeeIndexList, {
      props: { data: mockData, isShowSearch: true }
    })
    expect(wrapper.find('.see-index-list__search').exists()).toBe(true)
  })

  it('搜索框隐藏', () => {
    const wrapper = mount(SeeIndexList, {
      props: { data: mockData, isShowSearch: false }
    })
    expect(wrapper.find('.see-index-list__search').exists()).toBe(false)
  })

  it('空数据显示', () => {
    const wrapper = mount(SeeIndexList, {
      props: { data: [] }
    })
    expect(wrapper.find('.see-index-list__empty').exists()).toBe(true)
    expect(wrapper.text()).toContain('No Data')
  })

  it('单分组场景', () => {
    const singleGroupData = [
      { index: 'A', name: 'Alice' },
      { index: 'A', name: 'Andy' }
    ]
    const wrapper = mount(SeeIndexList, {
      props: { data: singleGroupData }
    })
    expect(wrapper.findAll('.see-index-list__header').length).toBe(1)
  })

  it('自定义索引列表', () => {
    const wrapper = mount(SeeIndexList, {
      props: { data: mockData, indexList: ['A', 'B', 'C', 'D', 'E'] }
    })
    expect(wrapper.findAll('.see-index-list__nav-item').length).toBe(5)
  })

  it('分组标题吸顶', () => {
    const wrapper = mount(SeeIndexList, {
      props: { data: mockData, isStickyHeader: true }
    })
    expect(wrapper.find('.see-index-list__header--sticky').exists()).toBe(true)
  })

  it('自定义高度', () => {
    const wrapper = mount(SeeIndexList, {
      props: { data: mockData, height: '500px' }
    })
    const style = wrapper.find('.see-index-list').attributes('style') || ''
    expect(style).toContain('500px')
  })

  it('按拼音排序', () => {
    const pinyinData = [
      { index: 'Z', name: '张三' },
      { index: 'A', name: '李四' },
      { index: 'B', name: '王五' }
    ]
    const wrapper = mount(SeeIndexList, {
      props: { data: pinyinData }
    })
    const headers = wrapper.findAll('.see-index-list__header-text')
    // 应该按 A, B, Z 排序
    expect(headers[0].text()).toBe('A')
    expect(headers[1].text()).toBe('B')
    expect(headers[2].text()).toBe('Z')
  })

  it('大量数据渲染', () => {
    const largeData = Array.from({ length: 100 }, (_, i) => ({
      index: String.fromCharCode(65 + (i % 26)),
      name: `Item ${i}`
    }))
    const wrapper = mount(SeeIndexList, {
      props: { data: largeData }
    })
    expect(wrapper.findAll('.see-index-list__item').length).toBe(100)
  })

  it('根节点 region a11y', () => {
    const wrapper = mount(SeeIndexList, {
      props: { data: mockData, ariaLabel: '城市索引' }
    })
    const root = wrapper.find('.see-index-list')
    expect(root.attributes('role')).toBe('region')
    expect(root.attributes('aria-label')).toBe('城市索引')
  })

  it('索引导航 navigation a11y', () => {
    const wrapper = mount(SeeIndexList, {
      props: { data: mockData, ariaNavLabel: '字母导航' }
    })
    const nav = wrapper.find('.see-index-list__nav')
    expect(nav.attributes('role')).toBe('navigation')
    expect(nav.attributes('aria-label')).toBe('字母导航')
  })

  it('导航项 aria-current 随当前索引', async () => {
    const wrapper = mount(SeeIndexList, {
      props: { data: mockData }
    })
    // 初始 currentIndex 为第一组 A
    await wrapper.vm.$nextTick()
    const items = wrapper.findAll('.see-index-list__nav-item')
    const active = items.find((n) => n.classes().includes('see-index-list__nav-item--active'))
    expect(active).toBeTruthy()
    expect(active!.attributes('aria-current')).toBe('true')
    expect(active!.attributes('role')).toBe('button')
  })

  it('列表项 button a11y', () => {
    const wrapper = mount(SeeIndexList, {
      props: { data: mockData }
    })
    const item = wrapper.find('.see-index-list__item')
    expect(item.attributes('role')).toBe('button')
    expect(item.attributes('aria-label')).toBe('Alice')
  })

  it('分组 role=group', () => {
    const wrapper = mount(SeeIndexList, {
      props: { data: mockData }
    })
    const group = wrapper.find('.see-index-list__group')
    expect(group.attributes('role')).toBe('group')
    expect(group.attributes('aria-label')).toBe('A')
  })

  it('stickyOffsetTop 写入吸顶 top', () => {
    const wrapper = mount(SeeIndexList, {
      props: { data: mockData, isStickyHeader: true, stickyOffsetTop: 44 }
    })
    const header = wrapper.find('.see-index-list__header--sticky')
    const style = header.attributes('style') || ''
    expect(style).toContain('44px')
  })

  it('搜索框 aria-label', () => {
    const wrapper = mount(SeeIndexList, {
      props: { data: mockData, isShowSearch: true }
    })
    const input = wrapper.find('.see-index-list__search-input')
    expect(input.attributes('aria-label')).toBeTruthy()
  })

  it('空状态 status live', () => {
    const wrapper = mount(SeeIndexList, {
      props: { data: [] }
    })
    const empty = wrapper.find('.see-index-list__empty')
    expect(empty.attributes('role')).toBe('status')
    expect(empty.attributes('aria-live')).toBe('polite')
  })

  it('isVirtual 默认关闭时仍全量渲染', () => {
    const big = Array.from({ length: 60 }, (_, i) => ({
      index: String.fromCharCode(65 + (i % 3)),
      name: 'N' + i
    }))
    const wrapper = mount(SeeIndexList, {
      props: { data: big, height: 400 }
    })
    expect(wrapper.findAll('.see-index-list__item').length).toBe(60)
    expect(wrapper.find('.see-index-list__virtual-track').exists()).toBe(false)
  })

  it('isVirtual 开启时窗口化节点', () => {
    const big = Array.from({ length: 200 }, (_, i) => ({
      index: String.fromCharCode(65 + (i % 26)),
      name: 'N' + i
    }))
    const wrapper = mount(SeeIndexList, {
      props: { data: big, height: 400, isVirtual: true }
    })
    const items = wrapper.findAll('.see-index-list__item').length
    expect(items).toBeGreaterThan(0)
    expect(items).toBeLessThan(200)
    expect(wrapper.find('.see-index-list__virtual-track').exists()).toBe(true)
  })

  it('按分组定位可视行，更新姓名无需读取屏外姓名，搜索仍覆盖全部数据', async () => {
    const data = reactive(Array.from({ length: 600 }, (_, i) => ({ index: i < 300 ? 'A' : 'B', name: 'N' + i })))
    const distant = vi.fn(() => 'Last')
    // Avoid Vue Test Utils reading the getter in its own Object.values() prop scan.
    Object.defineProperty(data[599], 'name', { get: distant, enumerable: false, configurable: true })
    const wrapper = mount(SeeIndexList, { props: { data, height: 220, isVirtual: true, isShowSearch: true } })
    const track = () => wrapper.get('.see-index-list__virtual-track')
    const sticky = () => wrapper.get('.see-index-list__header--virtual-float').text()
    const scroll = (scrollTop: number) => {
      wrapper.get('.see-index-list__scroll').element.dispatchEvent(new CustomEvent('scroll', { detail: { scrollTop } }))
      return nextTick()
    }
    expect(distant).not.toHaveBeenCalled()
    const original = wrapper.get('[aria-label="N1"]').element
    data[1].name = 'Updated'
    await nextTick()
    expect(track().text()).toContain('Updated')
    expect(wrapper.get('[aria-label="Updated"]').element).toBe(original)
    expect(distant).not.toHaveBeenCalled()
    const boundary = 28 + 300 * 44
    await scroll(boundary - 0.25)
    expect(sticky()).toBe('A')
    await scroll(boundary)
    expect(sticky()).toBe('B')
    expect(track().attributes('style')).toContain('padding-top: ' + (boundary - 6 * 44) + 'px')
    const button = wrapper.get('[aria-label="N300"]')
    await button.trigger('tap')
    expect(wrapper.emitted('onSelect')?.[0]?.[0]).toBe(data[300])
    expect(distant).not.toHaveBeenCalled()
    await wrapper.get('input').setValue('last')
    expect(track().text()).toBe('BLast')
    expect(track().attributes('style')).toContain('min-height: 72px')
    await wrapper.get('[aria-label="Last"]').trigger('tap')
    expect(wrapper.emitted('onSelect')?.[1]?.[0]).toBe(data[599])
    wrapper.unmount()
  })

  it('自定义索引字段可包含对象原型同名的分组', () => {
    const data = ['constructor', '__proto__', 'toString'].map((group) => ({ group, index: '', name: 'Name ' + group }))
    const wrapper = mount(SeeIndexList, { props: { data, indexKey: 'group', isVirtual: true } })
    expect(wrapper.findAll('.see-index-list__item')).toHaveLength(3)
    wrapper.unmount()
  })

  it('isVirtual 吸顶浮动标题存在', () => {
    const big = Array.from({ length: 80 }, (_, i) => ({
      index: String.fromCharCode(65 + (i % 4)),
      name: 'N' + i
    }))
    const wrapper = mount(SeeIndexList, {
      props: { data: big, height: 400, isVirtual: true, isStickyHeader: true }
    })
    expect(wrapper.find('.see-index-list__header--virtual-float').exists()).toBe(true)
  })

  describe('导航定时器与卸载', () => {
    beforeEach(() => {
      vi.useFakeTimers()
    })
    afterEach(() => {
      vi.useRealTimers()
    })

    it('touchmove 后卸载清理 throttle 定时器', async () => {
      const wrapper = mount(SeeIndexList, { props: { data: mockData } })
      await nextTick()
      const nav = wrapper.find('.see-index-list__nav')
      expect(nav.exists()).toBe(true)
      await nav.trigger('touchmove', { touches: [{ clientY: 50 }] })
      wrapper.unmount()
      expect(() => {
        vi.advanceTimersByTime(1000)
      }).not.toThrow()
    })

    it('touchend 后卸载清理 bubble 定时器', async () => {
      const wrapper = mount(SeeIndexList, { props: { data: mockData } })
      await nextTick()
      await wrapper.find('.see-index-list__nav').trigger('touchend')
      wrapper.unmount()
      expect(() => {
        vi.advanceTimersByTime(1000)
      }).not.toThrow()
    })
  })
})
