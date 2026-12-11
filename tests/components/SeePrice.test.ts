import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import SeePrice from '../../uni_modules/see-u-ui/components/see-price/see-price.vue'

describe('SeePrice', () => {
  it('renders currency and integer/decimal parts', () => {
    const wrapper = mount(SeePrice, { props: { price: 12800, decimals: 2 } })
    expect(wrapper.text()).toContain('¥')
    expect(wrapper.text()).toContain('12,800')
    expect(wrapper.text()).toContain('00')
    expect(wrapper.attributes('role')).toBe('text')
  })

  it('shows origin price with strike style class', () => {
    const wrapper = mount(SeePrice, { props: { price: 99.9, originPrice: 199 } })
    expect(wrapper.find('.see-price__origin').exists()).toBe(true)
    expect(wrapper.find('.see-price__origin').text()).toContain('199')
  })

  it('supports currency after and custom symbol', () => {
    const wrapper = mount(SeePrice, {
      props: { price: 12.5, currency: '$', currencyPosition: 'after', isThousands: false }
    })
    const text = wrapper.text()
    expect(text.indexOf('12')).toBeLessThan(text.lastIndexOf('$'))
  })

  it('applies size class', () => {
    const wrapper = mount(SeePrice, { props: { price: 1, size: 'large' } })
    expect(wrapper.classes()).toContain('see-price--large')
  })

  it('emits onClick with numeric payload', async () => {
    const wrapper = mount(SeePrice, { props: { price: '19.9', originPrice: '29.9' } })
    await wrapper.trigger('tap')
    expect(wrapper.emitted('onClick')?.[0]?.[0]).toEqual({ price: 19.9, originPrice: 29.9 })
  })

  it('builds aria-label automatically', () => {
    const wrapper = mount(SeePrice, { props: { price: 10, originPrice: 20 } })
    const label = wrapper.attributes('aria-label') || ''
    expect(label.includes('10')).toBe(true)
    expect(label.includes('20')).toBe(true)
  })
})
