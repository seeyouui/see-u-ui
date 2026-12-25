import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mount } from '@vue/test-utils'
import SeeTicketCard from '../../uni_modules/see-u-ui/components/see-ticket-card/see-ticket-card.vue'

const base = {
  title: '星际穿越 重映',
  subtitle: 'IMAX 3D',
  time: '2026-12-31 19:30',
  venue: '万达影城 3 号厅',
  seat: '6 排 8 座',
  code: 'TK20261231001'
}

describe('SeeTicketCard', () => {
  beforeEach(() => {
    vi.mocked((globalThis as any).uni.setClipboardData).mockClear()
  })

  it('renders title, info rows and grouped code', () => {
    const wrapper = mount(SeeTicketCard, { props: base })
    expect(wrapper.find('.see-ticket-card__title').text()).toBe('星际穿越 重映')
    expect(wrapper.find('.see-ticket-card__subtitle').text()).toBe('IMAX 3D')
    expect(wrapper.findAll('.see-ticket-card__row')).toHaveLength(3)
    expect(wrapper.find('.see-ticket-card__code-value').text()).toBe('TK20 2612 3100 1')
    expect(wrapper.classes()).toContain('see-ticket-card--unused')
    expect(wrapper.classes()).toContain('see-ticket-card--primary')
    expect(wrapper.find('.see-ticket-card__status').text().length).toBeGreaterThan(0)
    expect((wrapper.vm as any).formattedCode).toBe('TK20 2612 3100 1')
    const minimal = mount(SeeTicketCard, { props: { title: '仅标题' } })
    expect(minimal.find('.see-ticket-card__info').exists()).toBe(false)
    expect(minimal.find('.see-ticket-card__code').exists()).toBe(false)
    expect(minimal.find('.see-ticket-card__subtitle').exists()).toBe(false)
  })

  it('copy writes the raw code and emits onCopy without onClick', async () => {
    const wrapper = mount(SeeTicketCard, { props: base })
    await wrapper.find('.see-ticket-card__copy').trigger('tap')
    expect((globalThis as any).uni.setClipboardData).toHaveBeenCalledWith(expect.objectContaining({ data: 'TK20261231001' }))
    expect(wrapper.emitted('onCopy')).toEqual([['TK20261231001']])
    expect(wrapper.emitted('onClick')).toBeUndefined()
    const noCopy = mount(SeeTicketCard, { props: { ...base, isCopyable: false } })
    expect(noCopy.find('.see-ticket-card__copy').exists()).toBe(false)
    ;(wrapper.vm as any).copy()
    expect(wrapper.emitted('onCopy')).toHaveLength(2)
  })

  it('action button emits onAction without onClick; card tap emits onClick', async () => {
    const wrapper = mount(SeeTicketCard, { props: { ...base, actionText: '立即使用' } })
    expect(wrapper.find('.see-ticket-card__action-text').text()).toBe('立即使用')
    await wrapper.find('.see-ticket-card__action').trigger('tap')
    expect(wrapper.emitted('onAction')).toHaveLength(1)
    expect(wrapper.emitted('onClick')).toBeUndefined()
    await wrapper.trigger('tap')
    expect(wrapper.emitted('onClick')).toHaveLength(1)
    const hidden = mount(SeeTicketCard, { props: { ...base, isActionable: false } })
    expect(hidden.find('.see-ticket-card__action').exists()).toBe(false)
  })

  it('used, expired and refunded hide the action; unknown status falls back', () => {
    for (const status of ['used', 'expired', 'refunded'] as const) {
      const wrapper = mount(SeeTicketCard, { props: { ...base, status } })
      expect(wrapper.classes()).toContain('see-ticket-card--' + status)
      expect(wrapper.find('.see-ticket-card__action').exists()).toBe(false)
      expect((wrapper.vm as any).status).toBe(status)
    }
    const unknown = mount(SeeTicketCard, { props: { ...base, status: 'weird' as any, theme: 'neon' as any } })
    expect(unknown.classes()).toContain('see-ticket-card--unused')
    expect(unknown.classes()).toContain('see-ticket-card--primary')
    expect((unknown.vm as any).status).toBe('unused')
    const dark = mount(SeeTicketCard, { props: { ...base, theme: 'dark' } })
    expect(dark.classes()).toContain('see-ticket-card--dark')
    const orange = mount(SeeTicketCard, { props: { ...base, theme: 'orange' } })
    expect(orange.classes()).toContain('see-ticket-card--orange')
  })

  it('disabled blocks click, action and copy', async () => {
    const wrapper = mount(SeeTicketCard, { props: { ...base, isDisabled: true } })
    expect(wrapper.classes()).toContain('see-ticket-card--disabled')
    await wrapper.trigger('tap')
    await wrapper.find('.see-ticket-card__action').trigger('tap')
    await wrapper.find('.see-ticket-card__copy').trigger('tap')
    expect(wrapper.emitted('onClick')).toBeUndefined()
    expect(wrapper.emitted('onAction')).toBeUndefined()
    expect(wrapper.emitted('onCopy')).toBeUndefined()
    expect((globalThis as any).uni.setClipboardData).not.toHaveBeenCalled()
  })

  it('uses custom aria label when provided', () => {
    const wrapper = mount(SeeTicketCard, { props: { ...base, ariaLabel: '电影票' } })
    expect(wrapper.attributes('aria-label')).toBe('电影票')
    const auto = mount(SeeTicketCard, { props: base })
    expect(auto.attributes('aria-label')).toContain('星际穿越 重映')
  })
})
