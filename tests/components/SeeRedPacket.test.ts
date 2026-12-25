import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import SeeRedPacket from '../../uni_modules/see-u-ui/components/see-red-packet/see-red-packet.vue'

describe('SeeRedPacket', () => {
  it('renders unopened packet with sender, blessing and open button', () => {
    const wrapper = mount(SeeRedPacket, { props: { sender: 'SeeYouUI', expireText: '2026-12-31 前有效' } })
    expect(wrapper.find('.see-red-packet__sender').text()).toContain('SeeYouUI')
    expect(wrapper.find('.see-red-packet__blessing').text().length).toBeGreaterThan(0)
    expect(wrapper.find('.see-red-packet__open').exists()).toBe(true)
    expect(wrapper.find('.see-red-packet__amount').exists()).toBe(false)
    expect(wrapper.find('.see-red-packet__expire').text()).toBe('2026-12-31 前有效')
    expect(wrapper.classes()).toContain('see-red-packet--unopened')
    expect(wrapper.classes()).toContain('see-red-packet--red')
    expect((wrapper.vm as any).status).toBe('unopened')
    const custom = mount(SeeRedPacket, { props: { blessing: '新年快乐', openText: '拆' } })
    expect(custom.find('.see-red-packet__blessing').text()).toBe('新年快乐')
    expect(custom.find('.see-red-packet__open-text').text()).toBe('拆')
    expect(custom.find('.see-red-packet__sender').exists()).toBe(false)
    expect(custom.find('.see-red-packet__footer').exists()).toBe(false)
  })

  it('open button emits onOpen without onClick; card tap emits onClick', async () => {
    const wrapper = mount(SeeRedPacket, { props: { sender: 'A' } })
    await wrapper.find('.see-red-packet__open').trigger('tap')
    expect(wrapper.emitted('onOpen')).toHaveLength(1)
    expect(wrapper.emitted('onClick')).toBeUndefined()
    await wrapper.trigger('tap')
    expect(wrapper.emitted('onClick')).toHaveLength(1)
  })

  it('opened shows formatted amount and hides open button', async () => {
    const wrapper = mount(SeeRedPacket, { props: { status: 'opened', amount: 1234.5, theme: 'gold' } })
    expect(wrapper.find('.see-red-packet__open').exists()).toBe(false)
    expect(wrapper.find('.see-red-packet__amount-value').text()).toBe('¥1,234.50')
    expect(wrapper.classes()).toContain('see-red-packet--gold')
    expect((wrapper.vm as any).formattedAmount).toBe('¥1,234.50')
    await wrapper.trigger('tap')
    expect(wrapper.emitted('onClick')).toHaveLength(1)
    expect(wrapper.emitted('onOpen')).toBeUndefined()
    const usd = mount(SeeRedPacket, { props: { status: 'opened', amount: 8, currency: '$', decimals: 0 } })
    expect(usd.find('.see-red-packet__amount-value').text()).toBe('$8')
  })

  it('expired and empty show status text; unknown status and theme fall back', () => {
    for (const status of ['expired', 'empty'] as const) {
      const wrapper = mount(SeeRedPacket, { props: { status } })
      expect(wrapper.classes()).toContain('see-red-packet--' + status)
      expect(wrapper.find('.see-red-packet__open').exists()).toBe(false)
      expect(wrapper.find('.see-red-packet__status').text().length).toBeGreaterThan(0)
    }
    const unknown = mount(SeeRedPacket, { props: { status: 'weird' as any, theme: 'blue' as any } })
    expect(unknown.classes()).toContain('see-red-packet--unopened')
    expect(unknown.classes()).toContain('see-red-packet--red')
    expect((unknown.vm as any).status).toBe('unopened')
  })

  it('disabled blocks click and open', async () => {
    const wrapper = mount(SeeRedPacket, { props: { isDisabled: true } })
    expect(wrapper.classes()).toContain('see-red-packet--disabled')
    expect(wrapper.find('.see-red-packet__open').attributes('aria-disabled')).toBe('true')
    await wrapper.trigger('tap')
    await wrapper.find('.see-red-packet__open').trigger('tap')
    expect(wrapper.emitted('onClick')).toBeUndefined()
    expect(wrapper.emitted('onOpen')).toBeUndefined()
  })

  it('uses custom aria label, otherwise joins sender, blessing and status', () => {
    const custom = mount(SeeRedPacket, { props: { ariaLabel: '节日红包' } })
    expect(custom.attributes('aria-label')).toBe('节日红包')
    const auto = mount(SeeRedPacket, { props: { sender: 'SeeYouUI', status: 'opened', amount: 6.6 } })
    const label = auto.attributes('aria-label') || ''
    expect(label).toContain('SeeYouUI')
    expect(label).toContain('¥6.60')
  })
})
