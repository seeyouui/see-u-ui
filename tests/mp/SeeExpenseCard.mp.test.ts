import { describe, it, expect, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import SeeExpenseCard from '../../uni_modules/see-u-ui/components/see-expense-card/see-expense-card.vue'

describe('SeeExpenseCard (MP-WEIXIN)', () => {
  it('renders draft actions and handles edit and submit taps', async () => {
    const wrapper = mount(SeeExpenseCard, {
      props: { title: 'MP 报销', expenseNo: 'BX1', amount: '3280.5', itemCount: 4, status: 'draft' }
    })
    expect((wrapper.vm as any).status).toBe('draft')
    expect(wrapper.find('.see-expense-card__amount').text()).toBe('¥3,280.50')
    expect(wrapper.find('.see-expense-card__items').text()).toBe('共 4 条明细')
    expect(wrapper.find('.see-expense-card__status').text()).toBe('草稿')
    const buttons = wrapper.findAll('.see-expense-card__button')
    expect(buttons.map((b) => b.text())).toEqual(['编辑', '提交'])
    await buttons[0].trigger('tap')
    await buttons[1].trigger('tap')
    expect(wrapper.emitted('onEdit')).toEqual([['draft']])
    expect(wrapper.emitted('onSubmit')).toEqual([[]])
    expect(wrapper.emitted('onClick')).toBeUndefined()
    wrapper.unmount()
  })

  it('shows detail and edit for rejected, copies expense no and blocks actions when disabled', async () => {
    const spy = vi.fn()
    ;(globalThis as any).uni = { ...((globalThis as any).uni || {}), setClipboardData: spy }
    const wrapper = mount(SeeExpenseCard, { props: { title: 'MP 报销', expenseNo: 'BX2', amount: -1, status: 'rejected' } })
    expect((wrapper.vm as any).amount).toBe(0)
    expect(wrapper.find('.see-expense-card__amount').text()).toBe('¥0.00')
    const buttons = wrapper.findAll('.see-expense-card__button')
    expect(buttons.map((b) => b.text())).toEqual(['查看详情', '编辑'])
    await buttons[0].trigger('tap')
    await buttons[1].trigger('tap')
    expect(wrapper.emitted('onDetail')).toEqual([['rejected']])
    expect(wrapper.emitted('onEdit')).toEqual([['rejected']])
    await wrapper.find('.see-expense-card__copy').trigger('tap')
    expect(spy).toHaveBeenCalledTimes(1)
    spy.mock.calls[0][0].success()
    expect(wrapper.emitted('onCopy')).toEqual([['BX2']])
    await wrapper.setProps({ status: 'draft', isDisabled: true })
    const disabledButtons = wrapper.findAll('.see-expense-card__button')
    await disabledButtons[1].trigger('tap')
    expect(wrapper.emitted('onSubmit')).toBeUndefined()
    wrapper.unmount()
  })
})
