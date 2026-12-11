import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import SeeSignature from '../../uni_modules/see-u-ui/components/see-signature/see-signature.vue'

describe('SeeSignature', () => {
  it('renders with placeholder and a11y label', () => {
    const wrapper = mount(SeeSignature, {
      props: { placeholder: '请签名', width: '300px', height: '200px' }
    })
    const root = wrapper.find('.see-signature')
    expect(root.exists()).toBe(true)
    expect(root.attributes('role')).toBe('img')
    expect(root.attributes('aria-label')).toBe('请签名')
    expect(wrapper.find('.see-signature__placeholder').text()).toBe('请签名')
  })

  it('exposes clear/isEmpty and emits onClear', async () => {
    const wrapper = mount(SeeSignature)
    const exposed = wrapper.vm as unknown as {
      clear: () => void
      isEmpty: () => boolean
    }
    expect(exposed.isEmpty()).toBe(true)
    exposed.clear()
    expect(wrapper.emitted('onClear')).toBeTruthy()
    expect(wrapper.emitted('onChange')![0]).toEqual([false])
  })

  it('applies disabled class', () => {
    const wrapper = mount(SeeSignature, { props: { isDisabled: true } })
    expect(wrapper.find('.see-signature').classes()).toContain('see-signature--disabled')
  })

  it('exposes toDataURL and toTempFilePath', async () => {
    const wrapper = mount(SeeSignature)
    const exposed = wrapper.vm as unknown as {
      toDataURL: () => Promise<string>
      toTempFilePath: () => Promise<string>
    }
    expect(typeof exposed.toDataURL).toBe('function')
    expect(typeof exposed.toTempFilePath).toBe('function')
    const mp = await exposed.toTempFilePath()
    expect(typeof mp).toBe('string')
  })
})
