import { readFileSync } from 'node:fs'
import { compileStyle, parse } from 'vue/compiler-sfc'
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mount } from '@vue/test-utils'
import { marqueeLayout, mockMarqueeMeasure } from '../marqueeLayout'
import { mountWithProps } from '../mountWithProps'
import { nextTick, ref } from 'vue'
import SeeMarquee from '../../uni_modules/see-u-ui/components/see-marquee/see-marquee.vue'

describe('SeeMarquee', () => {
  beforeEach(marqueeLayout)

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

  it('runs the scoped keyframes for every direction and keeps them while paused', async () => {
    const filename = 'uni_modules/see-u-ui/components/see-marquee/see-marquee.vue'
    const [style] = parse(readFileSync(filename, 'utf8')).descriptor.styles
    const id = 'data-v-motion'
    const { code, errors } = compileStyle({ id, filename, source: style.content, scoped: style.scoped })
    expect(errors).toEqual([])
    const sheet = document.createElement('style')
    sheet.textContent = code
    document.head.append(sheet)
    const wrapper = mountWithProps(SeeMarquee, { text: 'move', isForceScroll: true })
    document.body.append(wrapper.element)
    const track = wrapper.get('.see-marquee__track').element
    track.setAttribute(id, '')
    try {
      for (const direction of ['left', 'right', 'up', 'down'] as const) {
        await wrapper.setProps({ direction, isPaused: false })
        await vi.advanceTimersByTimeAsync(60)
        const { animationName, animationDirection } = getComputedStyle(track)
        expect(Array.from(code.matchAll(/@keyframes\s+([\w-]+)/g), (match) => match[1])).toContain(animationName)
        const frames = code.split('@keyframes ' + animationName)[1].split('@keyframes')[0]
        expect(frames).toContain(direction === 'up' || direction === 'down' ? 'translateY' : 'translateX')
        expect(animationDirection === 'reverse').toBe(direction === 'right' || direction === 'down')
        await wrapper.setProps({ isPaused: true })
        expect(getComputedStyle(track).animationName).toBe(animationName)
        expect(getComputedStyle(track).animationPlayState).toBe('paused')
      }
      await wrapper.setProps({ isLoop: false })
      expect(wrapper.findAll('.see-marquee__item')).toHaveLength(1)
      expect(['', 'none']).toContain(getComputedStyle(track).animationName)
    } finally {
      wrapper.unmount()
      sheet.remove()
    }
  })

  it('counts the measured padding and startup delay only once', async () => {
    const wrapper = mountWithProps(SeeMarquee, { text: 'wait', speed: 50, gap: 24, delay: 100 })
    document.body.append(wrapper.element)
    const track = wrapper.get('.see-marquee__track').element
    await vi.advanceTimersByTimeAsync(0)
    await vi.advanceTimersByTimeAsync(99)
    expect(getComputedStyle(track).animationPlayState).toBe('paused')
    await vi.advanceTimersByTimeAsync(1)
    const style = getComputedStyle(track)
    expect(style.animationPlayState).toBe('running')
    expect(parseFloat(style.animationDelay || '0')).toBe(0)
    expect(style.animationDuration).toBe('8s')
    wrapper.unmount()
  })

  it('pauses when isPaused', async () => {
    const wrapper = mountWithProps(SeeMarquee, { text: 'pause', isForceScroll: true, isPaused: true })
    await nextTick()
    expect(wrapper.classes()).toContain('see-marquee--paused')
  })

  it('observes slot layout changes without restarting the delay or overriding pause', async () => {
    const content = ref('short')
    let width = 100
    const measure = vi.fn((respond: (width: number) => void) => respond(width))
    mockMarqueeMeasure(measure)
    let resize = () => {}
    const observe = vi.fn()
    const disconnect = vi.fn()
    const original = globalThis.ResizeObserver
    globalThis.ResizeObserver = class {
      constructor(cb: ConstructorParameters<typeof ResizeObserver>[0]) {
        resize = () => cb([], this)
      }
      observe = observe
      disconnect = disconnect
      unobserve = vi.fn()
    }
    const wrapper = mount(SeeMarquee, { props: { delay: 100 }, slots: { default: () => content.value } })
    try {
      await vi.advanceTimersByTimeAsync(20)
      const track = wrapper.get('.see-marquee__track').element as HTMLElement
      expect(observe).toHaveBeenCalledWith(wrapper.get('.see-marquee__item').element)
      expect(wrapper.findAll('.see-marquee__item')).toHaveLength(1)
      content.value = 'a much longer notice'
      width = 350
      resize()
      resize()
      await vi.advanceTimersByTimeAsync(79)
      expect(track.style.animationDuration).toBe('7s')
      expect(track.style.animationPlayState).toBe('paused')
      expect(wrapper.findAll('.see-marquee__item')).toHaveLength(2)
      await vi.advanceTimersByTimeAsync(1)
      expect(track.style.animationPlayState).toBe('running')
      wrapper.vm.pause()
      width = 450
      resize()
      await vi.advanceTimersByTimeAsync(250)
      expect(track.style.animationDuration).toBe('9s')
      expect(track.style.animationPlayState).toBe('paused')
      expect(measure).toHaveBeenCalledTimes(3)
    } finally {
      wrapper.unmount()
      globalThis.ResizeObserver = original
    }
    expect(disconnect).toHaveBeenCalledOnce()
    resize()
    await vi.advanceTimersByTimeAsync(100)
    expect(measure).toHaveBeenCalledTimes(3)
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
    await wrapper.trigger('touchstart')
    await wrapper.setProps({ isPauseOnTouch: false })
    expect(wrapper.classes()).not.toContain('see-marquee--paused')
    await wrapper.trigger('touchcancel')
    await wrapper.setProps({ isPauseOnTouch: true })
    expect(wrapper.classes()).not.toContain('see-marquee--paused')
    wrapper.unmount()
  })
})
