import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import SeeLicensePlate from '../../uni_modules/see-u-ui/components/see-license-plate/see-license-plate.vue'

describe('SeeLicensePlate (MP-WEIXIN)', () => {
  it('renders plate and handles cell tap', async () => {
    const wrapper = mount(SeeLicensePlate, { props: { modelValue: '粤B88888' } })
    expect(wrapper.findAll('.see-license-plate__char')).toHaveLength(7)
    await wrapper.findAll('.see-license-plate__cell')[1].trigger('tap')
    expect(wrapper.emitted('onCellClick')?.[0]?.[0]).toBe(1)
    wrapper.unmount()
  })
})
