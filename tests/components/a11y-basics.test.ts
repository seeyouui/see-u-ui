import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import SeeSwitch from '../../uni_modules/see-u-ui/components/see-switch/see-switch.vue'
import SeeLoadingPage from '../../uni_modules/see-u-ui/components/see-loading-page/see-loading-page.vue'
import SeeNoNetwork from '../../uni_modules/see-u-ui/components/see-no-network/see-no-network.vue'
import SeeEmpty from '../../uni_modules/see-u-ui/components/see-empty/see-empty.vue'
import SeeOverlay from '../../uni_modules/see-u-ui/components/see-overlay/see-overlay.vue'
import SeeButton from '../../uni_modules/see-u-ui/components/see-button/see-button.vue'

describe('a11y basics', () => {
  it('SeeSwitch exposes role=switch and aria-checked', async () => {
    const wrapper = mount(SeeSwitch, { props: { modelValue: true } })
    const root = wrapper.find('.see-switch')
    expect(root.attributes('role')).toBe('switch')
    expect(root.attributes('aria-checked')).toBe('true')
    await wrapper.setProps({ modelValue: false })
    expect(wrapper.find('.see-switch').attributes('aria-checked')).toBe('false')
  })

  it('SeeLoadingPage mask is a polite status region while loading', () => {
    const wrapper = mount(SeeLoadingPage, {
      props: { loading: true, message: '加载中...' }
    })
    const mask = wrapper.find('.see-loading-page__mask')
    expect(mask.attributes('role')).toBe('status')
    expect(mask.attributes('aria-live')).toBe('polite')
    expect(mask.attributes('aria-busy')).toBe('true')
  })

  it('SeeNoNetwork is an alert with a labeled retry button', () => {
    const wrapper = mount(SeeNoNetwork, {
      props: { show: true, autoCheck: false, text: '断网了', retryText: '重试' }
    })
    const root = wrapper.find('.see-no-network')
    expect(root.attributes('role')).toBe('alert')
    expect(root.attributes('aria-label')).toBe('断网了')
    const retry = wrapper.find('.see-no-network__retry')
    expect(retry.attributes('role')).toBe('button')
    expect(retry.attributes('aria-label')).toBe('重试')
  })

  it('SeeEmpty is a status region; action is a button', () => {
    const wrapper = mount(SeeEmpty, {
      props: { title: '暂无数据', isShowAction: true, actionText: '刷新' }
    })
    expect(wrapper.find('.see-empty').attributes('role')).toBe('status')
    expect(wrapper.find('.see-empty__action').attributes('role')).toBe('button')
    expect(wrapper.find('.see-empty__action').attributes('aria-label')).toBe('刷新')
  })

  it('SeeOverlay is presentation / aria-hidden', () => {
    const wrapper = mount(SeeOverlay, { props: { show: true } })
    const root = wrapper.find('.see-overlay')
    expect(root.attributes('role')).toBe('presentation')
    expect(root.attributes('aria-hidden')).toBe('true')
  })

  it('SeeButton sets aria-busy while loading', () => {
    const wrapper = mount(SeeButton, { props: { title: '提交', loading: true } })
    const btn = wrapper.find('button')
    expect(btn.attributes('aria-busy')).toBe('true')
    expect(btn.attributes('aria-disabled')).toBe('true')
    expect(btn.attributes('aria-label')).toBeTruthy()
  })
})
