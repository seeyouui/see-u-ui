import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import { setupCardChecks } from './cardChecks'
import SeeWarrantyCard from '../../uni_modules/see-u-ui/components/see-warranty-card/see-warranty-card.vue'

const base = {
  name: 'See 智能手表 S2',
  warrantyNo: 'WR202612250001',
  startDate: '2026-01-01',
  endDate: '2027-12-31',
  remainingDays: 365,
  totalDays: 730,
  coverage: '整机保修，非人为损坏免费维修'
}

const { expectDisabledAction, expectCopy, expectAria } = setupCardChecks('see-warranty-card', (props) =>
  mount(SeeWarrantyCard, { props: { ...base, ...props } })
)

describe('SeeWarrantyCard', () => {
  it('renders product, warranty no, period, progress and coverage', () => {
    const wrapper = mount(SeeWarrantyCard, { props: base })
    expect(wrapper.find('.see-warranty-card__name').text()).toBe('See 智能手表 S2')
    expect(wrapper.find('.see-warranty-card__no').text()).toBe('Warranty No. WR202612250001')
    expect(wrapper.find('.see-warranty-card__coverage').text()).toBe('整机保修，非人为损坏免费维修')
    const dates = wrapper.findAll('.see-warranty-card__date-text').map((n) => n.text())
    expect(dates).toEqual(['2026-01-01', '2027-12-31'])
    expect(wrapper.find('.see-warranty-card__remaining').text()).toBe('365 day(s) left')
    expect(wrapper.find('.see-warranty-card__bar').attributes('style')).toContain('width: 50%')
    expect(wrapper.find('.see-warranty-card__image').exists()).toBe(false)
    expect(wrapper.classes()).toContain('see-warranty-card--active')
    expect(wrapper.find('.see-warranty-card__status').text()).toBe('Active')
    expect(wrapper.find('.see-warranty-card__button-text').text()).toBe('Request service')
    const vm = wrapper.vm as any
    expect(vm.status).toBe('active')
    expect(vm.remainingDays).toBe(365)
    expect(vm.percent).toBe(50)
  })

  it('hides optional fields and shows image', () => {
    const wrapper = mount(SeeWarrantyCard, { props: { name: 'See 耳机' } })
    expect(wrapper.find('.see-warranty-card__no-row').exists()).toBe(false)
    expect(wrapper.find('.see-warranty-card__coverage').exists()).toBe(false)
    expect(wrapper.find('.see-warranty-card__period').exists()).toBe(false)
    expect(wrapper.find('.see-warranty-card__progress').exists()).toBe(false)
    const img = mount(SeeWarrantyCard, { props: { ...base, image: 'https://www.seeuui.cn/logo.png' } })
    expect(img.find('.see-warranty-card__image').exists()).toBe(true)
    const endOnly = mount(SeeWarrantyCard, { props: { ...base, startDate: '' } })
    expect(endOnly.find('.see-warranty-card__period').exists()).toBe(true)
  })

  it('normalizes remaining days, total days and percent', () => {
    const vm = (props: Record<string, any>) => mount(SeeWarrantyCard, { props: { ...base, ...props } }).vm as any
    expect(vm({ remainingDays: 10.9 }).remainingDays).toBe(10)
    expect(vm({ remainingDays: '30' }).remainingDays).toBe(30)
    expect(vm({ remainingDays: -5 }).remainingDays).toBe(0)
    expect(vm({ remainingDays: Number.NaN }).remainingDays).toBe(0)
    expect(vm({ remainingDays: Number.POSITIVE_INFINITY }).remainingDays).toBe(0)
    expect(vm({ remainingDays: 900 }).remainingDays).toBe(730)
    expect(vm({ remainingDays: 900 }).percent).toBe(0)
    expect(vm({ remainingDays: 0 }).percent).toBe(100)
    expect(vm({ remainingDays: 1, totalDays: 3 }).percent).toBe(67)
    expect(vm({ totalDays: 0 }).percent).toBe(0)
    expect(vm({ totalDays: Number.NaN }).percent).toBe(0)
    expect(vm({ totalDays: -3, remainingDays: 5 }).remainingDays).toBe(5)
    expect(vm({ totalDays: '100', remainingDays: 25 }).percent).toBe(75)
    const hidden = mount(SeeWarrantyCard, { props: { ...base, totalDays: 2.5, remainingDays: 1 } })
    expect(hidden.find('.see-warranty-card__bar').attributes('style')).toContain('width: 50%')
    expect(
      mount(SeeWarrantyCard, { props: { ...base, totalDays: 0.5 } })
        .find('.see-warranty-card__progress')
        .exists()
    ).toBe(false)
  })

  it('copies warranty no and emits onCopy on success only', async () => {
    await expectCopy('WR202612250001', '复制单号')
  })

  it('action button emits status without onClick; card tap emits onClick', async () => {
    const wrapper = mount(SeeWarrantyCard, { props: base })
    await wrapper.find('.see-warranty-card__button').trigger('tap')
    expect(wrapper.emitted('onAction')).toEqual([['active']])
    expect(wrapper.emitted('onClick')).toBeUndefined()
    await wrapper.trigger('tap')
    expect(wrapper.emitted('onClick')).toHaveLength(1)
    const statuses = ['active', 'expiring', 'expired', 'claimed'] as const
    const buttons = ['Request service', 'Renew', 'Buy again', 'View progress']
    const texts = statuses.map((status, i) => {
      const w = mount(SeeWarrantyCard, { props: { ...base, status } })
      expect(w.classes()).toContain('see-warranty-card--' + status)
      expect(w.find('.see-warranty-card__button-text').text()).toBe(buttons[i])
      return w.find('.see-warranty-card__status').text()
    })
    expect(new Set(texts).size).toBe(4)
    const expired = mount(SeeWarrantyCard, { props: { ...base, status: 'expired' } })
    await expired.find('.see-warranty-card__button').trigger('tap')
    expect(expired.emitted('onAction')).toEqual([['expired']])
  })

  it('unknown status falls back; hidden button, disabled and aria label', async () => {
    const unknown = mount(SeeWarrantyCard, { props: { ...base, status: 'weird' as any } })
    expect(unknown.classes()).toContain('see-warranty-card--active')
    expect((unknown.vm as any).status).toBe('active')
    const custom = mount(SeeWarrantyCard, { props: { ...base, buttonText: '联系客服' } })
    expect(custom.find('.see-warranty-card__button-text').text()).toBe('联系客服')
    const hidden = mount(SeeWarrantyCard, { props: { ...base, isShowButton: false } })
    expect(hidden.find('.see-warranty-card__button').exists()).toBe(false)
    await expectDisabledAction()
    expectAria('我的保修卡', 'Warranty See 智能手表 S2 WR202612250001 Active')
  })
})
