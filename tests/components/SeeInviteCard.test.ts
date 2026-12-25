import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mount } from '@vue/test-utils'
import SeeInviteCard from '../../uni_modules/see-u-ui/components/see-invite-card/see-invite-card.vue'

const base = {
  desc: '邀请好友注册，双方都有奖励',
  inviteCode: 'SEE2026',
  rewardText: '每邀请 1 位好友得 20 积分',
  invited: 3,
  reward: 60,
  target: 5
}

const clipboard = vi.fn((options: { data: string; success?: () => void }) => options.success?.())

beforeEach(() => {
  clipboard.mockClear()
  ;(globalThis as any).uni = { ...((globalThis as any).uni || {}), setClipboardData: clipboard }
})

describe('SeeInviteCard', () => {
  it('renders title, code, reward, stats and progress', () => {
    const wrapper = mount(SeeInviteCard, { props: base })
    expect(wrapper.find('.see-invite-card__title').text()).toBe('Invite Friends')
    expect(wrapper.find('.see-invite-card__desc').text()).toBe('邀请好友注册，双方都有奖励')
    expect(wrapper.find('.see-invite-card__code').text()).toBe('SEE2026')
    expect(wrapper.find('.see-invite-card__reward-text').text()).toBe('每邀请 1 位好友得 20 积分')
    expect(wrapper.findAll('.see-invite-card__stat-value').map((v) => v.text())).toEqual(['3', '60'])
    expect(wrapper.find('.see-invite-card__progress-text').text()).toContain('3/5')
    expect(wrapper.find('.see-invite-card__bar').attributes('style')).toContain('width: 60%')
    expect(wrapper.classes()).toContain('see-invite-card--active')
    expect((wrapper.vm as any).status).toBe('active')
    expect((wrapper.vm as any).invited).toBe(3)
    expect((wrapper.vm as any).percent).toBe(60)
    const empty = mount(SeeInviteCard, { props: {} })
    expect(empty.find('.see-invite-card__code').text()).toBe('-')
    expect(empty.find('.see-invite-card__copy').exists()).toBe(false)
    expect(empty.find('.see-invite-card__progress').exists()).toBe(false)
    expect(empty.find('.see-invite-card__reward').exists()).toBe(false)
    const custom = mount(SeeInviteCard, { props: { ...base, title: '邀请同事' } })
    expect(custom.find('.see-invite-card__title').text()).toBe('邀请同事')
  })

  it('clamps counts, reward and percent and handles non-finite values', () => {
    const neg = mount(SeeInviteCard, { props: { ...base, invited: -3, reward: -1, target: -5 } })
    expect((neg.vm as any).invited).toBe(0)
    expect((neg.vm as any).percent).toBe(0)
    expect(neg.find('.see-invite-card__progress').exists()).toBe(false)
    expect(neg.findAll('.see-invite-card__stat-value').map((v) => v.text())).toEqual(['0', '0'])
    const frac = mount(SeeInviteCard, { props: { ...base, invited: 3.9, reward: 12.345, target: 5.8 } })
    expect((frac.vm as any).invited).toBe(3)
    expect(frac.findAll('.see-invite-card__stat-value').map((v) => v.text())).toEqual(['3', '12.35'])
    expect(frac.find('.see-invite-card__progress-text').text()).toContain('3/5')
    const over = mount(SeeInviteCard, { props: { ...base, invited: 9, target: 5 } })
    expect((over.vm as any).percent).toBe(100)
    expect(over.find('.see-invite-card__bar').attributes('style')).toContain('width: 100%')
    const bad = mount(SeeInviteCard, {
      props: { ...base, invited: Number.NaN, reward: Number.POSITIVE_INFINITY, target: Number.NaN }
    })
    expect((bad.vm as any).invited).toBe(0)
    expect((bad.vm as any).percent).toBe(0)
    expect(bad.findAll('.see-invite-card__stat-value').map((v) => v.text())).toEqual(['0', '0'])
  })

  it('copy writes the code to the clipboard and emits onCopy without onClick', async () => {
    const wrapper = mount(SeeInviteCard, { props: base })
    await wrapper.find('.see-invite-card__copy').trigger('tap')
    expect(clipboard).toHaveBeenCalledTimes(1)
    expect(clipboard.mock.calls[0][0].data).toBe('SEE2026')
    expect(wrapper.emitted('onCopy')).toEqual([['SEE2026']])
    expect(wrapper.emitted('onClick')).toBeUndefined()
    await wrapper.find('.see-invite-card__button').trigger('tap')
    expect(wrapper.emitted('onInvite')).toHaveLength(1)
    expect(wrapper.emitted('onClick')).toBeUndefined()
    await wrapper.trigger('tap')
    expect(wrapper.emitted('onClick')).toHaveLength(1)
    ;(wrapper.vm as any).copy()
    expect(clipboard).toHaveBeenCalledTimes(2)
  })

  it('completed and expired hide copy and invite; unknown status falls back', async () => {
    for (const status of ['completed', 'expired'] as const) {
      const wrapper = mount(SeeInviteCard, { props: { ...base, status } })
      expect(wrapper.classes()).toContain('see-invite-card--' + status)
      expect(wrapper.find('.see-invite-card__copy').exists()).toBe(false)
      expect(wrapper.find('.see-invite-card__footer').exists()).toBe(false)
      expect((wrapper.vm as any).status).toBe(status)
      ;(wrapper.vm as any).copy()
    }
    expect(clipboard).not.toHaveBeenCalled()
    const unknown = mount(SeeInviteCard, { props: { ...base, status: 'weird' as any } })
    expect(unknown.classes()).toContain('see-invite-card--active')
    expect((unknown.vm as any).status).toBe('active')
    const custom = mount(SeeInviteCard, {
      props: { ...base, statusText: '火热进行', copyText: '复制码', inviteText: '去邀请' }
    })
    expect(custom.find('.see-invite-card__status').text()).toBe('火热进行')
    expect(custom.find('.see-invite-card__copy-text').text()).toBe('复制码')
    expect(custom.find('.see-invite-card__button-text').text()).toBe('去邀请')
  })

  it('visibility props and disabled hide actions and block clicks', async () => {
    const noCopy = mount(SeeInviteCard, { props: { ...base, isCopyable: false } })
    expect(noCopy.find('.see-invite-card__copy').exists()).toBe(false)
    const noInvite = mount(SeeInviteCard, { props: { ...base, isShowInvite: false } })
    expect(noInvite.find('.see-invite-card__footer').exists()).toBe(false)
    const wrapper = mount(SeeInviteCard, { props: { ...base, isDisabled: true } })
    expect(wrapper.classes()).toContain('see-invite-card--disabled')
    expect(wrapper.find('.see-invite-card__copy').exists()).toBe(false)
    expect(wrapper.find('.see-invite-card__footer').exists()).toBe(false)
    await wrapper.trigger('tap')
    expect(wrapper.emitted('onClick')).toBeUndefined()
    const aria = mount(SeeInviteCard, { props: { ...base, ariaLabel: '我的邀请' } })
    expect(aria.attributes('aria-label')).toBe('我的邀请')
    const auto = mount(SeeInviteCard, { props: base })
    expect(auto.attributes('aria-label')).toContain('SEE2026')
    expect(auto.attributes('aria-label')).toContain('Invite Friends')
    expect(auto.find('.see-invite-card__track').attributes('aria-valuenow')).toBe('60')
  })
})
