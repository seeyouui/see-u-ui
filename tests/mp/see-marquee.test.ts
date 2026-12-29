/**
 * SeeMarquee 微信小程序（MP-WEIXIN）专项测试
 * 验证 delay/measure 定时器在卸载后不再写状态，prop 变更防抖可取消
 */
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { h, nextTick, ref } from 'vue'
import { mount } from '@vue/test-utils'
import { marqueeLayout, mockMarqueeMeasure } from '../marqueeLayout'
import { mountWithProps } from '../mountWithProps'
import SeeMarquee from '../../uni_modules/see-u-ui/components/see-marquee/see-marquee.vue'

describe('SeeMarquee (MP-WEIXIN)', () => {
  beforeEach(marqueeLayout)

  it('插槽更新和旧尺寸回调同一轮到达时仍会重测，尺寸稳定后停止查询', async () => {
    const content = ref('短')
    const requests: Array<(width: number) => void> = []
    mockMarqueeMeasure((respond) => requests.push(respond))
    const wrapper = mount(SeeMarquee, { slots: { default: () => content.value } })
    await nextTick()
    content.value = '这是更长的插槽内容'
    requests[0](100)
    await vi.advanceTimersByTimeAsync(50)
    expect(requests).toHaveLength(2)
    requests[1](350)
    await vi.advanceTimersByTimeAsync(50)
    const track = wrapper.get('.see-marquee__track').element as HTMLElement
    expect(track.style.animationDuration).toBe('7s')
    expect(track.style.animationPlayState).toBe('running')
    expect(requests).toHaveLength(3)
    requests[2](350)
    await vi.advanceTimersByTimeAsync(500)
    expect(requests).toHaveLength(3)
    wrapper.unmount()
  })

  it('插槽连续更新时，较慢的跨端测量仍可启动滚动', async () => {
    const content = ref('0')
    mockMarqueeMeasure((respond) => setTimeout(() => respond(350), 80))
    const wrapper = mount(SeeMarquee, { slots: { default: () => content.value } })
    await nextTick()
    for (let frame = 1; frame <= 10; frame++) {
      await vi.advanceTimersByTimeAsync(16)
      content.value = String(frame)
      await nextTick()
    }
    const track = wrapper.get('.see-marquee__track').element as HTMLElement
    expect(track.style.animationDuration).toBe('7s')
    expect(track.style.animationPlayState).toBe('running')
    wrapper.unmount()
    await vi.runAllTimersAsync()
  })

  it('仅插槽更新时重测，忽略乱序返回及卸载后的回调', async () => {
    const content = ref('短')
    const requests: Array<(width: number) => void> = []
    mockMarqueeMeasure((respond) => requests.push(respond))
    const wrapper = mount({
      render: () => h(SeeMarquee, { text: '默认内容' }, content.value ? { default: () => content.value } : {})
    })
    await nextTick()
    expect(requests).toHaveLength(1)
    content.value = '这是更长的插槽内容'
    await nextTick()
    await vi.advanceTimersByTimeAsync(50)
    expect(requests).toHaveLength(2)
    requests[1](350)
    await nextTick()
    requests[0](100)
    await vi.advanceTimersByTimeAsync(200)
    const track = wrapper.get('.see-marquee__track').element as HTMLElement
    expect(track.style.animationDuration).toBe('7s')
    expect(track.style.animationPlayState).toBe('running')
    expect(requests).toHaveLength(3)
    requests[2](350)
    await vi.advanceTimersByTimeAsync(200)
    expect(requests).toHaveLength(3)
    content.value = ''
    await nextTick()
    expect(wrapper.text()).toContain('默认内容')
    await vi.advanceTimersByTimeAsync(50)
    expect(requests).toHaveLength(4)
    requests[3](100)
    await nextTick()
    expect(wrapper.findAll('.see-marquee__item')).toHaveLength(1)
    content.value = '再更新一次'
    await nextTick()
    await vi.advanceTimersByTimeAsync(50)
    wrapper.unmount()
    requests[4](400)
    await vi.advanceTimersByTimeAsync(200)
    expect(requests).toHaveLength(5)
  })

  it('delay 后取消 paused 且 aria-live 为 polite', async () => {
    const wrapper = mountWithProps(SeeMarquee, { text: '跑马灯', isForceScroll: true, delay: 80 })
    await nextTick()
    expect(wrapper.classes()).toContain('see-marquee--paused')
    await vi.advanceTimersByTimeAsync(200)
    await nextTick()
    expect(wrapper.classes()).not.toContain('see-marquee--paused')
    expect(wrapper.attributes('aria-live')).toBe('polite')
    expect(wrapper.attributes('role')).toBe('marquee')
  })

  it('卸载后推进 delay/measure 定时器不抛错', async () => {
    const wrapper = mountWithProps(SeeMarquee, { text: '卸载', isForceScroll: true, delay: 120 })
    await nextTick()
    wrapper.unmount()
    expect(() => {
      vi.advanceTimersByTime(1000)
    }).not.toThrow()
  })

  it('text 变更后卸载可取消 measureTimer', async () => {
    const wrapper = mountWithProps(SeeMarquee, { text: '一', isForceScroll: true, delay: 0 })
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
    const wrapper = mountWithProps(SeeMarquee, { text: '暂停', isForceScroll: true, isPaused: true })
    await nextTick()
    expect(wrapper.classes()).toContain('see-marquee--paused')
    expect(wrapper.attributes('aria-live')).toBe('off')
  })
})
