import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import { defineComponent, h } from 'vue'
import SeeAmountInput from '../../uni_modules/see-u-ui/components/see-amount-input/see-amount-input.vue'

const KeyboardStub = defineComponent({
  name: 'SeeNumberKeyboard',
  props: { show: { type: Boolean, default: false }, modelValue: { type: String, default: '' } },
  emits: ['update:show', 'onInput', 'onDelete', 'onClose'],
  setup(props, { emit }) {
    return () => (props.show ? h('div', { class: 'stub-keyboard' }, [h('button', { class: 'k-5', onClick: () => emit('onInput', '5') }, '5')]) : null)
  }
})

describe('SeeAmountInput (MP-WEIXIN)', () => {
  it('opens keyboard and inputs digit', async () => {
    const wrapper = mount(SeeAmountInput, {
      props: { modelValue: '' },
      global: { stubs: { SeeNumberKeyboard: KeyboardStub } }
    })
    await wrapper.find('.see-amount-input__field').trigger('tap')
    await wrapper.find('.k-5').trigger('click')
    expect(wrapper.emitted('update:modelValue')?.[0]?.[0]).toBe('5')
    wrapper.unmount()
  })
})
