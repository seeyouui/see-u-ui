import { describe, it, expect, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import SeePrescriptionCard from '../../uni_modules/see-u-ui/components/see-prescription-card/see-prescription-card.vue'

describe('SeePrescriptionCard (MP-WEIXIN)', () => {
  it('renders approved prescription with dispense button and switches statuses', async () => {
    const wrapper = mount(SeePrescriptionCard, {
      props: {
        title: 'MP 上呼吸道感染',
        department: '呼吸内科',
        prescriptionNo: 'RX20261225001',
        patientName: '张三',
        doctorName: '李医生',
        issueDate: '2026-12-25',
        expiryDate: '2026-12-28',
        medicationSummary: '阿莫西林胶囊 等',
        itemCount: 3,
        amount: 86.5,
        status: 'approved'
      }
    })
    expect((wrapper.vm as any).status).toBe('approved')
    expect(wrapper.find('.see-prescription-card__status').text()).toBe('已审核')
    expect(wrapper.find('.see-prescription-card__no').text()).toBe('处方编号 RX20261225001')
    expect(wrapper.find('.see-prescription-card__item-count').text()).toBe('共 3 种')
    expect(wrapper.find('.see-prescription-card__amount-text').text()).toBe('¥86.50')
    let buttons = wrapper.findAll('.see-prescription-card__button')
    expect(buttons.map((b) => b.text())).toEqual(['购药/配药'])
    await buttons[0].trigger('tap')
    expect(wrapper.emitted('onDispense')).toEqual([['approved']])
    expect(wrapper.emitted('onClick')).toBeUndefined()
    await wrapper.setProps({ status: 'pending' })
    expect(wrapper.find('.see-prescription-card__status').text()).toBe('待审核')
    buttons = wrapper.findAll('.see-prescription-card__button')
    expect(buttons.map((b) => b.text())).toEqual(['查看详情'])
    await buttons[0].trigger('tap')
    expect(wrapper.emitted('onDetail')).toEqual([['pending']])
    await wrapper.setProps({ status: 'rejected' })
    expect(wrapper.find('.see-prescription-card__status').text()).toBe('已驳回')
    expect(wrapper.findAll('.see-prescription-card__button').map((b) => b.text())).toEqual(['查看详情'])
    wrapper.unmount()
  })

  it('renders dispensed and expired prescriptions with detail and reorder buttons', async () => {
    const spy = vi.fn()
    ;(globalThis as any).uni = { ...((globalThis as any).uni || {}), setClipboardData: spy }
    const wrapper = mount(SeePrescriptionCard, {
      props: { title: 'MP 高血压复诊', prescriptionNo: 'RX20261220008', amount: '32', status: 'dispensed' }
    })
    expect(wrapper.find('.see-prescription-card__status').text()).toBe('已配药')
    expect(wrapper.find('.see-prescription-card__amount-text').text()).toBe('¥32.00')
    let buttons = wrapper.findAll('.see-prescription-card__button')
    expect(buttons.map((b) => b.text())).toEqual(['查看详情', '再次开方'])
    await buttons[0].trigger('tap')
    await buttons[1].trigger('tap')
    expect(wrapper.emitted('onDetail')).toEqual([['dispensed']])
    expect(wrapper.emitted('onReorder')).toEqual([['dispensed']])
    await wrapper.setProps({ status: 'expired' })
    expect(wrapper.find('.see-prescription-card__status').text()).toBe('已过期')
    buttons = wrapper.findAll('.see-prescription-card__button')
    expect(buttons.map((b) => b.text())).toEqual(['查看详情', '再次开方'])
    await buttons[1].trigger('tap')
    expect(wrapper.emitted('onReorder')).toEqual([['dispensed'], ['expired']])
    await wrapper.find('.see-prescription-card__copy').trigger('tap')
    expect(spy).toHaveBeenCalledTimes(1)
    spy.mock.calls[0][0].success()
    expect(wrapper.emitted('onCopy')).toEqual([['RX20261220008']])
    await wrapper.setProps({ isDisabled: true })
    await wrapper.findAll('.see-prescription-card__button')[1].trigger('tap')
    expect(wrapper.emitted('onReorder')).toHaveLength(2)
    expect(wrapper.find('.see-prescription-card__copy').exists()).toBe(false)
    wrapper.unmount()
  })
})
