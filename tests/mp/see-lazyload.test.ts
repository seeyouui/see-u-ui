/**
 * SeeLazyload 微信小程序（MP-WEIXIN）专项测试
 * 验证小程序端 uni.createIntersectionObserver 的创建作用域、预加载边距、卸载清理、过期回调与创建失败回退
 */
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { nextTick } from 'vue'
import { mount, flushPromises } from '@vue/test-utils'
import SeeLazyload from '../../uni_modules/see-u-ui/components/see-lazyload/see-lazyload.vue'

type Cb = (res: { intersectionRatio: number }) => void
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

describe('SeeLazyload (MP-WEIXIN)', () => {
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

  it('以组件实例为作用域创建 observer，并按 offset 设置视口边距', async () => {
    const w = mount(SeeLazyload, { props: { offset: '40' }, slots: { default: '<view>x</view>' } })
    await settle()
    expect(createSpy).toHaveBeenCalledTimes(1)
    expect(createSpy.mock.calls[0][0]).toBeTruthy()
    expect(created[0].relativeToViewport).toHaveBeenCalledWith({ top: 40, bottom: 40, left: 40, right: 40 })
    expect(String(created[0].observe.mock.calls[0][0])).toMatch(/^#see-lazy-/)
    expect(w.find('.see-lazyload__placeholder').exists()).toBe(true)
    created[0].cb?.({ intersectionRatio: 0.2 })
    await nextTick()
    expect(w.find('.see-lazyload__content').exists()).toBe(true)
    expect(created[0].disconnect).toHaveBeenCalled()
    w.unmount()
  })

  it('渲染前卸载不会再创建 observer', async () => {
    const w = mount(SeeLazyload, { slots: { default: '<view>x</view>' } })
    w.unmount()
    await settle()
    expect(createSpy).not.toHaveBeenCalled()
  })

  it('连续重建只保留一个 observer', async () => {
    const w = mount(SeeLazyload, { slots: { default: '<view>x</view>' } })
    ;(w.vm as unknown as { check: () => void }).check()
    await settle()
    expect(created).toHaveLength(1)
    w.unmount()
  })

  it('unload 模式下离开视口卸载内容，被替换 observer 的回调被忽略', async () => {
    const w = mount(SeeLazyload, { props: { unload: true }, slots: { default: '<view>x</view>' } })
    await settle()
    const first = created[0]
    first.cb?.({ intersectionRatio: 1 })
    await nextTick()
    expect(w.find('.see-lazyload__content').exists()).toBe(true)
    await w.setProps({ offset: 10 })
    await settle()
    expect(created).toHaveLength(2)
    first.cb?.({ intersectionRatio: 0 })
    await nextTick()
    expect(w.find('.see-lazyload__content').exists()).toBe(true)
    created[1].cb?.({ intersectionRatio: 0 })
    await nextTick()
    expect(w.find('.see-lazyload__placeholder').exists()).toBe(true)
    expect(w.emitted('onUnload')?.length).toBe(1)
    w.unmount()
    expect(created[1].disconnect).toHaveBeenCalled()
  })

  it('disabled 时立即渲染且不创建 observer', async () => {
    const w = mount(SeeLazyload, { props: { disabled: true }, slots: { default: '<view>x</view>' } })
    await settle()
    expect(createSpy).not.toHaveBeenCalled()
    expect(w.find('.see-lazyload__content').exists()).toBe(true)
    w.unmount()
  })

  it('observer 创建失败时回退为直接渲染内容', async () => {
    createSpy.mockImplementation(() => {
      throw new Error('unsupported')
    })
    const w = mount(SeeLazyload, { slots: { default: '<view>x</view>' } })
    await settle()
    expect(w.find('.see-lazyload__content').exists()).toBe(true)
    w.unmount()
  })
})
