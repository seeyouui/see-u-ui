import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import SeeSlideVerify from '../../uni_modules/see-u-ui/components/see-slide-verify/see-slide-verify.vue'

describe('SeeSlideVerify (MP-WEIXIN)', () => {
  it('completes touch verification and supports reset', async () => {
    const wrapper = mount(SeeSlideVerify, {
      props: { modelValue: false, trackWidth: 280, sliderWidth: 48 }
    })
    const slider = wrapper.find('.see-slide-verify__slider')
    await slider.trigger('touchstart', { touches: [{ clientX: 0 }] })
    await slider.trigger('touchmove', { touches: [{ clientX: 250 }] })
    await slider.trigger('touchend')

    expect(wrapper.emitted('update:modelValue')?.[0]?.[0]).toBe(true)
    expect(wrapper.emitted('onSuccess')).toHaveLength(1)

    const vm = wrapper.vm as unknown as { reset: () => void }
    vm.reset()
    expect(wrapper.emitted('onReset')).toHaveLength(1)
    wrapper.unmount()
  })
})
