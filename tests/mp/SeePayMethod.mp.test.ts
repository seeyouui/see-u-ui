import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import SeePayMethod from '../../uni_modules/see-u-ui/components/see-pay-method/see-pay-method.vue'

describe('SeePayMethod (MP-WEIXIN)', () => {
  it('renders options and emits selection tap', async () => {
    const wrapper = mount(SeePayMethod, {
      props: {
        modelValue: 'a',
        options: [
          { value: 'a', label: 'A' },
          { value: 'b', label: 'B' }
        ]
      }
    })
    expect(wrapper.findAll('.see-pay-method__item')).toHaveLength(2)
    await wrapper.findAll('.see-pay-method__item')[1].trigger('tap')
    expect(wrapper.emitted('update:modelValue')?.[0]?.[0]).toBe('b')
    wrapper.unmount()
  })
})
