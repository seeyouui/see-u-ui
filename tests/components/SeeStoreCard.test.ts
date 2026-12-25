import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mount } from '@vue/test-utils'
import SeeStoreCard from '../../uni_modules/see-u-ui/components/see-store-card/see-store-card.vue'

beforeEach(() => {
  ;(globalThis as any).uni = {
    ...((globalThis as any).uni || {}),
    makePhoneCall: vi.fn(({ success }: { success?: () => void }) => success?.())
  }
})

describe('SeeStoreCard', () => {
  it('renders name, status, address, distance, hours and tags', () => {
    const wrapper = mount(SeeStoreCard, {
      props: {
        name: 'See 门店',
        address: '人民大道 1 号',
        distance: '1.2km',
        hours: '10:00-22:00',
        tags: ['可自提', '免费停车']
      }
    })
    expect(wrapper.find('.see-store-card__name').text()).toBe('See 门店')
    expect(wrapper.find('.see-store-card__status').text().length).toBeGreaterThan(0)
    expect(wrapper.find('.see-store-card__status').classes()).toContain('see-store-card__status--open')
    expect(wrapper.find('.see-store-card__address').text()).toBe('人民大道 1 号')
    expect(wrapper.find('.see-store-card__distance').text()).toBe('1.2km')
    expect(wrapper.find('.see-store-card__hours').text()).toContain('10:00-22:00')
    expect(wrapper.findAll('.see-store-card__tag')).toHaveLength(2)
    expect(wrapper.find('.see-store-card__placeholder').exists()).toBe(true)
    expect(wrapper.find('.see-store-card__action--call').exists()).toBe(false)
  })

  it('shows image, custom status text and rest status class', () => {
    const wrapper = mount(SeeStoreCard, {
      props: { name: 'A', image: 'https://example.com/a.png', status: 'rest', statusText: '午休' }
    })
    expect(wrapper.find('.see-store-card__image').exists()).toBe(true)
    expect(wrapper.find('.see-store-card__status').text()).toBe('午休')
    expect(wrapper.find('.see-store-card__status').classes()).toContain('see-store-card__status--rest')
    expect((wrapper.vm as any).statusLabel).toBe('午休')
    const unknown = mount(SeeStoreCard, { props: { status: 'weird' as any } })
    expect(unknown.find('.see-store-card__status').classes()).toContain('see-store-card__status--open')
  })

  it('call and navigate do not trigger onClick; card tap emits onClick', async () => {
    const wrapper = mount(SeeStoreCard, { props: { name: 'A', phone: '021-12345678' } })
    await wrapper.find('.see-store-card__action--call').trigger('tap')
    expect((globalThis as any).uni.makePhoneCall).toHaveBeenCalledWith(expect.objectContaining({ phoneNumber: '021-12345678' }))
    expect(wrapper.emitted('onCall')?.[0]?.[0]).toBe('021-12345678')
    await wrapper.find('.see-store-card__action--navigate').trigger('tap')
    expect(wrapper.emitted('onNavigate')).toHaveLength(1)
    expect(wrapper.emitted('onClick')).toBeUndefined()
    await wrapper.trigger('tap')
    expect(wrapper.emitted('onClick')).toHaveLength(1)
  })

  it('hides actions when disabled flags set; disabled blocks events', async () => {
    const hidden = mount(SeeStoreCard, { props: { phone: '1', isCallable: false, isNavigable: false } })
    expect(hidden.find('.see-store-card__actions').exists()).toBe(false)
    const wrapper = mount(SeeStoreCard, { props: { name: 'A', phone: '10086', isDisabled: true } })
    expect(wrapper.classes()).toContain('see-store-card--disabled')
    await wrapper.trigger('tap')
    await wrapper.find('.see-store-card__action--call').trigger('tap')
    await wrapper.find('.see-store-card__action--navigate').trigger('tap')
    ;(wrapper.vm as any).call()
    expect(wrapper.emitted('onClick')).toBeUndefined()
    expect(wrapper.emitted('onCall')).toBeUndefined()
    expect(wrapper.emitted('onNavigate')).toBeUndefined()
    expect((globalThis as any).uni.makePhoneCall).not.toHaveBeenCalled()
  })
})
