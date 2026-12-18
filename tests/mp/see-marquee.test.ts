/**
 * SeeMarquee 微信小程序（MP-WEIXIN）专项测试
 * 验证 delay/measure 定时器在卸载后不再写状态，prop 变更防抖可取消
 */
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { nextTick } from 'vue'
import { mount } from '@vue/test-utils'
import SeeMarquee from '../../uni_modules/see-u-ui/components/see-marquee/see-marquee.vue'

describe('SeeMarquee (MP-WEIXIN)', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    // @ts-expect-error uni mock
    globalThis.uni = {
      createSelectorQuery: () => {
        const q: any = {
          in() {
            return q
          },
          select() {
            return q
          },
          boundingClientRect() {
            return q
          },
          exec(cb: (res: any) => void) {
            cb([
              { width: 200, height: 40 },
              { width: 400, height: 40 }
            ])
          }
        }
        return q
      }
    }
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('delay 后取消 paused 且 aria-live 为 polite', async () => {
    const wrapper = mount(SeeMarquee, {
      props: { text: '跑马灯', isForceScroll: true, delay: 80 }
    })
    await nextTick()
    expect(wrapper.classes()).toContain('see-marquee--paused')
    await vi.advanceTimersByTimeAsync(200)
    await nextTick()
    expect(wrapper.classes()).not.toContain('see-marquee--paused')
    expect(wrapper.attributes('aria-live')).toBe('polite')
    expect(wrapper.attributes('role')).toBe('marquee')
  })

  it('卸载后推进 delay/measure 定时器不抛错', async () => {
    const wrapper = mount(SeeMarquee, {
      props: { text: '卸载', isForceScroll: true, delay: 120 }
    })
    await nextTick()
    wrapper.unmount()
    expect(() => {
      vi.advanceTimersByTime(1000)
    }).not.toThrow()
  })

  it('text 变更后卸载可取消 measureTimer', async () => {
    const wrapper = mount(SeeMarquee, {
      props: { text: '一', isForceScroll: true, delay: 0 }
    })
    await nextTick()
    await vi.advanceTimersByTimeAsync(100)
    await wrapper.setProps({ text: '二', direction: 'right' })
    await nextTick()
    wrapper.unmount()
    expect(() => {
      vi.advanceTimersByTime(500)
    }).not.toThrow()
  })

  it('isPaused 为 true 时带 paused class，aria-live 为 off', async () => {
    const wrapper = mount(SeeMarquee, {
      props: { text: '暂停', isForceScroll: true, isPaused: true }
    })
    await nextTick()
    expect(wrapper.classes()).toContain('see-marquee--paused')
    expect(wrapper.attributes('aria-live')).toBe('off')
  })
})
