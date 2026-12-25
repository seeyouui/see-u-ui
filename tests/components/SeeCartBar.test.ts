import { describe, it, expect, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import SeeCartBar from '../../uni_modules/see-u-ui/components/see-cart-bar/see-cart-bar.vue'

describe('SeeCartBar', () => {
  it('renders total, count and checkout label with count', async () => {
    const wrapper = mount(SeeCartBar, { props: { checkedCount: 2, totalPrice: '148.5' } })
    expect(wrapper.find('.see-cart-bar__price').text()).toBe('148.50')
    expect(wrapper.find('.see-cart-bar__count').text()).toContain('2')
    expect(wrapper.find('.see-cart-bar__btn--checkout').text()).toContain('(2)')
    expect(wrapper.classes()).toContain('see-cart-bar--fixed')
    await wrapper.find('.see-cart-bar__btn--checkout').trigger('tap')
    expect(wrapper.emitted('onCheckout')).toHaveLength(1)
  })

  it('toggles select all and emits v-model update', async () => {
    const wrapper = mount(SeeCartBar, { props: { isCheckedAll: false, checkedCount: 1 } })
    await wrapper.find('.see-cart-bar__check').trigger('tap')
    expect(wrapper.emitted('update:isCheckedAll')?.[0]?.[0]).toBe(true)
    expect(wrapper.emitted('onCheckAll')?.[0]?.[0]).toBe(true)
    const on = mount(SeeCartBar, { props: { isCheckedAll: true, checkedCount: 1 } })
    expect(on.find('.see-cart-bar__box--on').exists()).toBe(true)
    await on.find('.see-cart-bar__check').trigger('tap')
    expect(on.emitted('onCheckAll')?.[0]?.[0]).toBe(false)
  })

  it('disables checkout when nothing is selected or disabled', async () => {
    const empty = mount(SeeCartBar, { props: { checkedCount: 0 } })
    expect(empty.find('.see-cart-bar__btn--disabled').exists()).toBe(true)
    await empty.find('.see-cart-bar__btn--checkout').trigger('tap')
    expect(empty.emitted('onCheckout')).toBeUndefined()
    const disabled = mount(SeeCartBar, { props: { checkedCount: 2, isDisabled: true } })
    await disabled.find('.see-cart-bar__btn--checkout').trigger('tap')
    expect(disabled.emitted('onCheckout')).toBeUndefined()
  })

  it('edit mode shows delete instead of total and emits onDelete', async () => {
    const wrapper = mount(SeeCartBar, { props: { isEdit: true, checkedCount: 1, deleteText: '移除' } })
    expect(wrapper.find('.see-cart-bar__total').exists()).toBe(false)
    expect(wrapper.find('.see-cart-bar__btn--checkout').exists()).toBe(false)
    expect(wrapper.find('.see-cart-bar__btn--delete').text()).toBe('移除')
    await wrapper.find('.see-cart-bar__btn--delete').trigger('tap')
    expect(wrapper.emitted('onDelete')).toHaveLength(1)
  })
})

// ===== Batch 26 regression: keyboard, disabled select-all, invalid price/count =====
describe('SeeCartBar regression (batch 26)', () => {
  it('gives the select-all checkbox and action buttons a tabindex and removes disabled ones from the tab order', () => {
    const w = mount(SeeCartBar, { props: { checkedCount: 2 } })
    expect(w.find('.see-cart-bar__check').attributes('tabindex')).toBe('0')
    expect(w.find('.see-cart-bar__btn--checkout').attributes('tabindex')).toBe('0')
    const empty = mount(SeeCartBar, { props: { checkedCount: 0, isEdit: true } })
    expect(empty.find('.see-cart-bar__btn--delete').attributes('tabindex')).toBe('-1')
    const d = mount(SeeCartBar, { props: { checkedCount: 2, isDisabled: true } })
    expect(d.find('.see-cart-bar__check').attributes('tabindex')).toBe('-1')
    expect(d.find('.see-cart-bar__check').attributes('aria-disabled')).toBe('true')
    expect(d.find('.see-cart-bar__btn--checkout').attributes('tabindex')).toBe('-1')
  })

  it('toggles select all and checks out with Enter or Space, prevents Space scroll and ignores repeats', async () => {
    const w = mount(SeeCartBar, { props: { checkedCount: 2 } })
    const prevent = vi.fn()
    await w.find('.see-cart-bar__check').trigger('keydown', { key: ' ', preventDefault: prevent })
    expect(prevent).toHaveBeenCalledTimes(1)
    expect(w.emitted('onCheckAll')?.[0]?.[0]).toBe(true)
    await w.find('.see-cart-bar__check').trigger('keydown', { key: 'Enter', repeat: true })
    await w.find('.see-cart-bar__check').trigger('keydown', { key: 'a' })
    expect(w.emitted('onCheckAll')).toHaveLength(1)

    await w.find('.see-cart-bar__btn--checkout').trigger('keydown', { key: 'Enter' })
    expect(w.emitted('onCheckout')).toHaveLength(1)
    await w.find('.see-cart-bar__btn--checkout').trigger('keydown', { key: ' ', repeat: true })
    expect(w.emitted('onCheckout')).toHaveLength(1)
  })

  it('deletes with Enter in edit mode', async () => {
    const w = mount(SeeCartBar, { props: { isEdit: true, checkedCount: 1 } })
    await w.find('.see-cart-bar__btn--delete').trigger('keydown', { key: 'Enter' })
    expect(w.emitted('onDelete')).toHaveLength(1)
  })

  it('does not toggle select all when disabled, including through the exposed toggleAll', async () => {
    const w = mount(SeeCartBar, { props: { checkedCount: 2, isDisabled: true } })
    await w.find('.see-cart-bar__check').trigger('tap')
    await w.find('.see-cart-bar__check').trigger('keydown', { key: 'Enter' })
    ;(w.vm as unknown as { toggleAll: () => void }).toggleAll()
    expect(w.emitted('onCheckAll')).toBeUndefined()
    expect(w.emitted('update:isCheckedAll')).toBeUndefined()
  })

  it('treats NaN, infinite or negative checkedCount as empty and floors a fractional count', async () => {
    for (const checkedCount of [NaN, Infinity, -2]) {
      const w = mount(SeeCartBar, { props: { checkedCount } })
      await w.find('.see-cart-bar__btn--checkout').trigger('tap')
      expect(w.emitted('onCheckout'), String(checkedCount)).toBeUndefined()
      expect(w.find('.see-cart-bar__count').text(), String(checkedCount)).not.toMatch(/NaN|Infinity|-/)
      expect(w.find('.see-cart-bar__btn--checkout').text(), String(checkedCount)).not.toMatch(/NaN|Infinity/)
      expect(w.find('.see-cart-bar__btn--checkout').attributes('aria-disabled')).toBe('true')
    }
    const f = mount(SeeCartBar, { props: { checkedCount: 1.5 } })
    expect(f.find('.see-cart-bar__btn--checkout').text()).toContain('(1)')
    expect(f.find('.see-cart-bar__count').text()).not.toContain('1.5')
    const s = mount(SeeCartBar, { props: { checkedCount: '2' } as never })
    await s.find('.see-cart-bar__btn--checkout').trigger('tap')
    expect(s.emitted('onCheckout')).toHaveLength(1)
  })

  it('shows 0.00 for a negative, NaN, infinite or non-numeric totalPrice and renders null currency as empty', () => {
    for (const totalPrice of [-3, NaN, Infinity, 'abc', null]) {
      const w = mount(SeeCartBar, { props: { checkedCount: 1, totalPrice } as never })
      expect(w.find('.see-cart-bar__price').text(), String(totalPrice)).toBe('0.00')
    }
    const c = mount(SeeCartBar, { props: { checkedCount: 1, currency: null } as never })
    expect(c.find('.see-cart-bar__currency').text()).toBe('')
  })
})
