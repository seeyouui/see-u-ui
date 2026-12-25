import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import SeeGroupBuy from '../../uni_modules/see-u-ui/components/see-group-buy/see-group-buy.vue'

const base = { title: '坚果礼盒', price: 59, originPrice: 99, groupSize: 3, joined: 2, timeText: '剩余 02:10:00' }

describe('SeeGroupBuy', () => {
  it('renders title, prices, size, remaining and time text', () => {
    const wrapper = mount(SeeGroupBuy, { props: base })
    expect(wrapper.find('.see-group-buy__title').text()).toBe('坚果礼盒')
    expect(wrapper.find('.see-group-buy__price').text()).toBe('¥59.00')
    expect(wrapper.find('.see-group-buy__origin').text()).toBe('¥99.00')
    expect(wrapper.find('.see-group-buy__time').text()).toBe('剩余 02:10:00')
    expect(wrapper.find('.see-group-buy__badge').text()).toContain('3')
    expect(wrapper.find('.see-group-buy__need').text()).toContain('1')
    expect(wrapper.find('.see-group-buy__image--placeholder').exists()).toBe(true)
    expect(wrapper.classes()).toContain('see-group-buy--ongoing')
    expect((wrapper.vm as any).remaining).toBe(1)
    expect((wrapper.vm as any).formattedPrice).toBe('¥59.00')
    const slots = wrapper.findAll('.see-group-buy__avatar')
    expect(slots).toHaveLength(3)
    expect(wrapper.findAll('.see-group-buy__avatar--empty')).toHaveLength(1)
    const img = mount(SeeGroupBuy, { props: { ...base, image: '/static/a.png', originPrice: 0 } })
    expect(img.find('.see-group-buy__image--placeholder').exists()).toBe(false)
    expect(img.find('.see-group-buy__origin').exists()).toBe(false)
  })

  it('clamps counts, caps avatar slots and handles invalid numbers', () => {
    const over = mount(SeeGroupBuy, { props: { ...base, joined: 9 } })
    expect((over.vm as any).remaining).toBe(0)
    const neg = mount(SeeGroupBuy, { props: { ...base, joined: -3 } })
    expect((neg.vm as any).remaining).toBe(3)
    const bad = mount(SeeGroupBuy, { props: { ...base, joined: Number.NaN, groupSize: Number.POSITIVE_INFINITY } })
    expect((bad.vm as any).remaining).toBe(1)
    const zeroSize = mount(SeeGroupBuy, { props: { ...base, groupSize: 0, joined: 0 } })
    expect(zeroSize.find('.see-group-buy__badge').text()).toContain('1')
    const big = mount(SeeGroupBuy, { props: { ...base, groupSize: 10, joined: 7, avatars: ['/a.png', '/b.png'] } })
    expect(big.findAll('.see-group-buy__avatar')).toHaveLength(5)
    expect(big.findAll('.see-group-buy__avatar-img')).toHaveLength(2)
    const hidden = mount(SeeGroupBuy, { props: { ...base, isShowAvatars: false } })
    expect(hidden.find('.see-group-buy__avatars').exists()).toBe(false)
    const notArray = mount(SeeGroupBuy, { props: { ...base, avatars: 'x' as any } })
    expect(notArray.findAll('.see-group-buy__avatar-img')).toHaveLength(0)
  })

  it('join button emits onJoin without onClick; card tap emits onClick', async () => {
    const wrapper = mount(SeeGroupBuy, { props: base })
    await wrapper.find('.see-group-buy__button').trigger('tap')
    expect(wrapper.emitted('onJoin')).toHaveLength(1)
    expect(wrapper.emitted('onClick')).toBeUndefined()
    await wrapper.trigger('tap')
    expect(wrapper.emitted('onClick')).toHaveLength(1)
  })

  it('success, failed and ended buttons are inactive; unknown status falls back', async () => {
    for (const status of ['success', 'failed', 'ended'] as const) {
      const wrapper = mount(SeeGroupBuy, { props: { ...base, status } })
      expect(wrapper.classes()).toContain('see-group-buy--' + status)
      expect(wrapper.find('.see-group-buy__button').classes()).toContain('see-group-buy__button--inactive')
      expect(wrapper.find('.see-group-buy__button').attributes('aria-disabled')).toBe('true')
      await wrapper.find('.see-group-buy__button').trigger('tap')
      expect(wrapper.emitted('onJoin')).toBeUndefined()
      await wrapper.trigger('tap')
      expect(wrapper.emitted('onClick')).toHaveLength(1)
      expect((wrapper.vm as any).status).toBe(status)
    }
    const success = mount(SeeGroupBuy, { props: { ...base, status: 'success', joined: 1 } })
    expect((success.vm as any).remaining).toBe(0)
    const custom = mount(SeeGroupBuy, { props: { ...base, status: 'success', buttonText: '再开一团' } })
    expect(custom.find('.see-group-buy__button-text').text()).toBe('再开一团')
    const unknown = mount(SeeGroupBuy, { props: { ...base, status: 'weird' as any } })
    expect(unknown.classes()).toContain('see-group-buy--ongoing')
    expect((unknown.vm as any).status).toBe('ongoing')
  })

  it('disabled blocks click and join; custom currency, decimals and aria label', async () => {
    const wrapper = mount(SeeGroupBuy, { props: { ...base, isDisabled: true } })
    expect(wrapper.classes()).toContain('see-group-buy--disabled')
    await wrapper.trigger('tap')
    await wrapper.find('.see-group-buy__button').trigger('tap')
    expect(wrapper.emitted('onClick')).toBeUndefined()
    expect(wrapper.emitted('onJoin')).toBeUndefined()
    const usd = mount(SeeGroupBuy, { props: { ...base, price: 1234, currency: '$', decimals: 9, ariaLabel: '拼团商品' } })
    expect(usd.find('.see-group-buy__price').text()).toBe('$1,234.0000')
    expect(usd.attributes('aria-label')).toBe('拼团商品')
    const nan = mount(SeeGroupBuy, { props: { ...base, price: Number.NaN, decimals: Number.NaN } })
    expect(nan.find('.see-group-buy__price').text()).toBe('¥0')
    const auto = mount(SeeGroupBuy, { props: base })
    expect(auto.attributes('aria-label')).toContain('坚果礼盒')
    expect(auto.attributes('aria-label')).toContain('¥59.00')
  })
})
