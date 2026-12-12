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
import SeePullRefresh from '../../uni_modules/see-u-ui/components/see-pull-refresh/see-pull-refresh.vue'
import SeeFab from '../../uni_modules/see-u-ui/components/see-fab/see-fab.vue'
import SeeScratchCard from '../../uni_modules/see-u-ui/components/see-scratch-card/see-scratch-card.vue'
import SeeFloatingPanel from '../../uni_modules/see-u-ui/components/see-floating-panel/see-floating-panel.vue'
import SeeTour from '../../uni_modules/see-u-ui/components/see-tour/see-tour.vue'
import SeeLazyload from '../../uni_modules/see-u-ui/components/see-lazyload/see-lazyload.vue'
import SeeFilter from '../../uni_modules/see-u-ui/components/see-filter/see-filter.vue'
import SeeDrag from '../../uni_modules/see-u-ui/components/see-drag/see-drag.vue'
import SeeFixedNav from '../../uni_modules/see-u-ui/components/see-fixed-nav/see-fixed-nav.vue'
import SeeStatistic from '../../uni_modules/see-u-ui/components/see-statistic/see-statistic.vue'
import SeeBreadcrumb from '../../uni_modules/see-u-ui/components/see-breadcrumb/see-breadcrumb.vue'
import SeeAnchor from '../../uni_modules/see-u-ui/components/see-anchor/see-anchor.vue'
import SeeEmpty from '../../uni_modules/see-u-ui/components/see-empty/see-empty.vue'
import SeeTabs from '../../uni_modules/see-u-ui/components/see-tabs/see-tabs.vue'
import SeeTabPane from '../../uni_modules/see-u-ui/components/see-tab-pane/see-tab-pane.vue'
import SeeNavbar from '../../uni_modules/see-u-ui/components/see-navbar/see-navbar.vue'
import SeeCellGroup from '../../uni_modules/see-u-ui/components/see-cell-group/see-cell-group.vue'
import SeePopconfirm from '../../uni_modules/see-u-ui/components/see-popconfirm/see-popconfirm.vue'
import SeeBarcode from '../../uni_modules/see-u-ui/components/see-barcode/see-barcode.vue'
import SeeDrawer from '../../uni_modules/see-u-ui/components/see-drawer/see-drawer.vue'
import SeeDescriptions from '../../uni_modules/see-u-ui/components/see-descriptions/see-descriptions.vue'
import SeeAffix from '../../uni_modules/see-u-ui/components/see-affix/see-affix.vue'
import SeeCheckList from '../../uni_modules/see-u-ui/components/see-check-list/see-check-list.vue'
import SeeFooter from '../../uni_modules/see-u-ui/components/see-footer/see-footer.vue'
import SeeTimeSelect from '../../uni_modules/see-u-ui/components/see-time-select/see-time-select.vue'
import SeeCell from '../../uni_modules/see-u-ui/components/see-cell/see-cell.vue'
import type { SeeTourExpose } from '../../uni_modules/see-u-ui/components/see-tour/type'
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

  describe('SeePullRefresh', () => {
    const touch = async (wrapper: ReturnType<typeof mount>, type: 'touchstart' | 'touchmove' | 'touchend', clientY: number) => {
      if (type === 'touchend') {
        return wrapper.trigger(type, {
          touches: [],
          changedTouches: [{ clientX: 0, clientY }]
        })
      }
      return wrapper.trigger(type, {
        touches: [{ clientX: 0, clientY }],
        changedTouches: [{ clientX: 0, clientY }]
      })
    }

    const mountPR = (props: Record<string, unknown> = {}) =>
      mount(SeePullRefresh, {
        props: props as never,
        global: {
          stubs: {
            SeeLoadingIcon: {
              name: 'SeeLoadingIcon',
              template: '<view class="stub-loading-icon" />'
            }
          }
        }
      })

    it('无 document 时不传 scrollTop 视为顶部，可下拉触发刷新', async () => {
      const wrapper = mountPR({ pullDistance: 50, damping: 1 })
      await touch(wrapper, 'touchstart', 0)
      await touch(wrapper, 'touchmove', 80)
      await touch(wrapper, 'touchend', 80)
      await nextTick()
      expect(wrapper.emitted('onRefresh')).toBeTruthy()
      expect(wrapper.emitted('onUpdate:refreshing')?.[0]).toEqual([true])
      wrapper.unmount()
    })

    it('外部 scrollTop > 0 时禁止下拉（小程序应透传页面滚动）', async () => {
      const wrapper = mountPR({ pullDistance: 50, damping: 1, scrollTop: 40 })
      await touch(wrapper, 'touchstart', 0)
      await touch(wrapper, 'touchmove', 80)
      await touch(wrapper, 'touchend', 80)
      await nextTick()
      expect(wrapper.emitted('onRefresh')).toBeFalsy()
      wrapper.unmount()
    })
  })

  describe('SeeFab', () => {
    const touchEvent = (type: string, touches: { clientX: number; clientY: number }[]) => {
      const ev = new Event(type, { bubbles: true, cancelable: true }) as any
      ev.touches = touches
      ev.changedTouches = touches
      return ev
    }

    it('可拖拽吸边：优先 uni.getSystemInfoSync 取窗口尺寸，不依赖 window.innerWidth', async () => {
      const uniApi = (globalThis as any).uni
      const getSystemInfoSync = vi.fn(() => ({
        windowWidth: 375,
        windowHeight: 667,
        screenWidth: 375,
        screenHeight: 667
      }))
      ;(globalThis as any).uni = { ...uniApi, getSystemInfoSync }

      const wrapper = mount(SeeFab, {
        props: { isDraggable: true, isMagnet: true, magnetGap: 16, position: 'right-bottom' }
      })
      const el = wrapper.find('.see-fab').element as HTMLElement
      el.dispatchEvent(touchEvent('touchstart', [{ clientX: 300, clientY: 500 }]))
      el.dispatchEvent(touchEvent('touchmove', [{ clientX: 40, clientY: 480 }]))
      await nextTick()
      el.dispatchEvent(touchEvent('touchend', [{ clientX: 40, clientY: 480 }]))
      await nextTick()

      expect(getSystemInfoSync).toHaveBeenCalled()
      const end = wrapper.emitted('onDragEnd')?.[0]?.[0] as { left: number }
      expect(end).toBeTruthy()
      expect(end.left).toBe(16)
      wrapper.unmount()
      ;(globalThis as any).uni = uniApi
    })
  })

  describe('SeeScratchCard', () => {
    it('MP 分支可挂载：canvas-id 生效，coverColor 含 var() 不抛错', async () => {
      const wrapper = mount(SeeScratchCard, {
        props: {
          canvasId: 'mp-scratch-r57',
          coverColor: 'var(--see-fill-color, #b8b8b8)',
          coverText: '刮开'
        }
      })
      await nextTick()
      const canvas = wrapper.find('canvas')
      expect(canvas.exists()).toBe(true)
      // 小程序条件编译走 canvas-id；H5 的 CSS 变量测色分支已剔除，挂载不应抛错
      expect(canvas.attributes('canvas-id') || canvas.attributes('id')).toBe('mp-scratch-r57')
      expect(wrapper.find('.see-scratch-card').exists()).toBe(true)
      wrapper.unmount()
    })
  })

  describe('SeeFloatingPanel', () => {
    it('默认锚点高度优先使用 uni.getSystemInfoSync.windowHeight，不依赖 window.innerHeight', async () => {
      const uniApi = (globalThis as any).uni
      const getSystemInfoSync = vi.fn(() => ({
        windowWidth: 375,
        windowHeight: 720,
        screenWidth: 375,
        screenHeight: 720
      }))
      ;(globalThis as any).uni = { ...uniApi, getSystemInfoSync }

      const wrapper = mount(SeeFloatingPanel)
      await nextTick()
      expect(getSystemInfoSync).toHaveBeenCalled()
      const style = wrapper.find('.see-floating-panel').attributes('style') || ''
      // default second anchor = round(720 * 0.6) = 432; initial height = first anchor 100
      expect(style).toContain('height: 100px')
      wrapper.unmount()
      ;(globalThis as any).uni = uniApi
    })

    it('MP 触摸拖拽 header 可吸附到更高锚点', async () => {
      const uniApi = (globalThis as any).uni
      ;(globalThis as any).uni = {
        ...uniApi,
        getSystemInfoSync: () => ({ windowHeight: 667, screenHeight: 667 })
      }
      const wrapper = mount(SeeFloatingPanel, {
        props: { anchors: [100, 300], height: 100 }
      })
      await nextTick()
      const header = wrapper.find('.see-floating-panel__header')
      await header.trigger('touchstart', { touches: [{ clientY: 500 }] })
      await header.trigger('touchmove', { touches: [{ clientY: 300 }] })
      await header.trigger('touchend', { changedTouches: [{ clientY: 300 }] })
      await nextTick()
      expect(wrapper.emitted('onHeightChange')?.at(-1)).toEqual([{ height: 300 }])
      wrapper.unmount()
      ;(globalThis as any).uni = uniApi
    })
  })

  describe('SeeTour', () => {
    const steps = [
      { element: '#mp-tour-a', content: 'one' },
      { element: '#mp-tour-b', content: 'two' }
    ]

    it('MP：通过 createSelectorQuery 测量目标并渲染高亮，不依赖 document.querySelector', async () => {
      const uniApi = (globalThis as any).uni
      const pageScrollTo = vi.fn((opts: { success?: () => void; complete?: () => void }) => {
        opts.success?.()
        opts.complete?.()
      })
      const createSelectorQuery = vi.fn(() => {
        const api: any = {
          in: () => api,
          select: () => api,
          selectViewport: () => api,
          boundingClientRect: () => api,
          scrollOffset: (cb?: (r: any) => void) => {
            cb?.({ scrollTop: 0 })
            return api
          },
          exec: (cb?: (res: unknown) => void) => {
            cb?.([{ left: 12, top: 90, width: 120, height: 36 }, { scrollTop: 0 }])
          }
        }
        return api
      })
      ;(globalThis as any).uni = {
        ...uniApi,
        createSelectorQuery,
        pageScrollTo,
        getSystemInfoSync: () => ({ windowWidth: 375, windowHeight: 667 })
      }

      const wrapper = mount(SeeTour, { props: { modelValue: true, steps, isScrollIntoView: false } })
      await nextTick()
      await Promise.resolve()
      await Promise.resolve()
      await nextTick()
      expect(createSelectorQuery).toHaveBeenCalled()
      expect(wrapper.find('.see-tour__highlight').exists()).toBe(true)
      expect(wrapper.text()).toContain('one')
      wrapper.unmount()
      ;(globalThis as any).uni = uniApi
    })

    it('MP：目标在视口外时调用 uni.pageScrollTo', async () => {
      const uniApi = (globalThis as any).uni
      const pageScrollTo = vi.fn((opts: { success?: () => void; complete?: () => void }) => {
        opts.success?.()
        opts.complete?.()
      })
      const createSelectorQuery = vi.fn(() => {
        const api: any = {
          in: () => api,
          select: () => api,
          selectViewport: () => api,
          boundingClientRect: () => api,
          scrollOffset: (cb?: (r: any) => void) => {
            cb?.({ scrollTop: 0 })
            return api
          },
          exec: (cb?: (res: unknown) => void) => {
            cb?.([{ left: 12, top: 900, width: 120, height: 36 }, { scrollTop: 0 }])
          }
        }
        return api
      })
      ;(globalThis as any).uni = {
        ...uniApi,
        createSelectorQuery,
        pageScrollTo,
        getSystemInfoSync: () => ({ windowWidth: 375, windowHeight: 667 })
      }

      const wrapper = mount(SeeTour, {
        props: { modelValue: true, steps, isScrollIntoView: true, scrollDuration: 10 }
      })
      await nextTick()
      await Promise.resolve()
      await vi.advanceTimersByTimeAsync(80)
      await nextTick()
      expect(pageScrollTo).toHaveBeenCalled()
      const exposed = wrapper.vm as unknown as SeeTourExpose
      exposed.skip()
      await nextTick()
      expect(wrapper.emitted('onSkip')).toBeTruthy()
      wrapper.unmount()
      ;(globalThis as any).uni = uniApi
    })
  })

  describe('SeeLazyload', () => {
    it('MP：通过 uni.createIntersectionObserver 进入视口后渲染插槽', async () => {
      const wrapper = mount(SeeLazyload, {
        props: { height: 80 },
        slots: { default: () => h('view', { class: 'lazy-body' }, 'lazy-ok'), placeholder: () => h('view', 'ph') },
        attachTo: document.body
      })
      await nextTick()
      await Promise.resolve()
      await nextTick()
      expect(uni.createIntersectionObserver).toHaveBeenCalled()
      expect(wrapper.find('.lazy-body').exists() || Boolean(document.body.textContent?.includes('lazy-ok'))).toBe(true)
      expect(wrapper.emitted('onLoad')?.length).toBe(1)
      wrapper.unmount()
    })

    it('MP：disabled 时立即渲染且不建立 IntersectionObserver', async () => {
      const create = uni.createIntersectionObserver as unknown as ReturnType<typeof vi.fn>
      const before = create.mock.calls.length
      const wrapper = mount(SeeLazyload, {
        props: { disabled: true },
        slots: { default: () => h('view', { class: 'lazy-now' }, 'now') }
      })
      await nextTick()
      expect(wrapper.find('.lazy-now').exists()).toBe(true)
      expect(wrapper.emitted('onLoad')?.length).toBe(1)
      expect(create.mock.calls.length).toBe(before)
      wrapper.unmount()
    })
  })

  describe('SeeFilter', () => {
    const groups = [
      {
        name: 'brand',
        title: 'Brand',
        type: 'single' as const,
        options: [
          { label: 'A', value: 'a' },
          { label: 'B', value: 'b' }
        ]
      }
    ]

    it('MP：弹出后可选中并确认', async () => {
      document.body.innerHTML = ''
      const wrapper = mount(SeeFilter, {
        props: { show: true, groups, title: 'Filter' },
        attachTo: document.body
      })
      await nextTick()
      vi.advanceTimersByTime(50)
      await nextTick()
      const root = document.body.querySelector('.see-filter') as HTMLElement | null
      expect(root).toBeTruthy()
      const opt = document.body.querySelector('.see-filter__option') as HTMLElement
      opt.dispatchEvent(new Event('tap', { bubbles: true }))
      await nextTick()
      ;(document.body.querySelector('.see-filter__btn--confirm') as HTMLElement).dispatchEvent(new Event('tap', { bubbles: true }))
      await nextTick()
      expect(wrapper.emitted('onConfirm')?.[0]?.[0]).toMatchObject({ brand: 'a' })
      wrapper.unmount()
    })
  })

  describe('SeeDrag', () => {
    it('MP：可挂载，窗口尺寸优先 uni.getSystemInfoSync', async () => {
      const uniApi = (globalThis as any).uni
      ;(globalThis as any).uni = {
        ...uniApi,
        getSystemInfoSync: () => ({ windowWidth: 375, windowHeight: 667 })
      }
      const wrapper = mount(SeeDrag, {
        props: { direction: 'both', isAttract: false },
        slots: { default: () => h('view', { class: 'drag-child' }, 'D') }
      })
      await nextTick()
      expect(wrapper.find('.drag-child').exists()).toBe(true)
      expect(wrapper.find('.see-drag').exists()).toBe(true)
      wrapper.unmount()
      ;(globalThis as any).uni = uniApi
    })
  })

  describe('SeeFixedNav', () => {
    it('MP：可挂载导航项列表', async () => {
      const wrapper = mount(SeeFixedNav, {
        props: {
          list: [
            { id: 'home', text: 'Home', icon: 'H' },
            { id: 'cart', text: 'Cart', icon: 'C' }
          ]
        }
      })
      await nextTick()
      expect(wrapper.find('.see-fixed-nav').exists()).toBe(true)
      wrapper.unmount()
    })
  })

  describe('SeeStatistic', () => {
    it('MP：可挂载标题与千分位数值', async () => {
      const wrapper = mount(SeeStatistic, {
        props: { title: '活跃用户', value: 112893, precision: 0 }
      })
      await nextTick()
      expect(wrapper.find('.see-statistic').exists()).toBe(true)
      expect(wrapper.text()).toContain('活跃用户')
      expect(wrapper.text()).toContain('112,893')
      expect(wrapper.attributes('role')).toBe('group')
      wrapper.unmount()
    })

    it('MP：趋势与点击事件可用', async () => {
      const wrapper = mount(SeeStatistic, {
        props: { title: '访客', value: 100, trend: 'up', trendText: '12%' }
      })
      await nextTick()
      expect(wrapper.find('.see-statistic__trend--up').exists()).toBe(true)
      await wrapper.trigger('tap')
      expect(wrapper.emitted('onClick')?.[0]?.[0]).toEqual({ value: 100 })
      wrapper.unmount()
    })
  })

  describe('SeeBreadcrumb', () => {
    it('MP：可挂载并点击 to 触发 uni.navigateTo', async () => {
      const uniApi = (globalThis as any).uni
      const navigateTo = vi.fn(({ fail }: any) => fail && fail({}))
      ;(globalThis as any).uni = {
        ...uniApi,
        navigateTo,
        redirectTo: vi.fn(),
        switchTab: vi.fn()
      }
      const wrapper = mount(SeeBreadcrumb, {
        props: {
          items: [{ text: '首页', to: '/pages/index/index' }, { text: '详情' }]
        }
      })
      await nextTick()
      expect(wrapper.find('.see-breadcrumb').exists()).toBe(true)
      expect(wrapper.attributes('role')).toBe('navigation')
      await wrapper.find('.see-breadcrumb__item--link').trigger('tap')
      expect(wrapper.emitted('onClick')?.[0]?.[0]).toMatchObject({ index: 0 })
      expect(navigateTo).toHaveBeenCalled()
      wrapper.unmount()
      ;(globalThis as any).uni = uniApi
    })

    it('MP：maxCount 折叠中间项', async () => {
      const wrapper = mount(SeeBreadcrumb, {
        props: {
          maxCount: 4,
          items: [{ text: '首页' }, { text: '1' }, { text: '2' }, { text: '3' }, { text: '4' }, { text: '当前' }]
        }
      })
      await nextTick()
      expect(wrapper.text()).toContain('…')
      expect(wrapper.text()).toContain('首页')
      expect(wrapper.text()).toContain('当前')
      wrapper.unmount()
    })
  })

  describe('SeeAnchor', () => {
    it('MP：可挂载并默认激活首项', async () => {
      const wrapper = mount(SeeAnchor, {
        props: {
          items: [
            { href: '#intro', title: '简介' },
            { href: 'api', title: 'API' }
          ]
        }
      })
      await nextTick()
      expect(wrapper.find('.see-anchor').exists()).toBe(true)
      expect(wrapper.attributes('role')).toBe('navigation')
      expect(wrapper.find('.see-anchor__item--active').text()).toContain('简介')
      wrapper.unmount()
    })

    it('MP：点击调用 uni.pageScrollTo（非 document 滚动）', async () => {
      const uniApi = (globalThis as any).uni
      const pageScrollTo = vi.fn()
      ;(globalThis as any).uni = { ...uniApi, pageScrollTo }
      const wrapper = mount(SeeAnchor, {
        props: {
          items: [
            { href: 'a', title: 'A' },
            { href: 'b', title: 'B' }
          ]
        }
      })
      await nextTick()
      await wrapper.findAll('.see-anchor__item')[1].trigger('tap')
      expect(wrapper.emitted('onClick')?.[0]?.[0]).toEqual({ href: 'b', title: 'B' })
      expect(pageScrollTo).toHaveBeenCalled()
      const arg = pageScrollTo.mock.calls[0][0]
      expect(arg.selector).toBe('#b')
      wrapper.unmount()
      ;(globalThis as any).uni = uniApi
    })

    it('MP：水平方向不渲染 ink', async () => {
      const wrapper = mount(SeeAnchor, {
        props: {
          direction: 'horizontal',
          isShowInk: true,
          items: [{ href: 'a', title: 'A' }]
        }
      })
      await nextTick()
      expect(wrapper.classes()).toContain('see-anchor--horizontal')
      expect(wrapper.find('.see-anchor__ink').exists()).toBe(false)
      wrapper.unmount()
    })
  })

  describe('SeeEmpty', () => {
    it('MP：可挂载默认类型', async () => {
      const wrapper = mount(SeeEmpty, { props: { type: 'default' } })
      await nextTick()
      expect(wrapper.find('.see-empty').exists()).toBe(true)
      expect(wrapper.attributes('role')).toBe('status')
      wrapper.unmount()
    })

    it('MP：image 属性渲染 image 节点', async () => {
      const wrapper = mount(SeeEmpty, {
        props: { image: 'https://www.seeuui.cn/logo.png', type: 'custom', title: 'Empty' }
      })
      await nextTick()
      const img = wrapper.find('.see-empty__img')
      expect(img.exists()).toBe(true)
      expect(img.attributes('src')).toBe('https://www.seeuui.cn/logo.png')
      expect(wrapper.find('.see-empty__icon').exists()).toBe(false)
      wrapper.unmount()
    })
  })

  describe('SeeTabs', () => {
    const TabsHarness = defineComponent({
      props: {
        modelValue: { type: [String, Number], default: 'a' },
        type: { type: String, default: 'line' }
      },
      setup(props) {
        return () =>
          h(
            SeeTabs,
            {
              modelValue: props.modelValue,
              type: props.type as any,
              'onUpdate:modelValue': () => {}
            },
            {
              default: () => [
                h(SeeTabPane, { name: 'a', title: '标签一' }, { default: () => '内容A' }),
                h(SeeTabPane, { name: 'b', title: '标签二' }, { default: () => '内容B' })
              ]
            }
          )
      }
    })

    it('MP：可挂载 tablist 与 panes', async () => {
      const wrapper = mount(TabsHarness)
      await nextTick()
      await nextTick()
      expect(wrapper.find('.see-tabs').exists()).toBe(true)
      expect(wrapper.find('[role="tablist"]').exists()).toBe(true)
      expect(wrapper.text()).toContain('标签一')
      expect(wrapper.text()).toContain('标签二')
      expect(wrapper.findAll('[role="tab"]').length).toBe(2)
      wrapper.unmount()
    })

    it('MP：点击切换触发 onChange / update:modelValue', async () => {
      const wrapper = mount(SeeTabs, {
        props: { modelValue: 'a' },
        slots: {
          default: () => [
            h(SeeTabPane, { name: 'a', title: 'A' }, { default: () => 'ca' }),
            h(SeeTabPane, { name: 'b', title: 'B' }, { default: () => 'cb' })
          ]
        }
      })
      await nextTick()
      await nextTick()
      const tabs = wrapper.findAll('.see-tabs__tab')
      expect(tabs.length).toBeGreaterThanOrEqual(2)
      await tabs[1].trigger('tap')
      expect(wrapper.emitted('onClick')?.[0]).toEqual(['b', 'B'])
      expect(wrapper.emitted('update:modelValue')?.[0]).toEqual(['b'])
      expect(wrapper.emitted('onChange')?.[0]).toEqual(['b', 'B'])
      wrapper.unmount()
    })

    it('MP：card 类型可挂载', async () => {
      const wrapper = mount(TabsHarness, { props: { type: 'card', modelValue: 'a' } })
      await nextTick()
      expect(wrapper.find('.see-tabs').exists()).toBe(true)
      wrapper.unmount()
    })
  })

  describe('SeeNavbar', () => {
    it('MP：可挂载标题与左侧返回', async () => {
      const wrapper = mount(SeeNavbar, { props: { title: '详情', isFixed: false } })
      await nextTick()
      expect(wrapper.find('.see-navbar').exists()).toBe(true)
      expect(wrapper.text()).toContain('详情')
      expect(wrapper.find('.see-navbar__arrow').exists()).toBe(true)
      wrapper.unmount()
    })

    it('MP：状态栏高度优先 uni.getSystemInfoSync.statusBarHeight', async () => {
      const uniApi = (globalThis as any).uni
      const getSystemInfoSync = vi.fn(() => ({
        statusBarHeight: 44,
        windowWidth: 375,
        windowHeight: 667
      }))
      ;(globalThis as any).uni = { ...uniApi, getSystemInfoSync }
      const wrapper = mount(SeeNavbar, {
        props: { title: '安全区', isFixed: true, safeAreaInsetTop: true, placeholder: true }
      })
      await nextTick()
      expect(getSystemInfoSync).toHaveBeenCalled()
      const ph = wrapper.find('.see-navbar__placeholder')
      const bar = wrapper.find('.see-navbar__statusbar')
      const styleBlob = [ph.exists() ? ph.attributes('style') : '', bar.exists() ? bar.attributes('style') : ''].filter(Boolean).join('|')
      expect(styleBlob).toContain('44px')
      wrapper.unmount()
      ;(globalThis as any).uni = uniApi
    })

    it('MP：点击左侧触发 onBack（非 history.back）', async () => {
      const wrapper = mount(SeeNavbar, { props: { title: '页' } })
      await nextTick()
      await wrapper.find('.see-navbar__left').trigger('tap')
      expect(wrapper.emitted('onLeftClick')).toBeTruthy()
      expect(wrapper.emitted('onBack')).toBeTruthy()
      wrapper.unmount()
    })
  })

  describe('SeeCellGroup', () => {
    it('MP：可挂载标题与 Cell 插槽', async () => {
      const wrapper = mount(SeeCellGroup, {
        props: { title: '设置' },
        slots: {
          default: () => [h(SeeCell, { title: '昵称', value: 'Mike' }), h(SeeCell, { title: '手机号' })]
        }
      })
      await nextTick()
      expect(wrapper.find('.see-cell-group').exists()).toBe(true)
      expect(wrapper.attributes('role')).toBe('group')
      expect(wrapper.text()).toContain('设置')
      expect(wrapper.text()).toContain('昵称')
      expect(wrapper.text()).toContain('Mike')
      wrapper.unmount()
    })

    it('MP：inset 圆角卡片 class', async () => {
      const wrapper = mount(SeeCellGroup, { props: { title: '账号', isInset: true } })
      await nextTick()
      expect(wrapper.classes()).toContain('see-cell-group--inset')
      wrapper.unmount()
    })
  })

  describe('SeePopconfirm', () => {
    it('MP: mounts trigger and toggles show on click', async () => {
      const wrapper = mount(SeePopconfirm, {
        props: { show: false, content: 'confirm?' },
        slots: { default: () => 'delete' }
      })
      await nextTick()
      expect(wrapper.text()).toContain('delete')
      await wrapper.find('.see-popconfirm__trigger').trigger('click')
      expect(wrapper.emitted('update:show')?.[0]).toEqual([true])
      wrapper.unmount()
    })

    it('MP: confirm button emits onConfirm when shown', async () => {
      const wrapper = mount(SeePopconfirm, {
        props: { show: true, content: 'confirm?' },
        slots: { default: () => 'trigger' }
      })
      await nextTick()
      await wrapper.find('.see-popconfirm__btn--confirm').trigger('click')
      expect(wrapper.emitted('onConfirm')).toBeTruthy()
      expect(wrapper.emitted('update:show')?.some((a) => a[0] === false)).toBe(true)
      wrapper.unmount()
    })
  })

  describe('SeeBarcode', () => {
    it('MP: valid value renders SVG data-url image', async () => {
      const wrapper = mount(SeeBarcode, { props: { value: 'MP-CODE-01' } })
      await nextTick()
      const img = wrapper.find('.see-barcode__image')
      expect(img.exists()).toBe(true)
      expect(String(img.attributes('src') || '')).toContain('data:image/svg+xml')
      expect(wrapper.text()).toContain('MP-CODE-01')
      wrapper.unmount()
    })

    it('MP: hides text when isShowText=false', async () => {
      const wrapper = mount(SeeBarcode, { props: { value: 'HIDE', isShowText: false } })
      await nextTick()
      expect(wrapper.find('.see-barcode__text').exists()).toBe(false)
      wrapper.unmount()
    })
  })

  describe('SeeDrawer', () => {
    it('MP: left drawer renders title and body', async () => {
      const wrapper = mount(SeeDrawer, {
        props: { show: true, title: '菜单' },
        slots: { default: () => '抽屉内容' }
      })
      await nextTick()
      expect(wrapper.find('.see-drawer').exists()).toBe(true)
      expect(wrapper.find('.see-drawer').classes()).toContain('see-drawer--left')
      expect(wrapper.text()).toContain('菜单')
      expect(wrapper.text()).toContain('抽屉内容')
      wrapper.unmount()
    })

    it('MP: close button emits update:show false', async () => {
      const wrapper = mount(SeeDrawer, { props: { show: true, title: '菜单' } })
      await nextTick()
      await wrapper.find('.see-drawer__close').trigger('tap')
      expect(wrapper.emitted('update:show')?.some((a) => a[0] === false)).toBe(true)
      wrapper.unmount()
    })
  })

  describe('SeeDescriptions', () => {
    it('MP: renders title and items', async () => {
      const wrapper = mount(SeeDescriptions, {
        props: { title: '用户', items: [{ label: '姓名', value: '张三' }] }
      })
      await nextTick()
      expect(wrapper.find('.see-descriptions').exists()).toBe(true)
      expect(wrapper.text()).toContain('用户')
      expect(wrapper.text()).toContain('姓名')
      expect(wrapper.text()).toContain('张三')
      wrapper.unmount()
    })

    it('MP: bordered vertical classes', async () => {
      const wrapper = mount(SeeDescriptions, {
        props: { items: [{ label: 'A', value: '1' }], bordered: true, layout: 'vertical' }
      })
      await nextTick()
      const cls = wrapper.find('.see-descriptions').classes().join(' ')
      expect(cls).toContain('see-descriptions--bordered')
      expect(cls).toContain('see-descriptions--vertical')
      wrapper.unmount()
    })
  })

  describe('SeeAffix', () => {
    it('MP: renders placeholder and content', async () => {
      const wrapper = mount(SeeAffix, { slots: { default: () => '固钉' } })
      await nextTick()
      expect(wrapper.find('.see-affix__placeholder').exists()).toBe(true)
      expect(wrapper.text()).toContain('固钉')
      wrapper.unmount()
    })

    it('MP: exposes check()', async () => {
      const wrapper = mount(SeeAffix)
      const vm = wrapper.vm as unknown as { check: (n?: number) => void }
      expect(typeof vm.check).toBe('function')
      wrapper.unmount()
    })
  })

  describe('SeeCheckList', () => {
    it('MP: renders options listbox', async () => {
      const wrapper = mount(SeeCheckList, {
        props: {
          modelValue: ['a'],
          multiple: true,
          options: [
            { value: 'a', title: '选项A' },
            { value: 'b', title: '选项B' }
          ]
        }
      })
      await nextTick()
      expect(wrapper.find('.see-check-list').exists()).toBe(true)
      expect(wrapper.find('.see-check-list').attributes('role')).toBe('listbox')
      expect(wrapper.text()).toContain('选项A')
      expect(wrapper.text()).toContain('选项B')
      expect(wrapper.find('.see-check-list__check').exists()).toBe(true)
      wrapper.unmount()
    })

    it('MP: inset passes to cell-group', async () => {
      const wrapper = mount(SeeCheckList, {
        props: { isInset: true, title: '分组', options: [{ value: 1, title: '一' }] }
      })
      await nextTick()
      expect(wrapper.find('.see-cell-group--inset').exists()).toBe(true)
      expect(wrapper.text()).toContain('分组')
      expect(wrapper.text()).toContain('一')
      wrapper.unmount()
    })
  })

  describe('SeeFooter', () => {
    it('MP: renders copyright with contentinfo role', async () => {
      const wrapper = mount(SeeFooter, { props: { copyright: '© 2026' } })
      await nextTick()
      expect(wrapper.find('.see-footer').exists()).toBe(true)
      expect(wrapper.find('.see-footer').attributes('role')).toBe('contentinfo')
      expect(wrapper.text()).toContain('© 2026')
      wrapper.unmount()
    })

    it('MP: fixed + safe-area classes and link emit', async () => {
      // @ts-expect-error uni mock
      globalThis.uni = { navigateTo: vi.fn(), setClipboardData: vi.fn() }
      const wrapper = mount(SeeFooter, {
        props: {
          isFixed: true,
          isSafeArea: true,
          links: [{ text: '文档', url: '/pages/index/index' }]
        }
      })
      await nextTick()
      expect(wrapper.find('.see-footer').classes()).toContain('see-footer--fixed')
      expect(wrapper.find('.see-footer').classes()).toContain('see-footer--safe-area')
      await wrapper.find('.see-footer__link').trigger('tap')
      expect(wrapper.emitted('onClickLink')?.[0]?.[0]).toMatchObject({ text: '文档' })
      wrapper.unmount()
    })
  })

  describe('SeeTimeSelect', () => {
    const PopupStub = defineComponent({
      name: 'SeePopup',
      props: {
        show: { type: Boolean, default: false },
        position: { type: String, default: 'bottom' },
        isRound: { type: Boolean, default: true },
        isSafeArea: { type: Boolean, default: true }
      },
      emits: ['update:show', 'onOpen', 'onClose'],
      setup(props, { slots }) {
        return () => (props.show ? h('div', { class: 'stub-popup' }, slots.default ? slots.default() : []) : null)
      }
    })

    it('MP: trigger combobox opens step options', async () => {
      const wrapper = mount(SeeTimeSelect, {
        props: { start: '09:00', end: '10:00', step: 30 },
        global: { stubs: { SeePopup: PopupStub } }
      })
      await nextTick()
      expect(wrapper.find('.see-time-select__trigger').attributes('role')).toBe('combobox')
      await wrapper.find('.see-time-select__trigger').trigger('tap')
      await nextTick()
      const texts = wrapper.findAll('.see-time-select__option-text').map((n) => n.text())
      expect(texts).toEqual(['09:00', '09:30', '10:00'])
      wrapper.unmount()
    })

    it('MP: select emits update:modelValue', async () => {
      const wrapper = mount(SeeTimeSelect, {
        props: { start: '09:00', end: '09:30', step: 30, modelValue: '' },
        global: { stubs: { SeePopup: PopupStub } }
      })
      await wrapper.find('.see-time-select__trigger').trigger('tap')
      await nextTick()
      await wrapper.findAll('.see-time-select__option')[0].trigger('tap')
      expect(wrapper.emitted('update:modelValue')?.[0]?.[0]).toBe('09:00')
      wrapper.unmount()
    })
  })
})
