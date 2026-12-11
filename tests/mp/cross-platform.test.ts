/**
 * 微信小程序平台（MP-WEIXIN）用例：验证条件编译后的非 H5 分支
 * 运行：pnpm test:mp
 *
 * 模拟小程序逻辑层：没有 requestAnimationFrame；页面滚动只能通过
 * @dcloudio/uni-app 的 onPageScroll 页面生命周期获得（setup.ts 中的 mock 会登记回调）。
 */
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { defineComponent, h, nextTick } from 'vue'
import { mount } from '@vue/test-utils'
import { onPageScroll } from '@dcloudio/uni-app'
import SeeSticky from '../../uni_modules/see-u-ui/components/see-sticky/see-sticky.vue'
import SeeBackTop from '../../uni_modules/see-u-ui/components/see-backtop/see-backtop.vue'
import SeeNoNetwork from '../../uni_modules/see-u-ui/components/see-no-network/see-no-network.vue'
import SeeLoadingPage from '../../uni_modules/see-u-ui/components/see-loading-page/see-loading-page.vue'
import SeeSkeletonGlobal from '../../uni_modules/see-u-ui/components/see-skeleton-global/see-skeleton-global.vue'
import SeeSignature from '../../uni_modules/see-u-ui/components/see-signature/see-signature.vue'
import SeeShareSheet from '../../uni_modules/see-u-ui/components/see-share-sheet/see-share-sheet.vue'
import type { SeeSignatureExpose } from '../../uni_modules/see-u-ui/components/see-signature/type'
import { useScrollSpy, type UseScrollSpyReturn } from '../../uni_modules/see-u-ui/utils/hooks/useScrollSpy'
import { useSkeletonGlobal } from '../../uni_modules/see-u-ui/utils/hooks/useSkeletonGlobal'

const triggerPageScroll = (scrollTop: number) => (globalThis as any).__triggerPageScroll(scrollTop)

describe('MP-WEIXIN 跨端分支', () => {
  // 注意：不能用 vi.stubGlobal / unstubAllGlobals，setup.ts 中的 uni mock 也是 stubGlobal 注入的
  const g = globalThis as any
  const nativeRaf = g.requestAnimationFrame
  const nativeCaf = g.cancelAnimationFrame

  beforeEach(() => {
    vi.useFakeTimers()
    g.requestAnimationFrame = undefined
    g.cancelAnimationFrame = undefined
    ;(globalThis as any).__pageScrollHandlers.clear()
    vi.mocked(onPageScroll).mockClear()
  })

  afterEach(() => {
    g.requestAnimationFrame = nativeRaf
    g.cancelAnimationFrame = nativeCaf
    vi.useRealTimers()
  })

  it('条件编译生效：当前平台为 MP-WEIXIN', () => {
    expect((globalThis as any).__UNI_PLATFORM__).toBe('MP-WEIXIN')
  })

  describe('SeeSticky', () => {
    it('通过 onPageScroll 页面生命周期监听，不注册 window 滚动事件', () => {
      const addSpy = vi.spyOn(window, 'addEventListener')
      mount(SeeSticky)
      expect(onPageScroll).toHaveBeenCalledTimes(1)
      expect(addSpy.mock.calls.some(([type]) => type === 'scroll')).toBe(false)
      addSpy.mockRestore()
    })

    it('没有 requestAnimationFrame 时页面滚动不报错，并能进入吸顶状态', async () => {
      const wrapper = mount(SeeSticky, { props: { offsetTop: 0 } })
      expect(() => triggerPageScroll(200)).not.toThrow()
      vi.advanceTimersByTime(20)
      await nextTick()
      expect(wrapper.emitted('onScroll')?.[0]?.[0]).toMatchObject({ isFixed: true, scrollTop: 200 })
      expect(wrapper.find('.see-sticky--fixed').exists()).toBe(true)
    })

    it('卸载后不再响应页面滚动', () => {
      const wrapper = mount(SeeSticky)
      wrapper.unmount()
      triggerPageScroll(200)
      vi.advanceTimersByTime(20)
      expect(wrapper.emitted('onScroll')).toBeUndefined()
    })
  })

  describe('SeeBackTop', () => {
    it('页面滚动超过阈值后显示', async () => {
      const wrapper = mount(SeeBackTop, { props: { visibilityHeight: 200 } })
      triggerPageScroll(300)
      await nextTick()
      expect(wrapper.find('.see-backtop').attributes('style') || '').not.toContain('display: none')
    })
  })

  describe('useScrollSpy', () => {
    it('无 rAF 时回退到定时器节流，正确更新 scrollTop 与方向', () => {
      let spy!: UseScrollSpyReturn
      mount(
        defineComponent({
          setup() {
            spy = useScrollSpy()
            return () => h('div')
          }
        })
      )
      triggerPageScroll(120)
      expect(spy.scrollTop.value).toBe(0)
      vi.advanceTimersByTime(20)
      expect(spy.scrollTop.value).toBe(120)
      expect(spy.scrollDirection.value).toBe('down')
    })
  })

  describe('SeeNoNetwork', () => {
    it('通过 uni.getNetworkType / onNetworkStatusChange 监听，不注册 window online/offline', async () => {
      const uniApi = (globalThis as any).uni
      const getNetworkType = vi.fn((opts: any) => opts.success?.({ networkType: 'wifi' }))
      const onNetworkStatusChange = vi.fn()
      const offNetworkStatusChange = vi.fn()
      ;(globalThis as any).uni = {
        ...uniApi,
        getNetworkType,
        onNetworkStatusChange,
        offNetworkStatusChange
      }
      const addSpy = vi.spyOn(window, 'addEventListener')
      const wrapper = mount(SeeNoNetwork, { props: { autoCheck: true } })
      await nextTick()
      expect(getNetworkType).toHaveBeenCalled()
      expect(onNetworkStatusChange).toHaveBeenCalled()
      expect(addSpy.mock.calls.some(([type]) => type === 'online' || type === 'offline')).toBe(false)
      wrapper.unmount()
      addSpy.mockRestore()
      ;(globalThis as any).uni = uniApi
    })

    it('重试按钮 tap 触发 onRetry', async () => {
      const wrapper = mount(SeeNoNetwork, { props: { show: true, autoCheck: false } })
      await wrapper.find('.see-no-network__retry').trigger('tap')
      expect(wrapper.emitted('onRetry')).toBeTruthy()
      expect(wrapper.emitted('onRetry')!.length).toBe(1)
    })
  })

  describe('SeeLoadingPage', () => {
    it('isShowMessage=false 时不渲染提示文字', () => {
      const wrapper = mount(SeeLoadingPage, {
        props: { loading: true, isShowMessage: false, message: '加载中' }
      })
      expect(wrapper.find('.see-loading-page__message').exists()).toBe(false)
    })
  })

  describe('SeeSkeletonGlobal', () => {
    it('rows 控制默认卡片数量', async () => {
      const { show, forceHide } = useSkeletonGlobal()
      const wrapper = mount(SeeSkeletonGlobal, { props: { rows: 2 } })
      show()
      await nextTick()
      expect(wrapper.findAll('.see-skeleton-global__card')).toHaveLength(2)
      forceHide()
      wrapper.unmount()
    })
  })

  describe('SeeSignature', () => {
    it('无 H5 canvas 时 toDataURL 回退 toTempFilePath（uni.canvasToTempFilePath）', async () => {
      const uniApi = (globalThis as any).uni
      const canvasToTempFilePath = vi.fn((opts: any) => opts.success?.({ tempFilePath: 'wxfile://tmp/sign.png' }))
      ;(globalThis as any).uni = { ...uniApi, canvasToTempFilePath }
      const wrapper = mount(SeeSignature)
      const exposed = wrapper.vm as unknown as SeeSignatureExpose
      const path = await exposed.toDataURL()
      expect(canvasToTempFilePath).toHaveBeenCalled()
      expect(path).toBe('wxfile://tmp/sign.png')
      const direct = await exposed.toTempFilePath()
      expect(direct).toBe('wxfile://tmp/sign.png')
      wrapper.unmount()
      ;(globalThis as any).uni = uniApi
    })
  })

  describe('SeeShareSheet', () => {
    it('MP 无 Web Share 时 isNativeShare 走 uni.share（有 provider）', async () => {
      const uniApi = (globalThis as any).uni
      const share = vi.fn((opts: any) => opts.success?.())
      ;(globalThis as any).uni = { ...uniApi, share }
      // ensure navigator.share absent
      const nav = globalThis.navigator as any
      const hadShare = typeof nav?.share === 'function'
      const prevShare = nav?.share
      if (nav) delete nav.share
      const wrapper = mount(SeeShareSheet, {
        props: {
          show: true,
          options: [{ name: '微信', isNativeShare: true, share: { provider: 'weixin', url: 'https://seeuui.cn' } }]
        }
      })
      await wrapper.find('.see-share-sheet__option').trigger('tap')
      await nextTick()
      expect(share).toHaveBeenCalled()
      expect(wrapper.emitted('onShareSuccess')).toBeTruthy()
      wrapper.unmount()
      if (hadShare && nav) nav.share = prevShare
      ;(globalThis as any).uni = uniApi
    })
  })
})
