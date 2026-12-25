import { describe, it, expect, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import SeeInsuranceCard from '../../uni_modules/see-u-ui/components/see-insurance-card/see-insurance-card.vue'

describe('SeeInsuranceCard (MP-WEIXIN)', () => {
  it('renders coverage, premium and days left and handles action tap', async () => {
    const wrapper = mount(SeeInsuranceCard, {
      props: { policyName: 'MP 保单', policyNo: 'P1', coverage: '500000', premium: '128', daysLeft: 12.9, status: 'active' }
    })
    expect((wrapper.vm as any).daysLeft).toBe(12)
    expect((wrapper.vm as any).status).toBe('active')
    expect(wrapper.findAll('.see-insurance-card__amount').map((n) => n.text())).toEqual(['¥500000.00', '¥128.00'])
    expect(wrapper.find('.see-insurance-card__days').text()).toBe('剩余保障 12 天')
    await wrapper.find('.see-insurance-card__button').trigger('tap')
    expect(wrapper.emitted('onAction')).toEqual([['active']])
    expect(wrapper.emitted('onClick')).toBeUndefined()
    wrapper.unmount()
  })

  it('copies policy no and blocks actions when disabled', async () => {
    const spy = vi.fn()
    ;(globalThis as any).uni = { ...((globalThis as any).uni || {}), setClipboardData: spy }
    const wrapper = mount(SeeInsuranceCard, { props: { policyName: 'MP 保单', policyNo: 'P2', coverage: -1, daysLeft: 3 } })
    expect((wrapper.vm as any).coverage).toBe(0)
    expect((wrapper.vm as any).status).toBe('pending')
    expect(wrapper.find('.see-insurance-card__days').exists()).toBe(false)
    await wrapper.find('.see-insurance-card__copy').trigger('tap')
    expect(spy).toHaveBeenCalledTimes(1)
    spy.mock.calls[0][0].success()
    expect(wrapper.emitted('onCopy')).toEqual([['P2']])
    await wrapper.setProps({ isDisabled: true })
    await wrapper.find('.see-insurance-card__button').trigger('tap')
    expect(wrapper.emitted('onAction')).toBeUndefined()
    wrapper.unmount()
  })
})
