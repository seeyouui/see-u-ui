import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import { SeeAvatar } from '../../uni_modules/see-u-ui/components/see-avatar'

const mountAvatar = (props: Record<string, unknown> = {}) => mount(SeeAvatar, { props })

describe('SeeAvatar', () => {
  it('renders image when src provided', () => {
    const wrapper = mountAvatar({ src: 'https://www.seeuui.cn/logo.png' })
    expect(wrapper.find('.see-avatar').exists()).toBe(true)
    expect(wrapper.find('.see-avatar__image').exists()).toBe(true)
    expect(wrapper.find('.see-avatar').attributes('role')).toBe('img')
  })

  it('renders text fallback and shortens CJK / latin', async () => {
    const wrapper = mountAvatar({ text: '张三' })
    expect(wrapper.find('.see-avatar__text').text()).toBe('三')
    await wrapper.setProps({ text: 'abcd' })
    expect(wrapper.find('.see-avatar__text').text()).toBe('AB')
  })

  it('applies size presets and numeric size', () => {
    const large = mountAvatar({ text: 'A', size: 'large' })
    expect(large.find('.see-avatar').attributes('style') || '').toContain('128rpx')
    const custom = mountAvatar({ text: 'A', size: 96 })
    expect(custom.find('.see-avatar').attributes('style') || '').toContain('96rpx')
  })

  it('applies shape class', () => {
    const wrapper = mountAvatar({ text: 'A', shape: 'square' })
    expect(wrapper.find('.see-avatar').classes()).toContain('see-avatar--square')
  })

  it('emits onClick', async () => {
    const wrapper = mountAvatar({ text: 'A' })
    await wrapper.find('.see-avatar').trigger('tap')
    expect(wrapper.emitted('onClick')).toBeTruthy()
  })

  it('falls back when image errors', async () => {
    const wrapper = mountAvatar({ src: 'https://invalid.example/x.png', text: 'X' })
    await wrapper.find('.see-avatar__image').trigger('error')
    expect(wrapper.emitted('onError')).toBeTruthy()
    expect(wrapper.find('.see-avatar__text').exists()).toBe(true)
  })

  it('renders the icon placeholder without global component registration', () => {
    const wrapper = mountAvatar({})
    expect(wrapper.get('.see-avatar__icon .see-icon__text').text()).toBe('👤')
  })
})
