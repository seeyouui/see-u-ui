import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import { SeeLoadingPage } from '../../uni_modules/see-u-ui/components/see-loading-page'

describe('SeeLoadingPage', () => {
  it('shows loading mask when loading is true (default)', () => {
    const wrapper = mount(SeeLoadingPage)
    expect(wrapper.get<HTMLElement>('.see-loading-page__mask').element.style.display).not.toBe('none')
    // 内容区域始终渲染（保留页面状态），由遮罩覆盖
    expect(wrapper.find('.see-loading-page__body').exists()).toBe(true)
  })

  it('shows slot content when loading is false', () => {
    const wrapper = mount(SeeLoadingPage, {
      props: { loading: false },
      slots: {
        default: '<div class="test-content">Hello</div>'
      }
    })
    expect(wrapper.get<HTMLElement>('.see-loading-page__mask').element.style.display).toBe('none')
    expect(wrapper.find('.see-loading-page__body').exists()).toBe(true)
    expect(wrapper.find('.test-content').text()).toBe('Hello')
  })

  it('renders custom message text', () => {
    const wrapper = mount(SeeLoadingPage, {
      props: { loading: true, message: '正在加载数据...' }
    })
    expect(wrapper.find('.see-loading-page__message').text()).toBe('正在加载数据...')
  })

  it('falls back to the localized default message when message is empty', () => {
    const wrapper = mount(SeeLoadingPage, {
      props: { loading: true, message: '' }
    })
    const message = wrapper.find('.see-loading-page__message')
    expect(message.exists()).toBe(true)
    expect(message.text().length).toBeGreaterThan(0)
  })

  it('hides message text when isShowMessage is false', () => {
    const wrapper = mount(SeeLoadingPage, {
      props: { loading: true, message: '加载中...', isShowMessage: false }
    })
    expect(wrapper.find('.see-loading-page__message').exists()).toBe(false)
  })

  it('still hides message when isShowMessage is false even with empty message', () => {
    const wrapper = mount(SeeLoadingPage, {
      props: { loading: true, message: '', isShowMessage: false }
    })
    expect(wrapper.find('.see-loading-page__message').exists()).toBe(false)
  })

  it('applies fullscreen class when isFullscreen is true', () => {
    const wrapper = mount(SeeLoadingPage, {
      props: { loading: true, isFullscreen: true }
    })
    expect(wrapper.find('.see-loading-page__mask--fullscreen').exists()).toBe(true)
  })

  it('does not apply fullscreen class when isFullscreen is false', () => {
    const wrapper = mount(SeeLoadingPage, {
      props: { loading: true, isFullscreen: false }
    })
    expect(wrapper.find('.see-loading-page__mask--fullscreen').exists()).toBe(false)
  })

  it('renders its loading icon without global component registration', () => {
    const wrapper = mount(SeeLoadingPage, {
      props: { loading: true, iconType: 'circular', iconSize: '42px' }
    })
    expect(wrapper.getComponent({ name: 'SeeLoadingIcon' }).props()).toMatchObject({ type: 'circular', size: '42px' })
    expect(wrapper.find('.see-loading-icon__circular-dot').exists()).toBe(true)
  })

  it('applies custom background color', () => {
    const wrapper = mount(SeeLoadingPage, {
      props: { loading: true, background: '#f5f5f5' }
    })
    const mask = wrapper.find('.see-loading-page__mask')
    // jsdom 会把十六进制颜色规范化为 rgb()
    expect(mask.attributes('style')).toContain('rgb(245, 245, 245)')
  })

  it('applies zIndex when fullscreen', () => {
    const wrapper = mount(SeeLoadingPage, {
      props: { loading: true, isFullscreen: true, zIndex: 1000 }
    })
    const mask = wrapper.find('.see-loading-page__mask')
    expect(mask.attributes('style')).toContain('1000')
  })

  it('does not apply zIndex when not fullscreen', () => {
    const wrapper = mount(SeeLoadingPage, {
      props: { loading: true, isFullscreen: false, zIndex: 1000 }
    })
    const mask = wrapper.find('.see-loading-page__mask')
    expect(mask.attributes('style')).not.toContain('1000')
  })
})
