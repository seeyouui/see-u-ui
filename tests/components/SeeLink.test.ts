import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { mount } from '@vue/test-utils'
import SeeLink from '../../uni_modules/see-u-ui/components/see-link/see-link.vue'

vi.mock('../../uni_modules/see-u-ui/locale', () => ({
  useI18n: () => ({ t: (k: string) => k })
}))

describe('SeeLink', () => {
  let openSpy: ReturnType<typeof vi.spyOn>

  beforeEach(() => {
    openSpy = vi.spyOn(window, 'open').mockImplementation(() => null)
  })

  afterEach(() => {
    openSpy.mockRestore()
  })

  it('renders text and type class', () => {
    const wrapper = mount(SeeLink, { props: { text: '文档', type: 'primary' } })
    expect(wrapper.text()).toBe('文档')
    expect(wrapper.classes().join(' ')).toContain('primary')
  })

  it('adds underline class when isLine', () => {
    const wrapper = mount(SeeLink, { props: { text: 'a', isLine: true } })
    expect(wrapper.classes().join(' ')).toContain('href')
  })

  it('applies custom color style and skips type class', () => {
    const wrapper = mount(SeeLink, { props: { text: 'c', color: '#f00', type: 'primary' } })
    expect(wrapper.classes().join(' ')).not.toContain('primary')
    const style = wrapper.attributes('style') || ''
    expect(style.includes('#f00') || style.includes('rgb')).toBe(true)
  })

  it('emits onClick', async () => {
    const wrapper = mount(SeeLink, { props: { text: 'tap' } })
    await wrapper.trigger('click')
    expect(wrapper.emitted('onClick')).toBeTruthy()
  })

  it('opens http href on click in H5', async () => {
    const wrapper = mount(SeeLink, { props: { text: 'go', href: 'https://www.seeuui.cn' } })
    await wrapper.trigger('click')
    expect(openSpy).toHaveBeenCalled()
  })

  it('applies font size style', () => {
    const wrapper = mount(SeeLink, { props: { text: 's', size: 20 } })
    const style = wrapper.attributes('style') || ''
    expect(style.includes('20')).toBe(true)
  })
})
