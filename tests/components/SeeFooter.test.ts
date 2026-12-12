import { describe, it, expect, beforeEach, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import { nextTick } from 'vue'
import SeeFooter from '../../uni_modules/see-u-ui/components/see-footer/see-footer.vue'

describe('SeeFooter', () => {
  beforeEach(() => {
    // @ts-expect-error uni mock
    globalThis.uni = {
      navigateTo: vi.fn(),
      setClipboardData: vi.fn()
    }
  })

  it('renders copyright and contentinfo role', () => {
    const wrapper = mount(SeeFooter, { props: { copyright: '© 2026' } })
    expect(wrapper.find('.see-footer').attributes('role')).toBe('contentinfo')
    expect(wrapper.text()).toContain('© 2026')
  })

  it('renders links with separator and emits onClickLink', async () => {
    const wrapper = mount(SeeFooter, {
      props: {
        links: [
          { text: 'Docs', url: 'https://www.seeuui.cn' },
          { text: 'About', url: '/pages/index/index' }
        ]
      }
    })
    expect(wrapper.findAll('.see-footer__link')).toHaveLength(2)
    expect(wrapper.find('.see-footer__separator').exists()).toBe(true)
    await wrapper.findAll('.see-footer__link')[1].trigger('tap')
    expect(wrapper.emitted('onClickLink')?.[0]?.[0]).toMatchObject({ text: 'About' })
    expect((globalThis as any).uni.navigateTo).toHaveBeenCalled()
  })

  it('ignores disabled links', async () => {
    const wrapper = mount(SeeFooter, {
      props: { links: [{ text: 'X', url: '/a', isDisabled: true }] }
    })
    await wrapper.find('.see-footer__link').trigger('tap')
    expect(wrapper.emitted('onClickLink')).toBeFalsy()
  })

  it('renders extra and fixed/safe-area classes', () => {
    const wrapper = mount(SeeFooter, {
      props: { copyright: 'c', extra: 'icp', isFixed: true, isSafeArea: true }
    })
    expect(wrapper.text()).toContain('icp')
    expect(wrapper.find('.see-footer').classes()).toContain('see-footer--fixed')
    expect(wrapper.find('.see-footer').classes()).toContain('see-footer--safe-area')
  })

  it('supports default and links slots', () => {
    const wrapper = mount(SeeFooter, {
      slots: {
        default: () => 'slot-copy',
        links: () => 'slot-links'
      }
    })
    expect(wrapper.text()).toContain('slot-copy')
    expect(wrapper.text()).toContain('slot-links')
  })
})
