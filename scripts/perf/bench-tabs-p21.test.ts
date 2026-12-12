import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { mount } from '@vue/test-utils'
import { nextTick, defineComponent, h, ref } from 'vue'
import { raf } from '../../uni_modules/see-u-ui/utils/shared/raf'
import SeeTabs from '../../uni_modules/see-u-ui/components/see-tabs/see-tabs.vue'
import SeeTabPane from '../../uni_modules/see-u-ui/components/see-tab-pane/see-tab-pane.vue'

function stubTabsQuery(count = 12) {
  vi.stubGlobal('uni', {
    createSelectorQuery: () => {
      const q: any = {
        in: () => q,
        selectAll: () => q,
        select: () => q,
        boundingClientRect: () => q,
        exec: (cb?: (res: any[]) => void) => {
          const tabs = Array.from({ length: count }, (_, i) => ({
            left: i * 80,
            width: 80,
            top: 0,
            height: 44,
            right: i * 80 + 80,
            bottom: 44
          }))
          const nav = { left: 0, top: 0, width: count * 80, height: 44, right: count * 80, bottom: 44 }
          cb?.([tabs, nav])
          return Promise.resolve([tabs, nav])
        }
      }
      return q
    },
    getSystemInfoSync: () => ({ windowWidth: 375, windowHeight: 667 })
  })
}

const TestWrapper = defineComponent({
  setup() {
    const active = ref('tab1')
    return () =>
      h(
        SeeTabs,
        {
          modelValue: active.value,
          'onUpdate:modelValue': (v: string | number) => {
            active.value = v
          },
          isScrollable: true
        },
        {
          default: () =>
            Array.from({ length: 12 }, (_, i) => h(SeeTabPane, { name: 'tab' + (i + 1), title: '标签' + (i + 1) }, { default: () => 'c' + i }))
        }
      )
  }
})

const flushFrame = async () => {
  await new Promise<void>((resolve) => raf(() => resolve()))
  await nextTick()
}

describe('tabs scroll p21', () => {
  beforeEach(() => {
    stubTabsQuery(12)
  })
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('coalesces scroll indicator updates and keeps final translateX', async () => {
    const wrapper = mount(TestWrapper, { attachTo: document.body })
    await nextTick()
    await nextTick()
    await flushFrame()
    await nextTick()
    const scroll = wrapper.findComponent({ name: 'uni-scroll-view' })
    const indicator = wrapper.find('.see-tabs__indicator')
    expect(scroll.exists()).toBe(true)
    let mutations = 0
    const obs = new MutationObserver((records) => {
      mutations += records.length
    })
    obs.observe(indicator.element, { attributes: true, attributeFilter: ['style'] })
    for (let i = 1; i <= 40; i++) {
      scroll.vm.$emit('scroll', { detail: { scrollLeft: i * 4 } })
      await nextTick()
    }
    await flushFrame()
    await flushFrame()
    obs.disconnect()
    const style = indicator.attributes('style') || ''
    console.log('tabs scroll after', { mutations, style })
    expect(mutations).toBeLessThan(10)
    expect(style).toContain('translateX(-140px)')
    wrapper.unmount()
  })
})
