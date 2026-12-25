import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import SeeDelivery from '../../uni_modules/see-u-ui/components/see-delivery/see-delivery.vue'

describe('SeeDelivery (MP-WEIXIN)', () => {
  it('renders options and emits selection tap', async () => {
    const wrapper = mount(SeeDelivery, {
      props: {
        modelValue: 'a',
        options: [
          { value: 'a', label: 'A', fee: 3 },
          { value: 'b', label: 'B', fee: 0 }
        ]
      }
    })
    expect(wrapper.findAll('.see-delivery__item')).toHaveLength(2)
    await wrapper.findAll('.see-delivery__item')[1].trigger('tap')
    expect(wrapper.emitted('update:modelValue')?.[0]?.[0]).toBe('b')
    wrapper.unmount()
  })
})
