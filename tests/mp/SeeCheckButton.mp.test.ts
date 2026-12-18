import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import SeeCheckButton from '../../uni_modules/see-u-ui/components/see-check-button/see-check-button.vue'

describe('SeeCheckButton (MP-WEIXIN)', () => {
  it('selects option on tap', async () => {
    const wrapper = mount(SeeCheckButton, {
      props: {
        modelValue: undefined,
        options: [
          { value: 1, label: 'One' },
          { value: 2, label: 'Two' }
        ]
      }
    })
    await wrapper.findAll('.see-check-button__item')[0].trigger('tap')
    expect(wrapper.emitted('update:modelValue')?.[0]?.[0]).toBe(1)
    expect(wrapper.emitted('onChange')?.[0]?.[1]).toEqual({ value: 1, label: 'One' })
    wrapper.unmount()
  })
})
