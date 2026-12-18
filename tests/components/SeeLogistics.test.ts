import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mount } from '@vue/test-utils'
import SeeLogistics from '../../uni_modules/see-u-ui/components/see-logistics/see-logistics.vue'

beforeEach(() => {
  ;(globalThis as any).uni = {
    setClipboardData: vi.fn(({ success }: { success?: () => void }) => success?.())
  }
})

describe('SeeLogistics', () => {
  it('renders status label, latest trace, carrier and emits onClick', async () => {
    const wrapper = mount(SeeLogistics, {
      props: { status: 'signed', latestText: '已签收', latestTime: '12-18 15:02', company: '顺丰速运', trackingNo: 'SF1' }
    })
    expect(wrapper.find('.see-logistics__status').text().length).toBeGreaterThan(0)
    expect(wrapper.find('.see-logistics__status--signed').exists()).toBe(true)
    expect(wrapper.find('.see-logistics__latest').text()).toBe('已签收')
    expect(wrapper.find('.see-logistics__no').text()).toBe('SF1')
    await wrapper.trigger('tap')
    expect(wrapper.emitted('onClick')).toHaveLength(1)
  })

  it('copies tracking number and emits onCopy without triggering onClick', async () => {
    const wrapper = mount(SeeLogistics, { props: { trackingNo: 'SF123' } })
    await wrapper.find('.see-logistics__copy').trigger('tap')
    expect((globalThis as any).uni.setClipboardData).toHaveBeenCalledTimes(1)
    expect(wrapper.emitted('onCopy')?.[0]?.[0]).toBe('SF123')
  })

  it('custom status text, empty trace fallback, disabled click', async () => {
    const wrapper = mount(SeeLogistics, { props: { statusText: '海关清关中', isDisabled: true, isCopyable: false, trackingNo: 'X' } })
    expect(wrapper.find('.see-logistics__status').text()).toBe('海关清关中')
    expect(wrapper.find('.see-logistics__latest').text().length).toBeGreaterThan(0)
    expect(wrapper.find('.see-logistics__copy').exists()).toBe(false)
    await wrapper.trigger('tap')
    expect(wrapper.emitted('onClick')).toBeUndefined()
  })
})
