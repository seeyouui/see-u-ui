import { describe, it, expect, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import SeeContractCard from '../../uni_modules/see-u-ui/components/see-contract-card/see-contract-card.vue'

describe('SeeContractCard (MP-WEIXIN)', () => {
  it('renders sign progress and handles action tap', async () => {
    const wrapper = mount(SeeContractCard, {
      props: { name: 'MP 合同', contractNo: 'HT1', amount: '36000', signProgress: 150, status: 'pending' }
    })
    expect((wrapper.vm as any).signProgress).toBe(100)
    expect((wrapper.vm as any).status).toBe('pending')
    expect(wrapper.find('.see-contract-card__amount').text()).toBe('¥36000.00')
    await wrapper.find('.see-contract-card__button').trigger('tap')
    expect(wrapper.emitted('onAction')).toEqual([['pending']])
    expect(wrapper.emitted('onClick')).toBeUndefined()
    wrapper.unmount()
  })

  it('copies contract no and blocks actions when disabled', async () => {
    const spy = vi.fn()
    ;(globalThis as any).uni = { ...((globalThis as any).uni || {}), setClipboardData: spy }
    const wrapper = mount(SeeContractCard, { props: { name: 'MP 合同', contractNo: 'HT2', amount: -1 } })
    expect((wrapper.vm as any).amount).toBe(0)
    expect((wrapper.vm as any).status).toBe('draft')
    await wrapper.find('.see-contract-card__copy').trigger('tap')
    expect(spy).toHaveBeenCalledTimes(1)
    spy.mock.calls[0][0].success()
    expect(wrapper.emitted('onCopy')).toEqual([['HT2']])
    await wrapper.setProps({ isDisabled: true })
    await wrapper.find('.see-contract-card__button').trigger('tap')
    expect(wrapper.emitted('onAction')).toBeUndefined()
    wrapper.unmount()
  })
})
