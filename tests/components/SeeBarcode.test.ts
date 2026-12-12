import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import SeeBarcode from '../../uni_modules/see-u-ui/components/see-barcode/see-barcode.vue'
import { encodeCode128B } from '../../uni_modules/see-u-ui/utils/shared/barcode'

describe('encodeCode128B', () => {
  it('encodes ASCII and includes start/checksum/stop modules', () => {
    const w = encodeCode128B('A')
    expect(w.length).toBeGreaterThan(10)
    expect(w.reduce((a, b) => a + b, 0)).toBeGreaterThan(20)
  })

  it('rejects non-ASCII', () => {
    expect(() => encodeCode128B('你好')).toThrow()
  })
})

describe('SeeBarcode', () => {
  it('renders image for valid value', () => {
    const wrapper = mount(SeeBarcode, { props: { value: 'SEE123' } })
    const img = wrapper.find('.see-barcode__image')
    expect(img.exists()).toBe(true)
    expect(String(img.attributes('src') || '')).toContain('data:image/svg+xml')
  })

  it('shows human-readable text by default', () => {
    const wrapper = mount(SeeBarcode, { props: { value: 'HELLO' } })
    expect(wrapper.text()).toContain('HELLO')
  })

  it('hides text when isShowText=false', () => {
    const wrapper = mount(SeeBarcode, { props: { value: 'HELLO', isShowText: false } })
    expect(wrapper.find('.see-barcode__text').exists()).toBe(false)
  })

  it('applies bordered class', () => {
    const wrapper = mount(SeeBarcode, { props: { value: 'X', isBordered: true } })
    expect(wrapper.find('.see-barcode--bordered').exists()).toBe(true)
  })

  it('emits onClick on tap', async () => {
    const wrapper = mount(SeeBarcode, { props: { value: 'X' } })
    await wrapper.trigger('tap')
    expect(wrapper.emitted('onClick')).toBeTruthy()
  })

  it('emits onError for invalid value', async () => {
    const wrapper = mount(SeeBarcode, { props: { value: 'ok' } })
    await wrapper.setProps({ value: '中文' })
    expect(wrapper.emitted('onError')).toBeTruthy()
  })

  it('renders empty without value', () => {
    const wrapper = mount(SeeBarcode, { props: { value: '' } })
    expect(wrapper.find('.see-barcode__image').exists()).toBe(false)
  })
})
