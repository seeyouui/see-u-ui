/**
 * SeeWaterfall 微信小程序（MP-WEIXIN）专项测试
 * 验证小程序端 footer IntersectionObserver 的创建、卸载清理、重复重建、过期回调、创建失败，以及列数 / 数据边界
 */
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { nextTick } from 'vue'
import { mount, flushPromises } from '@vue/test-utils'
import SeeWaterfall from '../../uni_modules/see-u-ui/components/see-waterfall/see-waterfall.vue'

type Cb = (res: { intersectionRatio: number } | undefined) => void
interface FakeObserver {
  relativeToViewport: ReturnType<typeof vi.fn>
  observe: ReturnType<typeof vi.fn>
  disconnect: ReturnType<typeof vi.fn>
  cb: Cb | null
}

let created: FakeObserver[] = []
let createSpy: ReturnType<typeof vi.fn>

const settle = async () => {
  await flushPromises()
  await nextTick()
  await nextTick()
}

const liveCount = () => created.filter((o) => o.disconnect.mock.calls.length === 0).length
const list = [{ id: 1 }, { id: 2 }, { id: 3 }, { id: 4 }, { id: 5 }]
const counts = (w: ReturnType<typeof mount>) => w.findAll('.see-waterfall__column').map((c) => c.findAll('.see-waterfall__item').length)

describe('SeeWaterfall (MP-WEIXIN)', () => {
  beforeEach(() => {
    created = []
    createSpy = vi.fn((_ctx: unknown, _opts: unknown) => {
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
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('以组件实例为作用域观察 footer，进入视口时触发一次 onLoadMore', async () => {
    const w = mount(SeeWaterfall, { props: { hasMore: true, list } })
    await settle()
    expect(createSpy).toHaveBeenCalledTimes(1)
    expect(createSpy.mock.calls[0][0]).toBeTruthy()
    expect(created[0].relativeToViewport).toHaveBeenCalledWith({ bottom: 100 })
    expect(created[0].observe.mock.calls[0][0]).toBe('.see-waterfall__footer')
    created[0].cb?.({ intersectionRatio: 0.5 })
    created[0].cb?.({ intersectionRatio: 0.5 })
    expect(w.emitted('onLoadMore')?.length).toBe(1)
    w.unmount()
    expect(created[0].disconnect).toHaveBeenCalled()
  })

  it('hasMore 为 false 时不创建 observer', async () => {
    const w = mount(SeeWaterfall, { props: { hasMore: false, list } })
    await settle()
    expect(createSpy).not.toHaveBeenCalled()
    w.unmount()
  })

  it('渲染前卸载不会再创建 observer', async () => {
    const w = mount(SeeWaterfall, { props: { hasMore: true } })
    w.unmount()
    await settle()
    expect(createSpy).not.toHaveBeenCalled()
  })

  it('同一渲染周期内重复重建只保留一个 observer，卸载后全部断开', async () => {
    const w = mount(SeeWaterfall, { props: { hasMore: true, list } })
    await settle()
    const vm = w.vm as unknown as { resetLoading: () => void }
    vm.resetLoading()
    vm.resetLoading()
    await settle()
    expect(liveCount()).toBe(1)
    w.unmount()
    expect(liveCount()).toBe(0)
  })

  it('数据追加后重建 observer，被替换 observer 的回调被忽略', async () => {
    const w = mount(SeeWaterfall, { props: { hasMore: true, list: [{ id: 1 }] } })
    await settle()
    const first = created[0]
    await w.setProps({ list })
    await settle()
    expect(created).toHaveLength(2)
    expect(first.disconnect).toHaveBeenCalled()
    first.cb?.({ intersectionRatio: 1 })
    expect(w.emitted('onLoadMore')).toBeUndefined()
    created[1].cb?.({ intersectionRatio: 1 })
    expect(w.emitted('onLoadMore')?.length).toBe(1)
    w.unmount()
  })

  it('卸载后的回调与空回调参数不会触发 onLoadMore 或抛错', async () => {
    const w = mount(SeeWaterfall, { props: { hasMore: true } })
    await settle()
    const o = created[0]
    expect(() => o.cb?.(undefined)).not.toThrow()
    w.unmount()
    o.cb?.({ intersectionRatio: 1 })
    expect(w.emitted('onLoadMore')).toBeUndefined()
  })

  it('observer 创建失败时不抛出异常', async () => {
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

  it('小数列数向下取整，非法列数回退为 2 列', () => {
    expect(counts(mount(SeeWaterfall, { props: { list, columns: 2.5 } }))).toEqual([3, 2])
    expect(counts(mount(SeeWaterfall, { props: { list, columns: Infinity } }))).toEqual([3, 2])
  })

  it('list 非数组时渲染空容器', () => {
    const w = mount(SeeWaterfall, { props: { list: null as any } })
    expect(w.findAll('.see-waterfall__item')).toHaveLength(0)
    expect(w.findAll('.see-waterfall__column')).toHaveLength(2)
  })

  it('点击项回传全局下标', async () => {
    const w = mount(SeeWaterfall, { props: { list, columns: 2 } })
    await w.findAll('.see-waterfall__column')[1].find('.see-waterfall__item').trigger('click')
    expect(w.emitted('onClick')?.[0]).toEqual([list[1], 1])
  })
})
