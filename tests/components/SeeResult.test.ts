import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import SeeResult from '../../uni_modules/see-u-ui/components/see-result/see-result.vue'

describe('SeeResult', () => {
  it('renders status role and default info title', () => {
    const wrapper = mount(SeeResult)
    expect(wrapper.attributes('role')).toBe('status')
    expect(wrapper.classes()).toContain('see-result--info')
    expect(wrapper.text()).toContain('提示')
  })

  it('uses success preset title and class', () => {
    const wrapper = mount(SeeResult, { props: { status: 'success' } })
    expect(wrapper.classes()).toContain('see-result--success')
    expect(wrapper.text()).toContain('操作成功')
  })

  it('overrides title and description', () => {
    const wrapper = mount(SeeResult, {
      props: { status: 'error', title: '失败了', description: '请重试' }
    })
    expect(wrapper.text()).toContain('失败了')
    expect(wrapper.text()).toContain('请重试')
  })

  it('emits onPrimary / onSecondary', async () => {
    const wrapper = mount(SeeResult, {
      props: { primaryText: '确定', secondaryText: '取消' }
    })
    await wrapper.find('.see-result__btn--primary').trigger('tap')
    await wrapper.find('.see-result__btn--secondary').trigger('tap')
    expect(wrapper.emitted('onPrimary')).toBeTruthy()
    expect(wrapper.emitted('onSecondary')).toBeTruthy()
  })

  it('hides buttons when texts empty', () => {
    const wrapper = mount(SeeResult, { props: { status: 'waiting' } })
    expect(wrapper.find('.see-result__btn--primary').exists()).toBe(false)
  })

  it('renders image when provided', () => {
    const wrapper = mount(SeeResult, {
      props: { image: 'https://www.seeuui.cn/logo.png' }
    })
    expect(wrapper.find('.see-result__image').exists()).toBe(true)
  })

  it('renders default slot content', () => {
    const wrapper = mount(SeeResult, {
      slots: { default: '<text class="slot-x">extra</text>' }
    })
    expect(wrapper.find('.slot-x').exists()).toBe(true)
  })
})
