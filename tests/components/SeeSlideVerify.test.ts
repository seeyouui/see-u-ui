import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import SeeSlideVerify from '../../uni_modules/see-u-ui/components/see-slide-verify/see-slide-verify.vue'

describe('SeeSlideVerify', () => {
  it('verifies when dragged past threshold via touch and emits onSuccess', async () => {
    const wrapper = mount(SeeSlideVerify, {
      props: { modelValue: false, trackWidth: 300, sliderWidth: 50, threshold: 0.9 }
    })
    const slider = wrapper.find('.see-slide-verify__slider')
    await slider.trigger('touchstart', { touches: [{ clientX: 0 }] })
    expect(wrapper.emitted('onStart')).toHaveLength(1)

    // maxOffset = 250; 240/250 = 0.96 >= 0.9
    await slider.trigger('touchmove', { touches: [{ clientX: 240 }] })
    await slider.trigger('touchend')

    expect(wrapper.emitted('update:modelValue')?.[0]?.[0]).toBe(true)
    expect(wrapper.emitted('onSuccess')).toHaveLength(1)
    expect(wrapper.find('.see-slide-verify').classes()).toContain('see-slide-verify--verified')
  })

  it('snaps back and emits onFail when released before threshold', async () => {
    const wrapper = mount(SeeSlideVerify, {
      props: { modelValue: false, trackWidth: 300, sliderWidth: 50 }
    })
    const slider = wrapper.find('.see-slide-verify__slider')
    await slider.trigger('touchstart', { touches: [{ clientX: 10 }] })
    await slider.trigger('touchmove', { touches: [{ clientX: 25 }] })
    await slider.trigger('touchend')

    expect(wrapper.emitted('onFail')).toHaveLength(1)
    expect(wrapper.emitted('onSuccess')).toBeFalsy()
  })

  it('supports exposed reset() and keyboard Enter on H5', async () => {
    const wrapper = mount(SeeSlideVerify, {
      props: { modelValue: false, trackWidth: 260, sliderWidth: 40 }
    })
    await wrapper.find('.see-slide-verify').trigger('keydown', { key: 'Enter' })
    expect(wrapper.emitted('update:modelValue')?.[0]?.[0]).toBe(true)

    const vm = wrapper.vm as unknown as { reset: () => void }
    vm.reset()
    expect(wrapper.emitted('onReset')).toHaveLength(1)
    expect(wrapper.emitted('update:modelValue')?.[1]?.[0]).toBe(false)
  })

  it('ignores drag when disabled', async () => {
    const wrapper = mount(SeeSlideVerify, {
      props: { modelValue: false, isDisabled: true, trackWidth: 300, sliderWidth: 50 }
    })
    const slider = wrapper.find('.see-slide-verify__slider')
    await slider.trigger('touchstart', { touches: [{ clientX: 0 }] })
    await slider.trigger('touchmove', { touches: [{ clientX: 300 }] })
    await slider.trigger('touchend')

    expect(wrapper.emitted('onStart')).toBeFalsy()
    expect(wrapper.emitted('onSuccess')).toBeFalsy()
  })
})
