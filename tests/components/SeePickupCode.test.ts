import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mount } from '@vue/test-utils'
import SeePickupCode from '../../uni_modules/see-u-ui/components/see-pickup-code/see-pickup-code.vue'

beforeEach(() => {
  ;(globalThis as any).uni = {
    setClipboardData: vi.fn(({ success }: { success?: () => void }) => success?.())
  }
})

describe('SeePickupCode', () => {
  it('renders grouped code, status, store, address and expiry', () => {
    const wrapper = mount(SeePickupCode, {
      props: { code: '83651209', storeName: '人民广场店', address: '人民大道 1 号', expireText: '12-26 前' }
    })
    expect(wrapper.find('.see-pickup-code__code').text()).toBe('8365 1209')
    expect(wrapper.find('.see-pickup-code__status--pending').exists()).toBe(true)
    expect(wrapper.find('.see-pickup-code__store').text()).toBe('人民广场店')
    expect(wrapper.find('.see-pickup-code__address').text()).toBe('人民大道 1 号')
    expect(wrapper.find('.see-pickup-code__expire').text()).toBe('12-26 前')
    expect((wrapper.vm as any).formattedCode).toBe('8365 1209')
  })

  it('supports custom group size and no grouping, strips existing spaces', () => {
    expect(
      mount(SeePickupCode, { props: { code: '520913', groupSize: 3 } })
        .find('.see-pickup-code__code')
        .text()
    ).toBe('520 913')
    expect(
      mount(SeePickupCode, { props: { code: '1024 8877', groupSize: 0 } })
        .find('.see-pickup-code__code')
        .text()
    ).toBe('10248877')
  })

  it('copies code without card click', async () => {
    const wrapper = mount(SeePickupCode, { props: { code: '83651209' } })
    await wrapper.find('.see-pickup-code__copy').trigger('tap')
    expect((globalThis as any).uni.setClipboardData).toHaveBeenCalledWith(expect.objectContaining({ data: '83651209' }))
    expect(wrapper.emitted('onCopy')?.[0]?.[0]).toBe('83651209')
    expect(wrapper.emitted('onClick')).toBeUndefined()
    await wrapper.trigger('tap')
    expect(wrapper.emitted('onClick')).toHaveLength(1)
  })

  it('used and expired hide copy, custom status text and tip', () => {
    const used = mount(SeePickupCode, { props: { code: '1', status: 'used' } })
    expect(used.find('.see-pickup-code__copy').exists()).toBe(false)
    expect(used.find('.see-pickup-code__code--muted').exists()).toBe(true)
    const expired = mount(SeePickupCode, { props: { code: '1', status: 'expired', statusText: '超时', tip: '请联系客服', isCopyable: false } })
    expect(expired.find('.see-pickup-code__status').text()).toBe('超时')
    expect(expired.find('.see-pickup-code__tip').text()).toBe('请联系客服')
    expect(expired.find('.see-pickup-code__copy').exists()).toBe(false)
  })
})
