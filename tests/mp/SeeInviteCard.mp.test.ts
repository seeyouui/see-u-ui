import { describe, it, expect, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import SeeInviteCard from '../../uni_modules/see-u-ui/components/see-invite-card/see-invite-card.vue'

describe('SeeInviteCard (MP-WEIXIN)', () => {
  it('renders invite code and handles copy and invite taps', async () => {
    const clipboard = vi.fn((options: { data: string; success?: () => void }) => options.success?.())
    ;(globalThis as any).uni = { ...((globalThis as any).uni || {}), setClipboardData: clipboard }
    const wrapper = mount(SeeInviteCard, { props: { inviteCode: 'MP001', invited: 1, target: 4 } })
    expect(wrapper.find('.see-invite-card__code').text()).toBe('MP001')
    expect((wrapper.vm as any).percent).toBe(25)
    await wrapper.find('.see-invite-card__copy').trigger('tap')
    expect(wrapper.emitted('onCopy')).toEqual([['MP001']])
    await wrapper.find('.see-invite-card__button').trigger('tap')
    expect(wrapper.emitted('onInvite')).toHaveLength(1)
    expect(wrapper.emitted('onClick')).toBeUndefined()
    wrapper.unmount()
  })
})
