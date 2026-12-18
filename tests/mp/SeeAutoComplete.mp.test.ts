import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import SeeAutoComplete from '../../uni_modules/see-u-ui/components/see-auto-complete/see-auto-complete.vue'

describe('SeeAutoComplete (MP-WEIXIN)', () => {
  it('opens on focus, filters options, and selects on tap', async () => {
    const wrapper = mount(SeeAutoComplete, {
      props: {
        modelValue: 'uni',
        options: ['uni-app', 'Vue 3']
      }
    })
    await wrapper.find('.see-auto-complete__input').trigger('focus')
    const opts = wrapper.findAll('.see-auto-complete__option')
    expect(opts).toHaveLength(1)
    await opts[0].trigger('tap')
    expect(wrapper.emitted('update:modelValue')?.[0]?.[0]).toBe('uni-app')
    expect(wrapper.emitted('onSelect')?.[0]?.[0]).toEqual({ value: 'uni-app', label: 'uni-app' })
    wrapper.unmount()
  })
})
