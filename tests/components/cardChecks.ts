import type { VueWrapper } from '@vue/test-utils'
import { beforeEach, expect, vi } from 'vitest'

type CardProps = { isCopyable?: boolean; copyText?: string; ariaLabel?: string; isDisabled?: boolean }
type MountCard = (props: CardProps) => VueWrapper<{ copy: () => void }>

export function useCardClipboard() {
  const setClipboardData = vi.fn<typeof uni.setClipboardData>()
  beforeEach(() => {
    const original = uni.setClipboardData
    setClipboardData.mockReset()
    uni.setClipboardData = setClipboardData
    return () => {
      uni.setClipboardData = original
    }
  })

  return setClipboardData
}

export function setupCardChecks(name: string, mountCard: MountCard) {
  const selector = '.' + name
  const setClipboardData = useCardClipboard()
  async function expectCopy(value: string, copyText: string) {
    const card = mountCard({})
    await card.find(selector + '__copy').trigger('tap')
    expect(setClipboardData).toHaveBeenCalledTimes(1)
    const request = setClipboardData.mock.calls[0][0]
    expect(request.data).toBe(value)
    expect(card.emitted('onCopy')).toBeUndefined()
    request.success?.({ errMsg: 'setClipboardData:ok' })
    expect(card.emitted('onCopy')).toEqual([[value]])
    expect(card.emitted('onClick')).toBeUndefined()
    card.vm.copy()
    expect(setClipboardData).toHaveBeenCalledTimes(2)

    const off = mountCard({ isCopyable: false })
    expect(off.find(selector + '__copy').exists()).toBe(false)
    off.vm.copy()
    expect(setClipboardData).toHaveBeenCalledTimes(2)

    const custom = mountCard({ copyText })
    expect(custom.find(selector + '__copy-text').text()).toBe(copyText)
    expect(custom.find(selector + '__copy').attributes('aria-label')).toBe(copyText)
  }

  function expectAria(label: string, automaticLabel: string) {
    const custom = mountCard({ ariaLabel: label })
    expect(custom.attributes('aria-label')).toBe(label)
    const card = mountCard({})
    expect(card.attributes('aria-label')).toBe(automaticLabel)
    expect(card.attributes('role')).toBe('region')
    expect(card.find(selector + '__button').attributes('role')).toBe('button')
    expect(card.find(selector + '__copy').attributes('role')).toBe('button')
    return card
  }

  /** 在每个禁用状态下同时验证可见按钮和公开方法，包含当前状态隐藏的操作。 */
  async function expectDisabledActions<State extends string, Method extends string>(
    mountDisabled: (state: State) => VueWrapper<Record<Method | 'copy', () => void>>,
    { buttons, methods, events }: { buttons: Record<State, number>; methods: Method[]; events: string[] }
  ) {
    for (const state in buttons) {
      const card = mountDisabled(state)
      expect(card.classes()).toContain(name + '--disabled')
      expect(card.find(selector + '__copy').exists()).toBe(false)
      await card.trigger('tap')
      const items = card.findAll(selector + '__button')
      expect(items, state).toHaveLength(buttons[state])
      for (const item of items) {
        expect(item.attributes('aria-disabled')).toBe('true')
        await item.trigger('tap')
      }
      for (const method of methods) card.vm[method]()
      card.vm.copy()
      expect(setClipboardData).not.toHaveBeenCalled()
      for (const event of ['onClick', 'onCopy', ...events]) expect(card.emitted(event), state + ' ' + event).toBeUndefined()
      card.unmount()
    }
  }

  const expectDisabledAction = () =>
    expectDisabledActions<'default', never>(() => mountCard({ isDisabled: true }), { buttons: { default: 1 }, methods: [], events: ['onAction'] })

  return { setClipboardData, expectCopy, expectAria, expectDisabledAction, expectDisabledActions }
}

type Application = VueWrapper<{ copy: () => void; withdraw: () => void; approve: () => void; reject: () => void }>
type ApplicationProps = CardProps & { isApprover?: boolean; withdrawText?: string; approveText?: string; rejectText?: string }

/** 请假、出差、加班卡片共用申请人和审批人的权限规则。 */
export function setupApplicationChecks(name: string, mountCard: (props: ApplicationProps) => Application) {
  const checks = setupCardChecks(name, mountCard)
  const selector = '.' + name
  const button = selector + '__button'
  const text = selector + '__button-text'

  async function expectApplicant(withdrawText: string) {
    const card = mountCard({})
    expect(card.findAll(button).map((item) => item.text())).toEqual(['Withdraw'])
    await card.find(button).trigger('tap')
    expect(card.emitted('onWithdraw')).toEqual([[]])
    expect(card.emitted('onClick')).toBeUndefined()
    await card.trigger('tap')
    expect(card.emitted('onClick')).toHaveLength(1)
    card.vm.withdraw()
    card.vm.approve()
    card.vm.reject()
    expect(card.emitted('onWithdraw')).toHaveLength(2)
    expect(card.emitted('onApprove')).toBeUndefined()
    expect(card.emitted('onReject')).toBeUndefined()
    expect(mountCard({ withdrawText }).find(text).text()).toBe(withdrawText)
  }

  async function expectApprover(rejectText: string, approveText: string) {
    for (const order of [
      [0, 1],
      [1, 0]
    ]) {
      const card = mountCard({ isApprover: true })
      const buttons = card.findAll(button)
      expect(buttons.map((b) => b.text())).toEqual(['Reject', 'Approve'])
      for (const i of order) await buttons[i].trigger('tap')
      expect(card.emitted('onApprove')).toEqual([[]])
      expect(card.emitted('onReject')).toEqual([[]])
      expect(card.emitted('onWithdraw')).toBeUndefined()
      expect(card.emitted('onClick')).toBeUndefined()
      const actions = [card.vm.reject, card.vm.approve]
      for (const i of order) actions[i]()
      card.vm.withdraw()
      expect(card.emitted('onApprove')).toHaveLength(2)
      expect(card.emitted('onReject')).toHaveLength(2)
      expect(card.emitted('onWithdraw')).toBeUndefined()
    }
    const custom = mountCard({ isApprover: true, rejectText, approveText })
    expect(custom.findAll(text).map((n) => n.text())).toEqual([rejectText, approveText])
  }

  async function expectDetail(card: Application, status: string, label: string) {
    expect(card.classes()).toContain(name + '--' + status)
    expect(card.find(selector + '__status').text()).toBe(label)
    const buttons = card.findAll(button)
    expect(buttons.map((b) => b.text())).toEqual(['View details'])
    expect(buttons[0].find(text).text()).toBe('View details')
    await buttons[0].trigger('tap')
    expect(card.emitted('onDetail')).toEqual([[status]])
    expect(card.emitted('onClick')).toBeUndefined()
    card.vm.withdraw()
    card.vm.approve()
    card.vm.reject()
    expect(card.emitted('onWithdraw')).toBeUndefined()
    expect(card.emitted('onApprove')).toBeUndefined()
    expect(card.emitted('onReject')).toBeUndefined()
  }

  const expectDisabled = () =>
    checks.expectDisabledActions((role) => mountCard({ isApprover: role === 'approver', isDisabled: true }), {
      buttons: { applicant: 1, approver: 2 },
      methods: ['withdraw', 'approve', 'reject'],
      events: ['onWithdraw', 'onApprove', 'onReject', 'onDetail']
    })

  return { ...checks, expectApplicant, expectApprover, expectDetail, expectDisabled }
}
