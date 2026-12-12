import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { mount } from '@vue/test-utils'
import { nextTick } from 'vue'
import SeeAffix from '../../uni_modules/see-u-ui/components/see-affix/see-affix.vue'

describe('SeeAffix', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    Object.defineProperty(window, 'innerHeight', { value: 667, writable: true, configurable: true })
    // @ts-expect-error uni mock
    globalThis.uni = {
      getSystemInfoSync: () => ({ windowHeight: 667, screenHeight: 667 }),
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
            } else if (String(q._sel).includes('see-affix') && !String(q._sel).includes('placeholder')) {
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
    const wrapper = mount(SeeAffix, { slots: { default: () => 'Affix' } })
    expect(wrapper.find('.see-affix__placeholder').exists()).toBe(true)
    expect(wrapper.text()).toContain('Affix')
  })

  it('exposes check()', () => {
    const wrapper = mount(SeeAffix)
    const vm = wrapper.vm as unknown as { check: (n?: number) => void }
    expect(typeof vm.check).toBe('function')
  })

  it('becomes fixed at top when placeholder above offsetTop', async () => {
    const wrapper = mount(SeeAffix, { props: { offsetTop: 0 } })
    const vm = wrapper.vm as unknown as { check: (n?: number) => void }
    vm.check(80)
    await nextTick()
    vi.runAllTimers()
    await nextTick()
    await Promise.resolve()
    await nextTick()
    expect(wrapper.find('.see-affix--fixed').exists()).toBe(true)
  })

  it('does not fix when disabled', async () => {
    const wrapper = mount(SeeAffix, { props: { isEnabled: false } })
    const vm = wrapper.vm as unknown as { check: (n?: number) => void }
    vm.check(80)
    await nextTick()
    vi.runAllTimers()
    await Promise.resolve()
    await nextTick()
    expect(wrapper.find('.see-affix--fixed').exists()).toBe(false)
  })

  it('emits onChange when fixed state flips', async () => {
    const wrapper = mount(SeeAffix, { props: { offsetTop: 0 } })
    const vm = wrapper.vm as unknown as { check: (n?: number) => void }
    vm.check(80)
    await nextTick()
    vi.runAllTimers()
    await Promise.resolve()
    await nextTick()
    expect(wrapper.emitted('onChange')).toBeTruthy()
    expect(wrapper.emitted('onChange')![0]).toEqual([true])
  })

  it('uses bottom mode when offsetBottom is set', async () => {
    // placeholder bottom 700 > 667 - 0 → fixed bottom
    // @ts-expect-error uni mock override
    globalThis.uni.createSelectorQuery = () => {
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
            rects.push({ top: 660, bottom: 700, left: 12, width: 300, height: 40 })
          } else {
            rects.push({ top: 660, bottom: 700, left: 12, width: 300, height: 40 })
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

    const wrapper = mount(SeeAffix, { props: { offsetBottom: 0 } })
    const vm = wrapper.vm as unknown as { check: (n?: number) => void }
    vm.check(10)
    await nextTick()
    vi.runAllTimers()
    await Promise.resolve()
    await nextTick()
    expect(wrapper.find('.see-affix--fixed').exists()).toBe(true)
    expect(wrapper.find('.see-affix--bottom').exists()).toBe(true)
  })
})
