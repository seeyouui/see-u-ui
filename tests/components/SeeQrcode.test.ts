import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import SeeQrcode from '../../uni_modules/see-u-ui/components/see-qrcode/see-qrcode.vue'
import { encodeQrMatrix } from '../../uni_modules/see-u-ui/utils/shared/qrcode'

describe('encodeQrMatrix', () => {
  it('builds finder patterns for short text', () => {
    const m = encodeQrMatrix('HELLO', 'M')
    expect(m.length).toBeGreaterThanOrEqual(21)
    expect(m[0][0]).toBe(true)
    expect(m[3][3]).toBe(true)
    expect(m[1][1]).toBe(false)
  })

  it('grows version for longer payloads', () => {
    const short = encodeQrMatrix('a', 'L')
    const long = encodeQrMatrix('https://www.seeuui.cn/components/qrcode/', 'M')
    expect(long.length).toBeGreaterThanOrEqual(short.length)
  })
})

describe('SeeQrcode', () => {
  it('renders img role and svg data url', () => {
    const wrapper = mount(SeeQrcode, { props: { value: 'https://www.seeuui.cn' } })
    expect(wrapper.attributes('role')).toBe('img')
    const img = wrapper.find('.see-qrcode__image')
    expect(img.exists()).toBe(true)
    expect(img.attributes('src') || '').toContain('data:image/svg+xml')
  })

  it('applies size style', () => {
    const wrapper = mount(SeeQrcode, { props: { value: 'x', size: 120 } })
    expect(wrapper.attributes('style') || '').toContain('120px')
  })

  it('adds bordered class', () => {
    const wrapper = mount(SeeQrcode, { props: { value: 'x', isBordered: true } })
    expect(wrapper.classes()).toContain('see-qrcode--bordered')
  })

  it('emits onClick', async () => {
    const wrapper = mount(SeeQrcode, { props: { value: 'x' } })
    await wrapper.trigger('tap')
    expect(wrapper.emitted('onClick')).toBeTruthy()
  })

  it('renders center icon when provided', () => {
    const wrapper = mount(SeeQrcode, {
      props: { value: 'x', icon: 'https://www.seeuui.cn/logo.png', iconSize: 32 }
    })
    expect(wrapper.find('.see-qrcode__icon').exists()).toBe(true)
  })
})
