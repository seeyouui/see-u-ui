import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { mountWithProps } from '../mountWithProps'
import { nextTick } from 'vue'
import SeeMarquee from '../../uni_modules/see-u-ui/components/see-marquee/see-marquee.vue'

describe('SeeMarquee', () => {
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

  it('renders marquee role and text', async () => {
    const wrapper = mountWithProps(SeeMarquee, { text: 'Hello Marquee', isForceScroll: true })
    await nextTick()
    expect(wrapper.attributes('role')).toBe('marquee')
    expect(wrapper.text()).toContain('Hello Marquee')
  })

  it('duplicates content when looping', async () => {
    const wrapper = mountWithProps(SeeMarquee, { text: 'Loop me', isForceScroll: true, isLoop: true })
    await nextTick()
    vi.runAllTimers()
    await nextTick()
    expect(wrapper.findAll('.see-marquee__item').length).toBe(2)
  })

  it('applies direction class', () => {
    const wrapper = mountWithProps(SeeMarquee, { text: 'up', direction: 'up', height: 48 })
    expect(wrapper.classes()).toContain('see-marquee--up')
    expect(wrapper.classes()).toContain('see-marquee--vertical')
  })

  it('pauses when isPaused', async () => {
    const wrapper = mountWithProps(SeeMarquee, { text: 'pause', isForceScroll: true, isPaused: true })
    await nextTick()
    expect(wrapper.classes()).toContain('see-marquee--paused')
  })

  it('emits onClick', async () => {
    const wrapper = mountWithProps(SeeMarquee, { text: 'tap' })
    await wrapper.trigger('tap')
    expect(wrapper.emitted('onClick')).toBeTruthy()
  })

  it('exposes play/pause/reset', () => {
    const wrapper = mountWithProps(SeeMarquee, { text: 'api' })
    const exposed = wrapper.vm as any
    expect(typeof exposed.play).toBe('function')
    expect(typeof exposed.pause).toBe('function')
    expect(typeof exposed.reset).toBe('function')
  })

  it('delay play leaves paused until delay elapses', async () => {
    const wrapper = mountWithProps(SeeMarquee, { text: 'delay', isForceScroll: true, delay: 100, isPaused: false })
    await nextTick()
    // measure remount schedules play with delay; before delay, effectively paused
    expect(wrapper.classes()).toContain('see-marquee--paused')
    expect(wrapper.attributes('aria-live')).toBe('off')
    await vi.advanceTimersByTimeAsync(200)
    await nextTick()
    expect(wrapper.classes()).not.toContain('see-marquee--paused')
    expect(wrapper.attributes('aria-live')).toBe('polite')
  })

  it('unmount during delay does not throw when timers advance', async () => {
    const wrapper = mountWithProps(SeeMarquee, { text: 'bye', isForceScroll: true, delay: 200 })
    await nextTick()
    wrapper.unmount()
    expect(() => {
      vi.advanceTimersByTime(1000)
    }).not.toThrow()
  })

  it('prop change schedules remountPlay; unmount cancels measure timer', async () => {
    const wrapper = mountWithProps(SeeMarquee, { text: 'a', isForceScroll: true, delay: 0 })
    await nextTick()
    vi.runAllTimers()
    await nextTick()
    await wrapper.setProps({ text: 'b' })
    await nextTick()
    wrapper.unmount()
    expect(() => {
      vi.advanceTimersByTime(500)
    }).not.toThrow()
  })

  it('touch pause toggles paused class when isPauseOnTouch', async () => {
    const wrapper = mountWithProps(SeeMarquee, { text: 'touch', isForceScroll: true, isPauseOnTouch: true, delay: 0 })
    await nextTick()
    vi.runAllTimers()
    await nextTick()
    await wrapper.trigger('touchstart')
    await nextTick()
    expect(wrapper.classes()).toContain('see-marquee--paused')
    await wrapper.trigger('touchend')
    await nextTick()
    expect(wrapper.classes()).not.toContain('see-marquee--paused')
  })
})
