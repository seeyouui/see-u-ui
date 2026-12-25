import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import SeeGiftCard from '../../uni_modules/see-u-ui/components/see-gift-card/see-gift-card.vue'

describe('SeeGiftCard', () => {
  it('renders title, masked card number, balance, face value and expiry', () => {
    const wrapper = mount(SeeGiftCard, {
      props: {
        title: 'See 礼品卡',
        cardNo: '6228 0000 1234 5678',
        balance: 1234.5,
        faceValue: 2000,
        expireText: '有效期至 2027-12-31'
      }
    })
    expect(wrapper.find('.see-gift-card__title').text()).toBe('See 礼品卡')
    expect(wrapper.find('.see-gift-card__no').text()).toBe('6228 **** **** 5678')
    expect(wrapper.find('.see-gift-card__balance-value').text()).toBe('¥1,234.50')
    expect(wrapper.find('.see-gift-card__face').text()).toContain('¥2,000.00')
    expect(wrapper.find('.see-gift-card__expire').text()).toBe('有效期至 2027-12-31')
    expect(wrapper.classes()).toContain('see-gift-card--red')
    expect((wrapper.vm as any).displayCardNo).toBe('6228 **** **** 5678')
    expect((wrapper.vm as any).formattedBalance).toBe('¥1,234.50')
  })

  it('shows full grouped card number when not masked, custom currency and decimals', () => {
    const wrapper = mount(SeeGiftCard, {
      props: { cardNo: '6228000012345678', isMasked: false, balance: 88, currency: '$', decimals: 0 }
    })
    expect(wrapper.find('.see-gift-card__no').text()).toBe('6228 0000 1234 5678')
    expect(wrapper.find('.see-gift-card__balance-value').text()).toBe('$88')
    expect(wrapper.find('.see-gift-card__face').exists()).toBe(false)
    expect(wrapper.find('.see-gift-card__title').text().length).toBeGreaterThan(0)
    const short = mount(SeeGiftCard, { props: { cardNo: '12345678' } })
    expect(short.find('.see-gift-card__no').text()).toBe('1234 5678')
  })

  it('use button emits onUse without onClick; hidden when used or expired', async () => {
    const wrapper = mount(SeeGiftCard, { props: { useText: '立即使用' } })
    expect(wrapper.find('.see-gift-card__use-text').text()).toBe('立即使用')
    await wrapper.find('.see-gift-card__use').trigger('tap')
    expect(wrapper.emitted('onUse')).toHaveLength(1)
    expect(wrapper.emitted('onClick')).toBeUndefined()
    await wrapper.trigger('tap')
    expect(wrapper.emitted('onClick')).toHaveLength(1)
    const used = mount(SeeGiftCard, { props: { status: 'used', theme: 'blue' } })
    expect(used.find('.see-gift-card__use').exists()).toBe(false)
    expect(used.classes()).toContain('see-gift-card--inactive')
    expect(used.classes()).toContain('see-gift-card--blue')
    const expired = mount(SeeGiftCard, { props: { status: 'expired', statusText: '已失效' } })
    expect(expired.find('.see-gift-card__status').text()).toBe('已失效')
    expect((expired.vm as any).statusLabel).toBe('已失效')
  })

  it('disabled blocks click and use; unknown theme and status fall back', async () => {
    const wrapper = mount(SeeGiftCard, { props: { isDisabled: true } })
    expect(wrapper.classes()).toContain('see-gift-card--disabled')
    await wrapper.trigger('tap')
    await wrapper.find('.see-gift-card__use').trigger('tap')
    expect(wrapper.emitted('onClick')).toBeUndefined()
    expect(wrapper.emitted('onUse')).toBeUndefined()
    const unknown = mount(SeeGiftCard, { props: { theme: 'neon' as any, status: 'weird' as any, isUsable: false } })
    expect(unknown.classes()).toContain('see-gift-card--red')
    expect(unknown.classes()).not.toContain('see-gift-card--inactive')
    expect(unknown.find('.see-gift-card__use').exists()).toBe(false)
  })
})
