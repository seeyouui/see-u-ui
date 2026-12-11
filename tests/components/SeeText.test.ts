import { describe, it, expect, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import { defineComponent, h } from 'vue'
import SeeText from '../../uni_modules/see-u-ui/components/see-text/see-text.vue'

vi.mock('../../uni_modules/see-u-ui/locale', () => ({
  useI18n: () => ({ t: (k: string) => k })
}))

const SeeLinkStub = defineComponent({
  name: 'SeeLink',
  props: {
    text: { type: [String, Number], default: '' },
    type: { type: String, default: 'info' },
    href: { type: String, default: '' },
    size: { type: [String, Number], default: 16 }
  },
  setup: (props) => () => h('text', { class: 'see-link-stub' }, String(props.text))
})

const mountText = (props: Record<string, unknown> = {}) =>
  mount(SeeText, {
    props,
    global: { stubs: { 'see-link': SeeLinkStub } }
  })

describe('SeeText', () => {
  it('renders plain text mode by default', () => {
    const wrapper = mountText({ text: '你好 SeeYouUI' })
    expect(wrapper.text()).toContain('你好 SeeYouUI')
  })

  it('applies type class for text mode', () => {
    const wrapper = mountText({ text: 'hi', type: 'primary' })
    expect(wrapper.html()).toContain('primary')
  })

  it('renders link mode via SeeLink stub', () => {
    const wrapper = mountText({ mode: 'link', text: '官网', href: 'https://www.seeuui.cn' })
    expect(wrapper.find('.see-link-stub').exists()).toBe(true)
    expect(wrapper.text()).toContain('官网')
  })

  it('renders phone mode text', () => {
    const wrapper = mountText({ mode: 'phone', text: '13800138000' })
    expect(wrapper.text()).toContain('138')
  })

  it('renders price mode', () => {
    const wrapper = mountText({ mode: 'price', text: '99.9' })
    expect(wrapper.text()).toMatch(/99/)
  })

  it('supports custom color style', () => {
    const wrapper = mountText({ text: 'c', color: '#123456' })
    const html = wrapper.html()
    expect(html.includes('#123456') || html.includes('rgb(18, 52, 86)')).toBe(true)
  })
})
