import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import { setupCardChecks } from './cardChecks'
import SeePrescriptionCard from '../../uni_modules/see-u-ui/components/see-prescription-card/see-prescription-card.vue'

const base = {
  title: '上呼吸道感染',
  department: '呼吸内科',
  prescriptionNo: 'RX20261225001',
  patientName: '张三',
  doctorName: '李医生',
  issueDate: '2026-12-25',
  expiryDate: '2026-12-28',
  medicationSummary: '阿莫西林胶囊 等',
  itemCount: 3,
  amount: 86.5,
  status: 'approved' as const
}

const { expectDisabledActions, expectCopy, expectAria } = setupCardChecks('see-prescription-card', (props) =>
  mount(SeePrescriptionCard, { props: { ...base, ...props } })
)

const buttonsOf = (wrapper: ReturnType<typeof mount>) => wrapper.findAll('.see-prescription-card__button-text').map((n) => n.text())

describe('SeePrescriptionCard', () => {
  it('renders title, department, number, patient, doctor, dates, medication, count and amount', () => {
    const wrapper = mount(SeePrescriptionCard, { props: base })
    expect(wrapper.find('.see-prescription-card__title').text()).toBe('上呼吸道感染')
    expect(wrapper.find('.see-prescription-card__department').text()).toBe('呼吸内科')
    expect(wrapper.find('.see-prescription-card__no').text()).toBe('Prescription No. RX20261225001')
    expect(wrapper.find('.see-prescription-card__patient .see-prescription-card__meta-text').text()).toBe('张三')
    expect(wrapper.find('.see-prescription-card__doctor .see-prescription-card__meta-text').text()).toBe('李医生')
    expect(wrapper.find('.see-prescription-card__issue .see-prescription-card__meta-text').text()).toBe('2026-12-25')
    expect(wrapper.find('.see-prescription-card__expiry .see-prescription-card__meta-text').text()).toBe('2026-12-28')
    expect(wrapper.find('.see-prescription-card__medication-summary').text()).toBe('阿莫西林胶囊 等')
    expect(wrapper.find('.see-prescription-card__item-count').text()).toBe('3 items')
    expect(wrapper.find('.see-prescription-card__amount-text').text()).toBe('¥86.50')
    expect(wrapper.classes()).toContain('see-prescription-card--approved')
    expect(wrapper.find('.see-prescription-card__status').text()).toBe('Approved')
    expect(buttonsOf(wrapper)).toEqual(['Buy / dispense'])
    expect((wrapper.vm as any).status).toBe('approved')
  })

  it('formats amount and item count and hides optional fields', () => {
    const str = mount(SeePrescriptionCard, { props: { ...base, amount: '12.5', itemCount: '2' } })
    expect(str.find('.see-prescription-card__amount-text').text()).toBe('¥12.50')
    expect(str.find('.see-prescription-card__item-count').text()).toBe('2 items')
    const dollar = mount(SeePrescriptionCard, { props: { ...base, amount: '12.5', currency: '$' } })
    expect(dollar.find('.see-prescription-card__amount-text').text()).toBe('$12.50')
    const text = mount(SeePrescriptionCard, { props: { ...base, amount: '医保结算', itemCount: '若干' } })
    expect(text.find('.see-prescription-card__amount-text').text()).toBe('医保结算')
    expect(text.find('.see-prescription-card__item-count').text()).toBe('若干')
    const frac = mount(SeePrescriptionCard, { props: { ...base, itemCount: 2.8 } })
    expect(frac.find('.see-prescription-card__item-count').text()).toBe('2 items')
    const zero = mount(SeePrescriptionCard, { props: { ...base, amount: 0, itemCount: 0 } })
    expect(zero.find('.see-prescription-card__amount-text').text()).toBe('¥0.00')
    expect(zero.find('.see-prescription-card__item-count').text()).toBe('0 items')
    for (const bad of ['', -1, Number.NaN, Number.POSITIVE_INFINITY]) {
      const w = mount(SeePrescriptionCard, { props: { ...base, amount: bad, itemCount: bad } })
      expect(w.find('.see-prescription-card__amount').exists()).toBe(false)
      expect(w.find('.see-prescription-card__item-count').exists()).toBe(false)
    }
    const empty = mount(SeePrescriptionCard, { props: { title: '处方' } })
    expect(empty.find('.see-prescription-card__department').exists()).toBe(false)
    expect(empty.find('.see-prescription-card__no-row').exists()).toBe(false)
    expect(empty.find('.see-prescription-card__patient').exists()).toBe(false)
    expect(empty.find('.see-prescription-card__doctor').exists()).toBe(false)
    expect(empty.find('.see-prescription-card__date-row').exists()).toBe(false)
    expect(empty.find('.see-prescription-card__medication').exists()).toBe(false)
    expect(empty.find('.see-prescription-card__amount').exists()).toBe(false)
    const expiryOnly = mount(SeePrescriptionCard, { props: { title: '处方', expiryDate: '2026-12-28' } })
    expect(expiryOnly.find('.see-prescription-card__date-row').exists()).toBe(true)
    expect(expiryOnly.find('.see-prescription-card__issue').exists()).toBe(false)
    const countOnly = mount(SeePrescriptionCard, { props: { title: '处方', itemCount: 2 } })
    expect(countOnly.find('.see-prescription-card__medication').exists()).toBe(true)
    expect(countOnly.find('.see-prescription-card__medication-summary').exists()).toBe(false)
    const invalid = mount(SeePrescriptionCard, { props: { title: '处方', status: 'unknown' as any } })
    expect(invalid.classes()).toContain('see-prescription-card--pending')
    expect((invalid.vm as any).status).toBe('pending')
  })

  it('copies prescription number and emits onCopy on success only', async () => {
    await expectCopy('RX20261225001', '复制编号')
  })

  it('approved shows dispense; card tap emits onClick', async () => {
    const wrapper = mount(SeePrescriptionCard, { props: base })
    await wrapper.find('.see-prescription-card__button').trigger('tap')
    expect(wrapper.emitted('onDispense')).toEqual([['approved']])
    expect(wrapper.emitted('onClick')).toBeUndefined()
    await wrapper.trigger('tap')
    expect(wrapper.emitted('onClick')).toHaveLength(1)
    const vm = wrapper.vm as any
    vm.dispense()
    vm.reorder()
    vm.detail()
    expect(wrapper.emitted('onDispense')).toHaveLength(2)
    expect(wrapper.emitted('onReorder')).toBeUndefined()
    expect(wrapper.emitted('onDetail')).toBeUndefined()
    const custom = mount(SeePrescriptionCard, { props: { ...base, dispenseText: '去购药' } })
    expect(buttonsOf(custom)).toEqual(['去购药'])
  })

  it('pending and rejected show detail; dispensed and expired show detail and reorder', async () => {
    for (const status of ['pending', 'rejected'] as const) {
      const wrapper = mount(SeePrescriptionCard, { props: { ...base, status } })
      expect(wrapper.classes()).toContain('see-prescription-card--' + status)
      expect(wrapper.find('.see-prescription-card__status').text()).toBe(status === 'pending' ? 'Pending' : 'Rejected')
      expect(buttonsOf(wrapper)).toEqual(['View details'])
      await wrapper.find('.see-prescription-card__button').trigger('tap')
      expect(wrapper.emitted('onDetail')).toEqual([[status]])
      expect(wrapper.emitted('onClick')).toBeUndefined()
      const vm = wrapper.vm as any
      vm.detail()
      vm.dispense()
      vm.reorder()
      expect(wrapper.emitted('onDetail')).toHaveLength(2)
      expect(wrapper.emitted('onDispense')).toBeUndefined()
      expect(wrapper.emitted('onReorder')).toBeUndefined()
    }
    for (const status of ['dispensed', 'expired'] as const) {
      const wrapper = mount(SeePrescriptionCard, { props: { ...base, status } })
      expect(wrapper.classes()).toContain('see-prescription-card--' + status)
      expect(wrapper.find('.see-prescription-card__status').text()).toBe(status === 'dispensed' ? 'Dispensed' : 'Expired')
      const buttons = wrapper.findAll('.see-prescription-card__button')
      expect(buttonsOf(wrapper)).toEqual(['View details', 'Reorder'])
      await buttons[0].trigger('tap')
      await buttons[1].trigger('tap')
      expect(wrapper.emitted('onDetail')).toEqual([[status]])
      expect(wrapper.emitted('onReorder')).toEqual([[status]])
      expect(wrapper.emitted('onClick')).toBeUndefined()
      const vm = wrapper.vm as any
      vm.reorder()
      vm.dispense()
      expect(wrapper.emitted('onReorder')).toHaveLength(2)
      expect(wrapper.emitted('onDispense')).toBeUndefined()
    }
    const custom = mount(SeePrescriptionCard, {
      props: { ...base, status: 'expired', detailText: '详情', reorderText: '续方' }
    })
    expect(buttonsOf(custom)).toEqual(['详情', '续方'])
    const hidden = mount(SeePrescriptionCard, { props: { ...base, isShowActions: false } })
    expect(hidden.find('.see-prescription-card__footer').exists()).toBe(false)
  })

  it('disabled blocks click, copy and actions; aria label resolves', async () => {
    await expectDisabledActions((status) => mount(SeePrescriptionCard, { props: { ...base, status, isDisabled: true } }), {
      buttons: { pending: 1, approved: 1, dispensed: 2, expired: 2, rejected: 1 },
      methods: ['dispense', 'reorder', 'detail'],
      events: ['onDispense', 'onReorder', 'onDetail']
    })
    expectAria('我的处方', 'Prescription 上呼吸道感染 RX20261225001 Approved')
  })
})
