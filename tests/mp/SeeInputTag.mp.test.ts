import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import SeeInputTag from '../../uni_modules/see-u-ui/components/see-input-tag/see-input-tag.vue'

describe('SeeInputTag (MP-WEIXIN)', () => {
  it('adds tags via delimiter/confirm and removes via tap', async () => {
    const wrapper = mount(SeeInputTag, {
      props: { modelValue: ['Vue'], delimiter: ',', suggestions: ['Vue', 'MP'] }
    })
    await wrapper.find('.see-input-tag__input').trigger('input', { detail: { value: 'WeChat,' } })
    expect(wrapper.emitted('update:modelValue')?.[0]?.[0]).toEqual(['Vue', 'WeChat'])

    await wrapper.find('.see-input-tag__suggestion').trigger('tap')
    expect(wrapper.emitted('onAdd')?.[1]?.[0]).toBe('MP')

    await wrapper.find('.see-input-tag__remove').trigger('tap')
    expect(wrapper.emitted('onRemove')?.[0]?.[0]).toBe('Vue')
    wrapper.unmount()
  })

  it('commits pending text on blur when isSaveOnBlur is true', async () => {
    const wrapper = mount(SeeInputTag, {
      props: { modelValue: [], isSaveOnBlur: true }
    })
    const input = wrapper.find('.see-input-tag__input')
    await input.trigger('input', { detail: { value: 'MiniProgram' } })
    await input.trigger('blur')
    expect(wrapper.emitted('update:modelValue')?.[0]?.[0]).toEqual(['MiniProgram'])
    wrapper.unmount()
  })
})
