import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import SeeFlashSale from '../../uni_modules/see-u-ui/components/see-flash-sale/see-flash-sale.vue'

const base = { title: '无线蓝牙耳机', price: 99, originPrice: 299, sold: 68, total: 100, timeText: '距结束 01:23:45' }

describe('SeeFlashSale', () => {
  it('renders title, prices, progress and time text', () => {
    const wrapper = mount(SeeFlashSale, { props: base })
    expect(wrapper.find('.see-flash-sale__title').text()).toBe('无线蓝牙耳机')
    expect(wrapper.find('.see-flash-sale__price').text()).toBe('¥99.00')
    expect(wrapper.find('.see-flash-sale__origin').text()).toBe('¥299.00')
    expect(wrapper.find('.see-flash-sale__time').text()).toBe('距结束 01:23:45')
    expect(wrapper.find('.see-flash-sale__sold').text()).toContain('68')
    expect(wrapper.find('.see-flash-sale__bar').attributes('style')).toContain('width: 68%')
    expect(wrapper.find('.see-flash-sale__track').attributes('aria-valuenow')).toBe('68')
    expect(wrapper.find('.see-flash-sale__image--placeholder').exists()).toBe(true)
    expect(wrapper.classes()).toContain('see-flash-sale--ongoing')
    expect((wrapper.vm as any).percent).toBe(68)
    expect((wrapper.vm as any).formattedPrice).toBe('¥99.00')
    const img = mount(SeeFlashSale, { props: { ...base, image: '/static/a.png', originPrice: 0 } })
    expect(img.find('.see-flash-sale__image--placeholder').exists()).toBe(false)
    expect(img.find('.see-flash-sale__origin').exists()).toBe(false)
  })

  it('clamps progress and handles zero total', () => {
    const over = mount(SeeFlashSale, { props: { ...base, sold: 150 } })
    expect((over.vm as any).percent).toBe(100)
    const neg = mount(SeeFlashSale, { props: { ...base, sold: -5 } })
    expect((neg.vm as any).percent).toBe(0)
    const zero = mount(SeeFlashSale, { props: { ...base, total: 0 } })
    expect((zero.vm as any).percent).toBe(0)
    const zeroSoldout = mount(SeeFlashSale, { props: { ...base, total: 0, status: 'soldout' } })
    expect((zeroSoldout.vm as any).percent).toBe(100)
    const hidden = mount(SeeFlashSale, { props: { ...base, isShowProgress: false } })
    expect(hidden.find('.see-flash-sale__progress').exists()).toBe(false)
  })

  it('buy button emits onBuy without onClick; card tap emits onClick', async () => {
    const wrapper = mount(SeeFlashSale, { props: base })
    await wrapper.find('.see-flash-sale__button').trigger('tap')
    expect(wrapper.emitted('onBuy')).toHaveLength(1)
    expect(wrapper.emitted('onClick')).toBeUndefined()
    await wrapper.trigger('tap')
    expect(wrapper.emitted('onClick')).toHaveLength(1)
  })

  it('upcoming, soldout and ended buttons are inactive; unknown status falls back', async () => {
    for (const status of ['upcoming', 'soldout', 'ended'] as const) {
      const wrapper = mount(SeeFlashSale, { props: { ...base, status } })
      expect(wrapper.classes()).toContain('see-flash-sale--' + status)
      expect(wrapper.find('.see-flash-sale__button').classes()).toContain('see-flash-sale__button--inactive')
      expect(wrapper.find('.see-flash-sale__button').attributes('aria-disabled')).toBe('true')
      await wrapper.find('.see-flash-sale__button').trigger('tap')
      expect(wrapper.emitted('onBuy')).toBeUndefined()
      await wrapper.trigger('tap')
      expect(wrapper.emitted('onClick')).toHaveLength(1)
      expect((wrapper.vm as any).status).toBe(status)
    }
    const custom = mount(SeeFlashSale, { props: { ...base, status: 'upcoming', buttonText: '提醒我' } })
    expect(custom.find('.see-flash-sale__button-text').text()).toBe('提醒我')
    const unknown = mount(SeeFlashSale, { props: { ...base, status: 'weird' as any } })
    expect(unknown.classes()).toContain('see-flash-sale--ongoing')
    expect((unknown.vm as any).status).toBe('ongoing')
  })

  it('disabled blocks click and buy; custom currency and aria label', async () => {
    const wrapper = mount(SeeFlashSale, { props: { ...base, isDisabled: true } })
    expect(wrapper.classes()).toContain('see-flash-sale--disabled')
    await wrapper.trigger('tap')
    await wrapper.find('.see-flash-sale__button').trigger('tap')
    expect(wrapper.emitted('onClick')).toBeUndefined()
    expect(wrapper.emitted('onBuy')).toBeUndefined()
    const usd = mount(SeeFlashSale, { props: { ...base, price: 1234, currency: '$', decimals: 0, ariaLabel: '秒杀商品' } })
    expect(usd.find('.see-flash-sale__price').text()).toBe('$1,234')
    expect(usd.attributes('aria-label')).toBe('秒杀商品')
    const auto = mount(SeeFlashSale, { props: base })
    expect(auto.attributes('aria-label')).toContain('无线蓝牙耳机')
    expect(auto.attributes('aria-label')).toContain('¥99.00')
  })
})
