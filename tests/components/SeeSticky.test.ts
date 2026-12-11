import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { mount } from '@vue/test-utils'
import { nextTick } from 'vue'
import SeeSticky from '../../uni_modules/see-u-ui/components/see-sticky/see-sticky.vue'

describe('SeeSticky', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    // @ts-expect-error uni mock
    globalThis.uni = {
      createSelectorQuery: () => {
        const rects: any[] = []
        const q: any = {
          in() {
            return q
          },
          select(sel: string) {
            q._sel = sel
            return q
          },
          boundingClientRect() {
            if (String(q._sel).includes('placeholder')) {
              rects.push({ top: -10, bottom: 30, left: 12, width: 300, height: 40 })
            } else if (String(q._sel).includes('see-sticky') && !String(q._sel).includes('placeholder')) {
              rects.push({ top: -10, bottom: 30, left: 12, width: 300, height: 40 })
            } else {
              rects.push({ top: -20, bottom: 200, left: 0, width: 375, height: 220 })
            }
            return q
          },
          exec(cb: (res: any) => void) {
            cb([...rects])
            rects.length = 0
          }
        }
        return q
      }
    }
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('renders placeholder and content', () => {
    const wrapper = mount(SeeSticky, { slots: { default: () => 'Sticky' } })
    expect(wrapper.find('.see-sticky__placeholder').exists()).toBe(true)
    expect(wrapper.text()).toContain('Sticky')
  })

  it('exposes check()', () => {
    const wrapper = mount(SeeSticky)
    const vm = wrapper.vm as unknown as { check: (n?: number) => void }
    expect(typeof vm.check).toBe('function')
  })

  it('becomes fixed when placeholder above offsetTop', async () => {
    const wrapper = mount(SeeSticky, { props: { offsetTop: 0 } })
    const vm = wrapper.vm as unknown as { check: (n?: number) => void }
    vm.check(80)
    await nextTick()
    vi.runAllTimers()
    await nextTick()
    // allow promise microtasks from measureRects
    await Promise.resolve()
    await nextTick()
    expect(wrapper.find('.see-sticky--fixed').exists()).toBe(true)
  })

  it('does not fix when disabled', async () => {
    const wrapper = mount(SeeSticky, { props: { isEnabled: false } })
    const vm = wrapper.vm as unknown as { check: (n?: number) => void }
    vm.check(80)
    await nextTick()
    vi.runAllTimers()
    await Promise.resolve()
    await nextTick()
    expect(wrapper.find('.see-sticky--fixed').exists()).toBe(false)
  })

  it('reacts to scrollTop prop', async () => {
    const wrapper = mount(SeeSticky, { props: { scrollTop: 0 } })
    await wrapper.setProps({ scrollTop: 120 })
    await nextTick()
    vi.runAllTimers()
    await Promise.resolve()
    await nextTick()
    expect(wrapper.find('.see-sticky--fixed').exists()).toBe(true)
  })
})
