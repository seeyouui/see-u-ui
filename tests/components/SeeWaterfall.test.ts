import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import { nextTick } from 'vue'
import SeeWaterfall from '../../uni_modules/see-u-ui/components/see-waterfall/see-waterfall.vue'

describe('SeeWaterfall 组件测试', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  const mockList = [
    { id: 1, title: 'Item 1', image: '/img/1.jpg' },
    { id: 2, title: 'Item 2', image: '/img/2.jpg' },
    { id: 3, title: 'Item 3', image: '/img/3.jpg' },
    { id: 4, title: 'Item 4', image: '/img/4.jpg' }
  ]

  describe('基本渲染', () => {
    it('应该能够正常渲染', () => {
      const wrapper = mount(SeeWaterfall, {
        props: { list: mockList }
      })
      expect(wrapper.exists()).toBe(true)
      expect(wrapper.find('.see-waterfall').exists()).toBe(true)
    })

    it('空列表时应该渲染空容器', () => {
      const wrapper = mount(SeeWaterfall)
      expect(wrapper.find('.see-waterfall__columns').exists()).toBe(true)
      expect(wrapper.findAll('.see-waterfall__item')).toHaveLength(0)
    })
  })

  describe('默认 2 列', () => {
    it('默认应该渲染 2 列', () => {
      const wrapper = mount(SeeWaterfall, {
        props: { list: mockList }
      })
      const columns = wrapper.findAll('.see-waterfall__column')
      expect(columns).toHaveLength(2)
    })

    it('默认列间距应该是 16rpx', () => {
      const wrapper = mount(SeeWaterfall, {
        props: { list: mockList }
      })
      const style = wrapper.find('.see-waterfall__columns').attributes('style')
      expect(style).toContain('gap: 16rpx')
    })
  })

  describe('columns=3 渲染 3 列', () => {
    it('columns=3 时应该渲染 3 列', () => {
      const wrapper = mount(SeeWaterfall, {
        props: { list: mockList, columns: 3 }
      })
      const columns = wrapper.findAll('.see-waterfall__column')
      expect(columns).toHaveLength(3)
    })
  })

  describe('列表数据分配', () => {
    it('2 列时应按索引轮询分配数据', () => {
      const wrapper = mount(SeeWaterfall, {
        props: { list: mockList, columns: 2 }
      })
      const columns = wrapper.findAll('.see-waterfall__column')
      expect(columns[0].findAll('.see-waterfall__item')).toHaveLength(2)
      expect(columns[1].findAll('.see-waterfall__item')).toHaveLength(2)
    })

    it('3 列时应按索引轮询分配数据', () => {
      const list = [
        { id: 1, title: 'A' },
        { id: 2, title: 'B' },
        { id: 3, title: 'C' },
        { id: 4, title: 'D' },
        { id: 5, title: 'E' }
      ]
      const wrapper = mount(SeeWaterfall, {
        props: { list, columns: 3 }
      })
      const columns = wrapper.findAll('.see-waterfall__column')
      expect(columns[0].findAll('.see-waterfall__item')).toHaveLength(2)
      expect(columns[1].findAll('.see-waterfall__item')).toHaveLength(2)
      expect(columns[2].findAll('.see-waterfall__item')).toHaveLength(1)
    })

    it('应正确渲染项的标题', () => {
      const wrapper = mount(SeeWaterfall, {
        props: { list: mockList, columns: 2 }
      })
      const titles = wrapper.findAll('.see-waterfall__title')
      expect(titles[0].text()).toBe('Item 1')
    })

    it('应正确渲染项的图片', () => {
      const wrapper = mount(SeeWaterfall, {
        props: { list: mockList, columns: 2 }
      })
      const images = wrapper.findAll('.see-waterfall__image')
      expect(images[0].attributes('src')).toBe('/img/1.jpg')
    })
  })

  describe('自定义 item 插槽', () => {
    it('应该渲染自定义 item 插槽', () => {
      const wrapper = mount(SeeWaterfall, {
        props: { list: mockList },
        slots: {
          item: '<text class="custom-slot">自定义内容</text>'
        }
      })
      expect(wrapper.find('.custom-slot').exists()).toBe(true)
      expect(wrapper.find('.custom-slot').text()).toBe('自定义内容')
    })
  })

  describe('加载更多', () => {
    it('hasMore=false 时不显示 footer', () => {
      const wrapper = mount(SeeWaterfall, {
        props: { list: mockList, hasMore: false }
      })
      expect(wrapper.find('.see-waterfall__footer').exists()).toBe(false)
    })

    it('hasMore=true 时显示 footer', () => {
      const wrapper = mount(SeeWaterfall, {
        props: { list: mockList, hasMore: true }
      })
      expect(wrapper.find('.see-waterfall__footer').exists()).toBe(true)
    })

    it('应该支持自定义 footer 插槽', () => {
      const wrapper = mount(SeeWaterfall, {
        props: { list: mockList, hasMore: true },
        slots: {
          footer: '<text class="custom-footer">加载中...</text>'
        }
      })
      expect(wrapper.find('.custom-footer').exists()).toBe(true)
      expect(wrapper.find('.custom-footer').text()).toBe('加载中...')
    })
  })

  describe('onClick 事件', () => {
    it('点击项应该触发 onClick 事件', async () => {
      const wrapper = mount(SeeWaterfall, {
        props: { list: mockList }
      })
      const firstItem = wrapper.find('.see-waterfall__item')
      await firstItem.trigger('click')
      expect(wrapper.emitted('onClick')).toBeTruthy()
      expect(wrapper.emitted('onClick')![0][0]).toEqual(mockList[0])
    })

    it('onClick 回调应包含正确的 item 和全局 index', async () => {
      const wrapper = mount(SeeWaterfall, {
        props: { list: mockList, columns: 2 }
      })
      const columns = wrapper.findAll('.see-waterfall__column')
      const secondColFirstItem = columns[1].find('.see-waterfall__item')
      await secondColFirstItem.trigger('click')
      expect(wrapper.emitted('onClick')).toBeTruthy()
      expect(wrapper.emitted('onClick')![0][0]).toEqual(mockList[1])
      expect(wrapper.emitted('onClick')![0][1]).toBe(1)
    })
  })

  describe('shortest 分列', () => {
    it('distribute=shortest 应按高度放入最短列', () => {
      const list = [
        { id: 1, title: 'A', height: 300 },
        { id: 2, title: 'B', height: 100 },
        { id: 3, title: 'C', height: 100 },
        { id: 4, title: 'D', height: 100 }
      ]
      const wrapper = mount(SeeWaterfall, {
        props: { list, columns: 2, distribute: 'shortest' }
      })
      const columns = wrapper.findAll('.see-waterfall__column')
      expect(columns[0].findAll('.see-waterfall__item')).toHaveLength(1)
      expect(columns[1].findAll('.see-waterfall__item')).toHaveLength(3)
      expect(columns[0].find('.see-waterfall__title').text()).toBe('A')
    })

    it('应暴露 resetLoading', () => {
      const wrapper = mount(SeeWaterfall, {
        props: { list: mockList, hasMore: true }
      })
      expect(typeof (wrapper.vm as any).resetLoading).toBe('function')
    })
  })

  describe('Props', () => {
    it('应该支持自定义 gap', () => {
      const wrapper = mount(SeeWaterfall, {
        props: { list: mockList, gap: '20rpx' }
      })
      const style = wrapper.find('.see-waterfall__columns').attributes('style')
      expect(style).toContain('gap: 20rpx')
    })
  })
})

describe('SeeWaterfall observer lifecycle', () => {
  type Cb = (res: { intersectionRatio: number } | undefined) => void
  interface FakeObserver {
    relativeToViewport: ReturnType<typeof vi.fn>
    observe: ReturnType<typeof vi.fn>
    disconnect: ReturnType<typeof vi.fn>
    cb: Cb | null
  }
  let created: FakeObserver[] = []
  let createSpy: ReturnType<typeof vi.fn>

  const installManualObserver = () => {
    created = []
    createSpy = vi.fn(() => {
      const o: FakeObserver = {
        relativeToViewport: vi.fn(() => o),
        observe: vi.fn((_sel: string, cb: Cb) => {
          o.cb = cb
        }),
        disconnect: vi.fn(),
        cb: null
      }
      created.push(o)
      return o
    })
    vi.stubGlobal('uni', { ...(globalThis as any).uni, createIntersectionObserver: createSpy })
  }

  const settle = async () => {
    await flushPromises()
    await nextTick()
    await nextTick()
  }

  const liveCount = () => created.filter((o) => o.disconnect.mock.calls.length === 0).length

  beforeEach(() => {
    installManualObserver()
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('observes the footer and emits onLoadMore once while it stays visible', async () => {
    const w = mount(SeeWaterfall, { props: { hasMore: true, list: [{ id: 1 }] } })
    await settle()
    expect(created).toHaveLength(1)
    expect(created[0].relativeToViewport).toHaveBeenCalledWith({ bottom: 100 })
    expect(created[0].observe.mock.calls[0][0]).toBe('.see-waterfall__footer')
    created[0].cb?.({ intersectionRatio: 1 })
    created[0].cb?.({ intersectionRatio: 1 })
    expect(w.emitted('onLoadMore')?.length).toBe(1)
    w.unmount()
  })

  it('does not create an observer when unmounted before the pending setup runs', async () => {
    const w = mount(SeeWaterfall, { props: { hasMore: true } })
    w.unmount()
    await settle()
    expect(created).toHaveLength(0)
  })

  it('does not create an observer when hasMore turns false before the pending setup runs', async () => {
    const w = mount(SeeWaterfall, { props: { hasMore: false } })
    await settle()
    await w.setProps({ hasMore: true })
    await w.setProps({ hasMore: false })
    await settle()
    expect(liveCount()).toBe(0)
    w.unmount()
  })

  it('keeps only one live observer when rebuilt twice before render', async () => {
    const w = mount(SeeWaterfall, { props: { hasMore: true, list: [{ id: 1 }] } })
    await settle()
    const vm = w.vm as unknown as { resetLoading: () => void }
    vm.resetLoading()
    vm.resetLoading()
    await settle()
    expect(liveCount()).toBe(1)
    w.unmount()
    expect(liveCount()).toBe(0)
  })

  it('ignores callbacks from a replaced observer', async () => {
    const w = mount(SeeWaterfall, { props: { hasMore: true, list: [{ id: 1 }] } })
    await settle()
    const first = created[0]
    await w.setProps({ list: [{ id: 1 }, { id: 2 }] })
    await settle()
    expect(created).toHaveLength(2)
    first.cb?.({ intersectionRatio: 1 })
    expect(w.emitted('onLoadMore')).toBeUndefined()
    created[1].cb?.({ intersectionRatio: 1 })
    expect(w.emitted('onLoadMore')?.length).toBe(1)
    w.unmount()
  })

  it('ignores callbacks after unmount and tolerates an empty callback payload', async () => {
    const w = mount(SeeWaterfall, { props: { hasMore: true } })
    await settle()
    const o = created[0]
    expect(() => o.cb?.(undefined)).not.toThrow()
    expect(w.emitted('onLoadMore')).toBeUndefined()
    w.unmount()
    o.cb?.({ intersectionRatio: 1 })
    expect(w.emitted('onLoadMore')).toBeUndefined()
    expect(o.disconnect).toHaveBeenCalled()
  })

  it('does not throw when the intersection observer cannot be created', async () => {
    createSpy.mockImplementation(() => {
      throw new Error('unsupported')
    })
    const errors: unknown[] = []
    const w = mount(SeeWaterfall, {
      props: { hasMore: true },
      global: { config: { errorHandler: (e) => errors.push(e) } }
    })
    await settle()
    expect(errors).toHaveLength(0)
    expect(w.find('.see-waterfall__footer').exists()).toBe(true)
    w.unmount()
  })
})

describe('SeeWaterfall columns and list edge cases', () => {
  const list = [{ id: 1 }, { id: 2 }, { id: 3 }, { id: 4 }, { id: 5 }]
  const counts = (w: ReturnType<typeof mount>) => w.findAll('.see-waterfall__column').map((c) => c.findAll('.see-waterfall__item').length)

  it('floors a fractional column count instead of throwing', () => {
    const w = mount(SeeWaterfall, { props: { list, columns: 2.5 } })
    expect(counts(w)).toEqual([3, 2])
  })

  it('falls back to 2 columns for non-finite column counts', () => {
    expect(counts(mount(SeeWaterfall, { props: { list, columns: Infinity } }))).toEqual([3, 2])
    expect(counts(mount(SeeWaterfall, { props: { list, columns: NaN } }))).toEqual([3, 2])
  })

  it('uses a single column when columns is below 1', () => {
    expect(counts(mount(SeeWaterfall, { props: { list, columns: 0 } }))).toEqual([5])
    expect(counts(mount(SeeWaterfall, { props: { list, columns: -2, distribute: 'shortest' } }))).toEqual([5])
  })

  it('renders an empty container when list is not an array', async () => {
    const w = mount(SeeWaterfall, { props: { list: null as any, hasMore: true } })
    expect(w.findAll('.see-waterfall__item')).toHaveLength(0)
    await w.setProps({ list: undefined as any })
    expect(w.findAll('.see-waterfall__column')).toHaveLength(2)
  })
})
