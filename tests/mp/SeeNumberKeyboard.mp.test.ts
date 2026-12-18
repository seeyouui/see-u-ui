import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import { defineComponent, h, nextTick } from 'vue'
import SeeNumberKeyboard from '../../uni_modules/see-u-ui/components/see-number-keyboard/see-number-keyboard.vue'

const PopupStub = defineComponent({
  name: 'SeePopup',
  props: {
    show: { type: Boolean, default: false },
    position: { type: String, default: 'bottom' },
    isRound: { type: Boolean, default: true },
    isSafeArea: { type: Boolean, default: true },
    isCloseOnClickOverlay: { type: Boolean, default: true }
  },
  emits: ['update:show', 'onOpen', 'onClose'],
  setup(props, { slots }) {
    return () => (props.show ? h('div', { class: 'stub-popup' }, slots.default ? slots.default() : []) : null)
  }
})

describe('SeeNumberKeyboard (MP-WEIXIN)', () => {
  it('emits input/delete in number mode', async () => {
    const wrapper = mount(SeeNumberKeyboard, {
      props: { show: true, modelValue: '9' },
      global: { stubs: { SeePopup: PopupStub } }
    })
    await nextTick()
    await wrapper
      .findAll('.see-number-keyboard__key')
      .find((n) => n.text() === '8')!
      .trigger('tap')
    expect(wrapper.emitted('update:modelValue')?.[0]?.[0]).toBe('98')
    await wrapper.find('.see-number-keyboard__key--delete').trigger('tap')
    expect(wrapper.emitted('onDelete')).toHaveLength(1)
    wrapper.unmount()
  })
})
