import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mount } from '@vue/test-utils'
import SeeRefund from '../../uni_modules/see-u-ui/components/see-refund/see-refund.vue'

beforeEach(() => {
  ;(globalThis as any).uni = {
    setClipboardData: vi.fn(({ success }: { success?: () => void }) => success?.())
  }
})

const steps = [{ title: '提交申请', time: '10:00' }, { title: '商家审核' }, { title: '退款到账' }]

describe('SeeRefund', () => {
  it('renders status, description, amount, reason and refund number', () => {
    const wrapper = mount(SeeRefund, {
      props: { status: 'refunded', description: '已原路退回', amount: '49.5', reason: '质量问题', refundNo: 'R1' }
    })
    expect(wrapper.find('.see-refund__status--refunded').exists()).toBe(true)
    expect(wrapper.find('.see-refund__status').text().length).toBeGreaterThan(0)
    expect(wrapper.find('.see-refund__desc').text()).toBe('已原路退回')
    expect(wrapper.find('.see-refund__amount').text()).toBe('¥49.50')
    expect(wrapper.find('.see-refund__value').text()).toBe('质量问题')
    expect(wrapper.text()).toContain('R1')
  })

  it('marks progress steps up to current and defaults to last', () => {
    const wrapper = mount(SeeRefund, { props: { steps, current: 1 } })
    expect(wrapper.findAll('.see-refund__step')).toHaveLength(3)
    expect(wrapper.findAll('.see-refund__step--done')).toHaveLength(2)
    expect(wrapper.find('.see-refund__step--current').text()).toContain('商家审核')
    const last = mount(SeeRefund, { props: { steps } })
    expect(last.findAll('.see-refund__step--done')).toHaveLength(3)
  })

  it('copies refund number without card click, custom status text and currency', async () => {
    const wrapper = mount(SeeRefund, { props: { refundNo: 'R123', statusText: '平台介入中', amount: 10, currency: '$' } })
    expect(wrapper.find('.see-refund__status').text()).toBe('平台介入中')
    expect(wrapper.find('.see-refund__amount').text()).toBe('$10.00')
    await wrapper.find('.see-refund__copy').trigger('tap')
    expect((globalThis as any).uni.setClipboardData).toHaveBeenCalledTimes(1)
    expect(wrapper.emitted('onCopy')?.[0]?.[0]).toBe('R123')
    expect(wrapper.emitted('onClick')).toBeUndefined()
    await wrapper.trigger('tap')
    expect(wrapper.emitted('onClick')).toHaveLength(1)
  })

  it('hides copy and amount when disabled or empty', () => {
    const wrapper = mount(SeeRefund, { props: { refundNo: 'R9', isCopyable: false } })
    expect(wrapper.find('.see-refund__copy').exists()).toBe(false)
    expect(wrapper.find('.see-refund__amount').exists()).toBe(false)
    expect(wrapper.find('.see-refund__steps').exists()).toBe(false)
  })
})
