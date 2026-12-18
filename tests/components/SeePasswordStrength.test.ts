import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import { nextTick } from 'vue'
import SeePasswordStrength from '../../uni_modules/see-u-ui/components/see-password-strength/see-password-strength.vue'

describe('SeePasswordStrength', () => {
  it('rates empty / weak / strong passwords and emits onChange', async () => {
    const wrapper = mount(SeePasswordStrength, { props: { password: '' } })
    expect(wrapper.emitted('onChange')?.[0]?.[0]).toBe(0)
    expect(wrapper.findAll('.see-password-strength__bar--active')).toHaveLength(0)

    await wrapper.setProps({ password: 'abc' })
    await nextTick()
    const weak = wrapper.emitted('onChange')!.at(-1)!
    expect(weak[0]).toBe(1)
    expect(Number(weak[1])).toBeGreaterThan(0)

    await wrapper.setProps({ password: 'Abcdef12!xyz' })
    await nextTick()
    const strong = wrapper.emitted('onChange')!.at(-1)!
    expect(Number(strong[0])).toBeGreaterThanOrEqual(3)
    expect(wrapper.findAll('.see-password-strength__bar--active').length).toBeGreaterThanOrEqual(3)
  })

  it('supports custom labels and hiding bar/label', async () => {
    const wrapper = mount(SeePasswordStrength, {
      props: {
        password: 'Abcdef12!',
        labels: ['W', 'M', 'S', 'V'],
        isShowBar: false
      }
    })
    await nextTick()
    expect(wrapper.find('.see-password-strength__bars').exists()).toBe(false)
    expect(wrapper.text()).toMatch(/[WMSV]/)
  })
})
