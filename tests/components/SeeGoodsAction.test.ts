import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import { h } from 'vue'
import SeeGoodsAction from '../../uni_modules/see-u-ui/components/see-goods-action/see-goods-action.vue'
import SeeGoodsActionIcon from '../../uni_modules/see-u-ui/components/see-goods-action/see-goods-action-icon.vue'
import SeeGoodsActionButton from '../../uni_modules/see-u-ui/components/see-goods-action/see-goods-action-button.vue'

describe('SeeGoodsAction', () => {
  it('renders toolbar with fixed and safe classes', () => {
    const wrapper = mount(SeeGoodsAction, {
      props: { isFixed: true, isSafeArea: true },
      slots: { default: () => 'content' }
    })
    const root = wrapper.find('.see-goods-action')
    expect(root.attributes('role')).toBe('toolbar')
    expect(root.classes()).toContain('see-goods-action--fixed')
    expect(root.classes()).toContain('see-goods-action--safe')
  })

  it('icon emits onClick and shows badge / dot', async () => {
    const withBadge = mount(SeeGoodsActionIcon, {
      props: { icon: '🛒', text: '购物车', badge: 12 }
    })
    expect(withBadge.find('.see-goods-action-icon__badge-text').text()).toBe('12')
    await withBadge.trigger('tap')
    expect(withBadge.emitted('onClick')).toBeTruthy()

    const withDot = mount(SeeGoodsActionIcon, {
      props: { icon: '⭐', text: '收藏', isDot: true }
    })
    expect(withDot.find('.see-goods-action-icon__dot').exists()).toBe(true)

    const disabled = mount(SeeGoodsActionIcon, {
      props: { icon: '💬', text: '客服', isDisabled: true }
    })
    await disabled.trigger('tap')
    expect(disabled.emitted('onClick')).toBeFalsy()
  })

  it('button emits onClick and respects disabled / loading', async () => {
    const btn = mount(SeeGoodsActionButton, {
      props: { text: '立即购买', type: 'error' }
    })
    expect(btn.classes()).toContain('see-goods-action-button--error')
    await btn.trigger('tap')
    expect(btn.emitted('onClick')).toBeTruthy()

    const disabled = mount(SeeGoodsActionButton, {
      props: { text: '加入购物车', isDisabled: true }
    })
    await disabled.trigger('tap')
    expect(disabled.emitted('onClick')).toBeFalsy()

    const loading = mount(SeeGoodsActionButton, {
      props: { text: '提交', isLoading: true }
    })
    expect(loading.text()).toContain('加载中')
    await loading.trigger('tap')
    expect(loading.emitted('onClick')).toBeFalsy()
  })

  it('composes icon and button children', () => {
    const wrapper = mount(SeeGoodsAction, {
      slots: {
        default: () => [h(SeeGoodsActionIcon, { icon: '💬', text: '客服' }), h(SeeGoodsActionButton, { text: '立即购买', type: 'error' })]
      }
    })
    expect(wrapper.find('.see-goods-action-icon').exists()).toBe(true)
    expect(wrapper.find('.see-goods-action-button').exists()).toBe(true)
  })
})
