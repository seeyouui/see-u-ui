import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import { nextTick } from 'vue'
import SeePasswordStrength from '../../uni_modules/see-u-ui/components/see-password-strength/see-password-strength.vue'

describe('SeePasswordStrength (MP-WEIXIN)', () => {
  it('updates strength when password prop changes', async () => {
    const wrapper = mount(SeePasswordStrength, { props: { password: '123456' } })
    await nextTick()
    expect(wrapper.emitted('onChange')?.[0]?.[0]).toBeGreaterThanOrEqual(1)
    await wrapper.setProps({ password: 'Abc123!@#' })
    await nextTick()
    const last = wrapper.emitted('onChange')!.at(-1)!
    expect(Number(last[0])).toBeGreaterThanOrEqual(2)
    wrapper.unmount()
  })
})
