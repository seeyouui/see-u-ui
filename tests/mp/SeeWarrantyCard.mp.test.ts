import { describe, it, expect, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import SeeWarrantyCard from '../../uni_modules/see-u-ui/components/see-warranty-card/see-warranty-card.vue'

describe('SeeWarrantyCard (MP-WEIXIN)', () => {
  it('renders progress and handles action tap', async () => {
    const wrapper = mount(SeeWarrantyCard, {
      props: { name: 'MP 手表', warrantyNo: 'WR1', remainingDays: 30, totalDays: 120, status: 'expiring' }
    })
    expect((wrapper.vm as any).percent).toBe(75)
    expect((wrapper.vm as any).status).toBe('expiring')
    await wrapper.find('.see-warranty-card__button').trigger('tap')
    expect(wrapper.emitted('onAction')).toEqual([['expiring']])
    expect(wrapper.emitted('onClick')).toBeUndefined()
    wrapper.unmount()
  })

  it('copies warranty no and blocks actions when disabled', async () => {
    const spy = vi.fn()
    ;(globalThis as any).uni = { ...((globalThis as any).uni || {}), setClipboardData: spy }
    const wrapper = mount(SeeWarrantyCard, { props: { name: 'MP 手表', warrantyNo: 'WR2', remainingDays: 500, totalDays: 100 } })
    expect((wrapper.vm as any).remainingDays).toBe(100)
    await wrapper.find('.see-warranty-card__copy').trigger('tap')
    expect(spy).toHaveBeenCalledTimes(1)
    spy.mock.calls[0][0].success()
    expect(wrapper.emitted('onCopy')).toEqual([['WR2']])
    await wrapper.setProps({ isDisabled: true })
    await wrapper.find('.see-warranty-card__button').trigger('tap')
    expect(wrapper.emitted('onAction')).toBeUndefined()
    wrapper.unmount()
  })
})
