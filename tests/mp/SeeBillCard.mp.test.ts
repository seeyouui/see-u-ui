import { describe, it, expect, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import SeeBillCard from '../../uni_modules/see-u-ui/components/see-bill-card/see-bill-card.vue'

describe('SeeBillCard (MP-WEIXIN)', () => {
  it('renders amount and handles action tap', async () => {
    const wrapper = mount(SeeBillCard, {
      props: { title: 'MP 账单', billNo: 'B1', amount: '58.5', overdueDays: 15, status: 'overdue' }
    })
    expect((wrapper.vm as any).amountText).toBe('58.50')
    expect((wrapper.vm as any).status).toBe('overdue')
    expect(wrapper.find('.see-bill-card__overdue').exists()).toBe(true)
    await wrapper.find('.see-bill-card__button').trigger('tap')
    expect(wrapper.emitted('onAction')).toEqual([['overdue']])
    expect(wrapper.emitted('onClick')).toBeUndefined()
    wrapper.unmount()
  })

  it('copies bill no and blocks actions when disabled', async () => {
    const spy = vi.fn()
    ;(globalThis as any).uni = { ...((globalThis as any).uni || {}), setClipboardData: spy }
    const wrapper = mount(SeeBillCard, { props: { title: 'MP 账单', billNo: 'B2', amount: -1 } })
    expect((wrapper.vm as any).amount).toBe(0)
    await wrapper.find('.see-bill-card__copy').trigger('tap')
    expect(spy).toHaveBeenCalledTimes(1)
    spy.mock.calls[0][0].success()
    expect(wrapper.emitted('onCopy')).toEqual([['B2']])
    await wrapper.setProps({ isDisabled: true })
    await wrapper.find('.see-bill-card__button').trigger('tap')
    expect(wrapper.emitted('onAction')).toBeUndefined()
    wrapper.unmount()
  })
})
