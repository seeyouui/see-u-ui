import { mount } from '@vue/test-utils'
import { afterAll, describe, expect, it } from 'vitest'
import { useCardClipboard } from './cardChecks'
import { createI18n } from '../../uni_modules/see-u-ui/locale'
import SeeExamCard from '../../uni_modules/see-u-ui/components/see-exam-card/see-exam-card.vue'
import SeeTripCard from '../../uni_modules/see-u-ui/components/see-trip-card/see-trip-card.vue'

describe('业务卡片操作', () => {
  const initialUni = uni
  const initialClipboard = uni.setClipboardData
  const setClipboardData = useCardClipboard()
  afterAll(() => {
    expect(uni).toBe(initialUni)
    expect(uni.setClipboardData).toBe(initialClipboard)
  })

  it('uses the latest permission and status for saved methods even with a hidden footer', async () => {
    const card = mount(SeeTripCard, { props: { isShowActions: false } })
    const { withdraw, approve, reject } = card.vm
    const act = () => {
      withdraw()
      approve()
      reject()
    }
    act()
    expect(card.emitted('onWithdraw')).toEqual([[]])
    expect(card.emitted('onApprove')).toBeUndefined()
    await card.setProps({ isApprover: true })
    act()
    await card.setProps({ isDisabled: true })
    act()
    await card.setProps({ status: 'approved', isDisabled: false })
    act()
    expect(card.emitted('onWithdraw')).toEqual([[]])
    expect(card.emitted('onApprove')).toEqual([[]])
    expect(card.emitted('onReject')).toEqual([[]])
    expect(card.emitted('onClick')).toBeUndefined()
  })

  it('keeps button role, accessible name and tap target together when status or language changes', async () => {
    const i18n = createI18n({ locale: 'en', messages: { demo: { 'examCard.report': 'Report →', 'examCard.retake': 'Try again' } } })
    const card = mount(SeeExamCard, { props: { status: 'failed' }, global: { plugins: [i18n] } })
    const labels = () => card.findAll('[role="button"]').map((button) => [button.text(), button.attributes('aria-label')])
    i18n.setLocale('demo')
    await card.vm.$nextTick()
    expect(labels()).toEqual([
      ['Report →', 'Report →'],
      ['Try again', 'Try again']
    ])
    await card.find('[role="button"]').trigger('tap')
    await card.setProps({ status: 'missed', detailText: 'Details' })
    expect(labels()[0]).toEqual(['Details', 'Details'])
    await card.find('[role="button"]').trigger('tap')
    await card.setProps({ isDisabled: true })
    for (const button of card.findAll('[role="button"]')) {
      expect(button.attributes('aria-disabled')).toBe('true')
      await button.trigger('tap')
    }
    expect(card.emitted('onReport')).toEqual([['failed']])
    expect(card.emitted('onDetail')).toEqual([['missed']])
    expect(card.emitted('onRetake')).toBeUndefined()
    expect(card.emitted('onClick')).toBeUndefined()
    i18n.setLocale('en')
  })

  it('emits the number from the successful clipboard request even if the card was reused', async () => {
    const card = mount(SeeTripCard, { props: { tripNo: 'A' } })
    card.vm.copy()
    await card.setProps({ tripNo: 'B' })
    card.vm.copy()
    await card.setProps({ tripNo: 'C', isCopyable: false })
    card.vm.copy()
    const requests = setClipboardData.mock.calls.map(([request]) => request)
    expect(requests.map(({ data }) => data)).toEqual(['A', 'B'])
    expect(card.emitted('onCopy')).toBeUndefined()
    requests[1].success?.({ errMsg: 'setClipboardData:ok' })
    requests[0].success?.({ errMsg: 'setClipboardData:ok' })
    expect(card.emitted('onCopy')).toEqual([['B'], ['A']])
  })
})
