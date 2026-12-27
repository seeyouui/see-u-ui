import { describe, it, expect, vi } from 'vitest'
import { flushPromises } from '@vue/test-utils'
import { mountWithProps } from '../mountWithProps'
import SeeStatistic from '../../uni_modules/see-u-ui/components/see-statistic/see-statistic.vue'

describe('SeeStatistic', () => {
  it('renders title and formatted value with group separator', () => {
    const wrapper = mountWithProps(SeeStatistic, { title: '活跃用户', value: 112893 })
    expect(wrapper.text()).toContain('活跃用户')
    expect(wrapper.text()).toContain('112,893')
    expect(wrapper.attributes('role')).toBe('group')
  })

  it('supports prefix, suffix and precision', () => {
    const wrapper = mountWithProps(SeeStatistic, { title: '成交额', value: 268500.56, prefix: '¥', precision: 2, suffix: '元' })
    const text = wrapper.text()
    expect(text).toContain('¥')
    expect(text).toContain('268,500.56')
    expect(text).toContain('元')
  })

  it('shows trend up/down with text', () => {
    const up = mountWithProps(SeeStatistic, { value: 100, trend: 'up', trendText: '12.5%' })
    expect(up.find('.see-statistic__trend--up').exists()).toBe(true)
    expect(up.text()).toContain('12.5%')
    expect(up.text()).toContain('↑')

    const down = mountWithProps(SeeStatistic, { value: 100, trend: 'down', trendText: '3%' })
    expect(down.find('.see-statistic__trend--down').exists()).toBe(true)
    expect(down.text()).toContain('↓')
  })

  it('applies size and align classes', () => {
    const wrapper = mountWithProps(SeeStatistic, { value: 1, size: 'large', align: 'center' })
    expect(wrapper.classes()).toContain('see-statistic--large')
    expect(wrapper.classes()).toContain('see-statistic--center')
  })

  it('emits onClick with numeric value', async () => {
    const wrapper = mountWithProps(SeeStatistic, { value: '19.5' })
    await wrapper.trigger('tap')
    expect(wrapper.emitted('onClick')?.[0]?.[0]).toEqual({ value: 19.5 })
  })

  it('builds aria-label from title/value/trend', () => {
    const wrapper = mountWithProps(SeeStatistic, { title: '访客', value: 1000, trend: 'up', trendText: '10%', description: '较昨日' })
    const label = wrapper.attributes('aria-label') || ''
    expect(label.includes('访客')).toBe(true)
    expect(label.includes('1,000')).toBe(true)
    expect(label.includes('10%')).toBe(true)
  })

  it('exposes restart when animate enabled', async () => {
    vi.useFakeTimers()
    const wrapper = mountWithProps(SeeStatistic, { value: 100, isAnimate: true, duration: 100, startValue: 0 })
    await flushPromises()
    const exposed = wrapper.vm as unknown as { restart: () => void }
    expect(typeof exposed.restart).toBe('function')
    exposed.restart()
    vi.advanceTimersByTime(200)
    await flushPromises()
    vi.useRealTimers()
  })
})
